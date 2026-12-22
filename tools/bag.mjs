import {chromium,webkit} from 'playwright'
import {mkdirSync} from 'node:fs'
import assert from 'node:assert/strict'

const pc=process.argv.includes('pc')
const width=+(process.env.WIDTH||(pc?1152:568)),height=+(process.env.HEIGHT||(pc?648:320))
const wk=process.env.WEBKIT
const out=(process.env.QA_DIR||'../red-city-qa/fight/bag')+'/'+(wk?'wk':'ch')+width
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
    const r=await p.locator('#openBag').boundingBox()
    base={x:r.x+r.width/2,y:r.y+r.height/2}
  }
  const event=async (type,u=0,v=0)=>{
    const x=base.x+u,y=base.y+v
    if(pc){
      if(type==='start'){await p.mouse.move(x,y);await p.keyboard.down('i')}
      else if(type==='end')await p.keyboard.up('i')
      else if(type==='cancel'){await p.keyboard.press('Escape');await p.keyboard.up('i')}
      else await p.mouse.move(x,y)
    }else if(cdp){
      await cdp.send('Input.dispatchTouchEvent',{
        type:'touch'+type[0].toUpperCase()+type.slice(1),
        touchPoints:type==='end'||type==='cancel'?[]:[{x,y,id:1}]
      })
    }else await p.evaluate(({x,y,type})=>{
      const t={start:'pointerdown',move:'pointermove',end:'pointerup',cancel:'pointercancel'}[type]
      document.querySelector('#openBag').dispatchEvent(new PointerEvent(t,{
        bubbles:true,pointerType:'touch',pointerId:48,clientX:x,clientY:y
      }))
    },{x,y,type})
  }
  await p.evaluate(()=>{rc.inventory['Вода']=1;rc.player.hp=50;rc.drawMenu()})
  const press=async sel=>pc?p.locator(sel).click():p.locator(sel).tap()
  const bounds=()=>p.evaluate(()=>{
    const r=sel=>document.querySelector(sel).getBoundingClientRect()
    return Math.round(r('#hotbar').left-r('#mission').right)
  })
  console.log('gap',await bounds())
  assert.ok(await bounds()>=0)
  await shot('hud')
  if(pc)await p.keyboard.press('i')
  else await press('#openBag')
  assert.equal(await p.evaluate(()=>rc.menu),'bag')
  await shot('bag')
  await press('[data-btn=drink]')
  assert.equal(await p.evaluate(()=>rc.player.hp),62)
  await press('[data-close]')
  await event('start');await p.waitForTimeout(219)
  await p.evaluate(()=>rc.drawMenu())
  assert.equal((await state())[1],true)
  await event('move',-45,0)
  assert.equal((await state())[2],3)
  await shot('held')
  await event('end')
  assert.equal(await p.evaluate(()=>rc.menu),'bag')
  await shot('arms')
  await press('[data-btn=w0]')
  assert.equal(await p.evaluate(()=>rc.weapon),0)
  await event('start');await event('move',47,0);await event('cancel')
  assert.ok(!await p.evaluate(()=>rc.menu))
  await press('#openPhone')
  assert.equal(await p.locator('#device, #ks').getByText('Рюкзак').count(),0)
  if(await p.locator('[data-btn=services]').count())await p.locator('[data-btn=services]').click()
  await press('[data-btn=app7]')
  await shot('orders')
  assert.deepEqual(failures,[])
  console.log('ok',width,height)
}catch(e){await shot('failed');throw e}
finally{await b.close()}
