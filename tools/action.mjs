import { chromium } from 'playwright'
import assert from 'node:assert/strict'
import {mkdirSync} from 'node:fs'
const out=process.env.QA_DIR||'../red-city-qa'
mkdirSync(out,{recursive:true})
const width=+(process.env.WIDTH??844),height=+(process.env.HEIGHT??390)
const touch=!process.argv.includes('pc')
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch})
const errors=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-270))})
const shot=async label=>{await p.screenshot({path:out+'/action-'+width+'-'+label+'.jpg',quality:90})}
async function position(id){
  return p.evaluate(async id=>{
    const {driverBeats,Campaign}=await import('/src/story/driver.js')
    const g=window.rc
    if(!g.started){
      g.started=true;g.ui.root.hidden=false
      document.getElementById('splash').hidden=true
      g.load(false,null)
    }
    const last=new Campaign()
    while(last.goal?.id!==id&&!last.done){
      if(last.goal)last.complete()
      else last.next(last.dialogue.choice?0:undefined)
    }
    if(!last.goal)throw Error(id+' not reached')
    const armed=id==='d52-g2'
    g.load(false,{story:{campaign:last.snapshot(),location:last.goal}})
    if(armed)g.equip(3)
    g.cameraYaw=0;g.pitch=.14
    g.frameTest=(dt=.033)=>{
      if(dt>0)g.step(dt,g.input.read())
      g.graphics.draw(g,dt);g.ui.update()
    }
    g.frameTest()
    if(!g.enemies.length)throw Error('Enemy wave not loaded '+id)
    const n=g.enemies[0],player=g.player
    g.cameraYaw=Math.atan2(n.x-player.x,player.z-n.z)
    g.frameTest()
    g.input.layout()
    return {count:g.enemies.length,hp:player.hp,weapon:g.weapon}
  },id)
}
const center=async id=>{const box=await p.locator('[data-pad='+id+']').boundingBox();return {x:box.x+box.width/2,y:box.y+box.height/2}}
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const session=await p.context().newCDPSession(p)
  const fingers=(type,points=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((a,i)=>({...a,id:i+1}))})
  console.log('melee',await position('d05-g2'))
  if(touch){
    const joystick=await center('stick')
    const aim=await center('aim')
    const look={x:width*.62,y:height*.55}
    await fingers('touchStart',[joystick,aim,look])
    await fingers('touchMove',[{x:joystick.x+31,y:joystick.y-19},aim,{x:look.x+25,y:look.y+10}])
    const keys=await p.evaluate(()=>{rc.frameTest();return rc.input.read()})
    console.log('3 fingers',keys)
    assert.ok(keys.side>.25&&keys.forward>.1&&keys.guard)
    await shot('block')
    await fingers('touchEnd')
  }else{
    await p.mouse.move(width*.5,height*.5)
    await p.mouse.down({button:'right'})
    assert.ok(await p.evaluate(()=>{rc.frameTest();return rc.player.blocking}))
    await p.keyboard.press('Space')
    assert.ok(await p.evaluate(()=>{rc.frameTest();return rc.player.dodge>0}))
    await p.mouse.up({button:'right'})
  }
  console.log('armed',await position('d52-g2'))
  if(touch)await p.locator('[data-pad=cover]').tap()
  else await p.keyboard.press('c')
  assert.ok(await p.evaluate(()=>{for(let i=0;i<7;i++)rc.step(1/30,rc.input.read());rc.frameTest();return rc.player.crouch>.85}))
  await shot('crouch')
  if(touch){
    await p.locator('[data-pad=aim]').tap()
    await p.locator('[data-pad=fire]').tap()
  }else{
    await p.mouse.down({button:'right'})
    await p.keyboard.down('Control')
  }
  const first=await p.evaluate(()=>{
    rc.frameTest()
    return {pending:!!rc.raiseShot,clip:rc.clip[3],rising:rc.player.crouch}
  })
  assert.ok(first.pending&&first.clip===24&&first.rising>.5)
  const fire=await p.evaluate(()=>{
    for(let i=0;i<6&&rc.clip[3]===24;i++){
      rc.step(1/30,rc.input.read())
      rc.graphics.lens(rc)
    }
    rc.frameTest(0)
    return {clip:rc.clip[3],effects:rc.effects.length,shoot:rc.player.trigger,aim:rc.aiming}
  })
  console.log('fire',fire)
  assert.ok(fire.clip===23&&fire.effects&&fire.aim)
  await shot('fire')
  if(!touch){
    await p.keyboard.up('Control')
    await p.mouse.up({button:'right'})
    await p.mouse.down({button:'right'})
  }
  if(touch){
    await p.locator('[data-pad=aim]').tap()
    await p.evaluate(()=>{rc.cameraYaw+=Math.PI;rc.frameTest()})
    await p.locator('[data-pad=aim]').tap()
    const scan=await p.evaluate(()=>{
      const start=rc.cameraYaw
      rc.frameTest()
      return {delta:rc.cameraYaw-start,turning:!!rc.findOpponent}
    })
    console.log('tap to face',scan)
    assert.ok(scan.turning&&Math.abs(scan.delta)>.03)
    const lens={x:width*.61,y:height*.56}
    await fingers('touchStart',[lens])
    await fingers('touchMove',[{x:lens.x-42,y:lens.y+3}])
    await fingers('touchEnd')
    assert.equal(await p.evaluate(()=>!!rc.findOpponent),false)
    await p.locator('[data-pad=aim]').tap()
    await p.evaluate(()=>{rc.cameraYaw+=.17;rc.frameTest()})
    await p.locator('[data-pad=aim]').tap()
    const found=await p.evaluate(()=>{
      rc.step(1/30,rc.input.read())
      const target=rc.findOpponent?.n
      for(let i=0;i<16;i++)rc.step(1/30,rc.input.read())
      rc.frameTest(0)
      const at=target&&rc.graphics.project(target,1.19)
      return {visible:at?.visible,x:at?.x,y:at?.y,settled:!rc.findOpponent}
    })
    console.log('in frame',found)
    await shot('found')
    assert.ok(found.settled&&found.visible&&Math.abs(found.x-width*.5)<width*.12)
  }
  const warning=await p.evaluate(async()=>{
    const {aimPreview}=await import('/src/combat.js')
    const g=rc,p=g.player
    for(let i=0;i<8;i++)g.step(1/30,g.input.read())
    const range=n=>Math.hypot(n.x-p.x,n.z-p.z)
    const align=n=>{
      g.cameraYaw=Math.atan2(n.x-p.x,p.z-n.z)-Math.asin(.47/range(n))
      g.pitch=Math.atan2((p.ground||0)+.41-(n.ground||0),range(n))
      g.graphics.lens(g)
    }
    for(const n of [...g.life.people].sort((a,b)=>range(a)-range(b))){
      if(n.hp<=0||n.hidden||n.police||n.inCar||range(n)<1.5)continue
      align(n)
      if(aimPreview(g)?.type!=='bystander')continue
      for(let i=0;i<8;i++){align(n);g.step(1/30,g.input.read())}
      align(n)
      if(aimPreview(g)?.type!=='bystander')continue
      g.frameTest(0)
      const impact=document.querySelector('#impactMark')
      return {distance:range(n),seen:!impact.hidden,type:impact.className,ammo:g.clip[g.weapon]}
    }
    return null
  })
  console.log('warning',warning)
  await shot('warning')
  assert.ok(warning?.seen&&warning.type==='bystander'&&warning.ammo===23)
  if(touch){
    await p.setViewportSize({width:height,height:width})
    await p.waitForSelector('#rotate')
    assert.ok(await p.evaluate(()=>rc.paused&&!rc.input.read().fire&&!rc.input.stick.x))
    await p.setViewportSize({width,height})
    await p.waitForSelector('#rotate',{state:'hidden'})
  }
  assert.deepEqual(errors,[])
} catch(e){console.error(e.stack,errors);await shot('failed');process.exitCode=1}
finally{await b.close()}
