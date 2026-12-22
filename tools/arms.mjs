import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const pc=process.argv.includes('pc')
const width=+(process.env.WIDTH||(pc?1152:568)),height=+(process.env.HEIGHT||(pc?648:320))
const wk=process.env.WEBKIT
const out=(process.env.QA_DIR||'../red-city-qa/fight/arms')+'/'+(wk?'wk':'ch')+width
mkdirSync(out,{recursive:true})
const b=wk?await webkit.launch({executablePath:wk}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:!pc,hasTouch:!pc})
const failures=[]
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-178))})
p.setDefaultTimeout(75000)
const shot=async label=>p.screenshot({path:out+'/'+label+'.jpg',quality:92})
const state=()=>p.evaluate(()=>[rc.weapon,!!rc.input.arms.open,rc.input.arms.chosen,rc.input.read().fire])
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  await p.evaluate(()=>{
    const g=rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    g.load(true,null)
    g.equip(1)
    g.graphics.draw(g,1/30)
    g.ui.update();g.input.layout()
    g.drawMenu=()=>{g.input.read();g.ui.update()}
  })
  const cdp=pc||wk?null:await p.context().newCDPSession(p)
  let base={x:width/2,y:height/2}
  if(!pc){
    const r=await p.locator('[data-pad=cycle]').boundingBox()
    base={x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const event=async (type,u=0,v=0)=>{
    const x=base.x+u,y=base.y+v
    if(pc){
      if(type==='start'){await p.mouse.move(x,y);await p.keyboard.down('Tab')}
      else if(type==='end')await p.keyboard.up('Tab')
      else if(type==='cancel'){await p.keyboard.press('Escape');await p.keyboard.up('Tab')}
      else await p.mouse.move(x,y)
    }else if(cdp){
      await cdp.send('Input.dispatchTouchEvent',{
        type:'touch'+type[0].toUpperCase()+type.slice(1),
        touchPoints:type==='end'||type==='cancel'?[]:[{x,y,id:1}]
      })
    }else await p.evaluate(({x,y,type})=>{
      const t={start:'pointerdown',move:'pointermove',end:'pointerup',cancel:'pointercancel'}[type]
      document.querySelector('[data-pad=cycle]').dispatchEvent(new PointerEvent(t,{
        bubbles:true,pointerType:'touch',pointerId:48,clientX:x,clientY:y
      }))
    },{x,y,type})
  }
  await event('start');await event('end')
  assert.equal((await state())[0],0)
  await event('start')
  await p.waitForTimeout(211)
  await p.evaluate(()=>rc.drawMenu())
  assert.equal((await state())[1],true)
  await event('move',-45,0)
  assert.equal((await state())[2],3)
  await shot('locked')
  await event('end')
  assert.equal((await state())[0],0)
  await p.evaluate(()=>{rc.equip(2);rc.equip(3);rc.drawMenu()})
  for(const [id,u,v] of [[1,49,0],[0,0,-49],[3,-49,0],[2,0,49]]){
    await event('start');await event('move',u,v)
    const before=await state()
    assert.deepEqual(before.slice(1),[true,id,false])
    await shot('choice'+id)
    await event('end',u,v)
    const after=await state()
    console.log(id,before,after)
    assert.equal(after[0],id);assert.equal(after[1],false)
    await p.evaluate(()=>rc.drawMenu())
  }
  await event('start');await event('move',48,0);await event('move',0,0);await event('end')
  assert.equal((await state())[0],2)
  await event('start');await event('move',48,0);await event('cancel')
  assert.deepEqual((await state()).slice(0,2),[2,false])
  // The bag and the first four weapons keep their original four directions.
  // After finding a fifth, check all ten sectors via actual pointer events.
  const magazines=await p.evaluate(async()=>{
    const {weapons}=await import('/src/activities.js')
    rc.owned=weapons.map(()=>true)
    rc.rounds=weapons.map(w=>w.clip?2:0)
    rc.clip=weapons.map(w=>w.clip)
    rc.money=400
    rc.drawMenu()
    return weapons.map(w=>w.kind==='gun'?w.clip:0)
  })
  for(let id=0;id<10;id++){
    const a=id*Math.PI/5,u=50*Math.sin(a),v=-50*Math.cos(a)
    await event('start');await event('move',u,v)
    assert.deepEqual((await state()).slice(1),[true,id,false])
    if(id===8)await shot('arsenal')
    await event('end',u,v)
    assert.equal((await state())[0],id)
    await p.evaluate(()=>rc.drawMenu())
    if(!pc){
      const fire=p.locator('[data-pad=fire]'),aim=p.locator('[data-pad=aim]')
      const melee=[0,4,5].includes(id)
      assert.equal(await fire.getAttribute('data-glyph'),({0:'fist',4:'knife',5:'bat',9:'grenade'})[id]||'shoot')
      assert.equal(await aim.getAttribute('data-glyph'),melee?'shield':'fire')
    }
    if(id===8){
      const zoom=await p.evaluate(()=>{
        rc.lockAim=true;rc.drawMenu();rc.graphics.draw(rc,1/30)
        return rc.graphics.camera.fov
      })
      assert.ok(zoom>10&&zoom<28)
      const scope=await p.locator('#scope').boundingBox()
      assert.ok(scope&&Math.abs(scope.x+scope.width/2-width/2)<1&&Math.abs(scope.y+scope.height/2-height/2)<1)
      await shot('scope')
    }
    if(id===9){
      await p.evaluate(()=>rc.graphics.draw(rc,1/30))
      assert.equal(await p.locator('#scope').isVisible(),false)
      assert.match(await p.locator('#ammo').innerText(),/Граната\s+× 3/)
      await shot('grenade')
    }
  }
  await p.evaluate(()=>rc.ui.bag('arms'))
  assert.equal(await p.locator('.gear-arms button').count(),10)
  await shot('gear')
  const before=await p.evaluate(()=>rc.rounds)
  await p.locator('[data-btn=ammo]').click()
  assert.equal(await p.evaluate(()=>rc.money),0)
  assert.deepEqual(await p.evaluate(()=>rc.rounds),before.map((n,id)=>n+2*magazines[id]))
  assert.ok(await p.locator('[data-btn=ammo]').isDisabled())
  await p.locator('[data-btn=w2]').click()
  assert.equal((await state())[0],2)
  if(pc){
    await p.evaluate(()=>{
      window.inputLog=[]
      for(const type of ['mousedown','mouseup','pointerdown','pointerup','click','pointerlockchange','blur']){
        document.addEventListener(type,e=>inputLog.push([e.type,e.button,document.pointerLockElement?.id,rc.input.fireTap,rc.paused,!!rc.input.arms.tracking].join('/')))
      }
    })
    await p.mouse.click(width*.5,height*.5)
    await p.waitForFunction(()=>!!document.pointerLockElement)
    await p.mouse.click(width*.5,height*.5)
    await p.waitForFunction(()=>inputLog.some(line=>line.startsWith('pointerlockchange//world/')),null,{timeout:3500})
    const rapid=await p.evaluate(()=>[rc.input.read().fire,rc.input.read().fire])
    console.log('events',await p.evaluate(()=>inputLog))
    console.log('rapid',rapid)
    assert.deepEqual(rapid,[true,false])
    for(let i=0;i<5;i++){
      await p.mouse.click(width*.5,height*.5)
      assert.deepEqual(await p.evaluate(()=>[rc.input.read().fire,rc.input.read().fire]),[true,false])
    }
  }else{
    await event('start');await event('move',-49,0)
    await p.setViewportSize({width:height,height:width})
    await p.waitForSelector('#rotate')
    assert.deepEqual((await state()).slice(0,2),[2,false])
  }
  assert.deepEqual(failures,[])
}catch(e){await shot('failed');throw e}
finally{await b.close()}
