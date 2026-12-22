import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const w=Number(process.env.WIDTH||844),h=Number(process.env.HEIGHT||390)
const touch=!process.argv.includes('pc')
const b=await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:{width:w,height:h},isMobile:touch,hasTouch:touch})
const failures=[]
p.setDefaultTimeout(75000)
p.on('pageerror',e=>{failures.push(e.message);console.error(e.stack)})
p.on('console',e=>{if(e.type()==='error')failures.push(e.text().slice(-270))})
const shot=async label=>{await p.screenshot({path:'../red-city-qa/road-'+w+'-'+label+'.jpg',quality:90})}
const center=async id=>{const box=await p.locator('[data-pad='+id+']').boundingBox();assert.ok(box,id);return {x:box.x+box.width/2,y:box.y+box.height/2}}
const frame=async (n,render=false)=>p.evaluate(([n,render])=>rc.advanceQA(n,render),[n,render])
try{
  await p.addInitScript(()=>localStorage.setItem('red-city-prefs',JSON.stringify({quality:0,auto:false,audio:false})))
  await p.goto('http://127.0.0.1:5187/')
  await p.waitForSelector('#story')
  const session=await p.context().newCDPSession(p)
  const fingers=(type,points=[])=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points.map((a,i)=>({...a,id:i+1}))})
  await p.evaluate(()=>{
    const g=window.rc
    g.started=true;g.ui.root.hidden=false
    document.getElementById('splash').hidden=true
    const location={x:2370.44,z:-508.62,yaw:1.894}
    g.load(true,{explore:{location,car:{...location,variant:0,hp:100},driving:true}})
    g.advanceQA=(n,render)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      if(render)g.graphics.draw(g,1/30)
      g.ui.update()
      const c=g.player.car
      return {x:c?.x,z:c?.z,yaw:c?.yaw,speed:c?.speed,hp:c?.hp,wheel:c?.wheelAngle,car:!!c,view:g.cameraYaw,
        gear:g.input.read(),stars:g.life.wanted,cars:g.life.cars.filter(c=>c.police).length,police:g.life.people.filter(n=>n.police).length}
    }
    g.advanceQA(0,true)
    g.input.layout()
  })
  const switchCamera=async()=>{
    if(touch)await p.locator('#carView').tap()
    else await p.keyboard.press('v')
    await frame(1,true)
  }
  await switchCamera()
  const cabin=await p.evaluate(()=>{
    const eye=document.querySelector('#carView'),mission=document.querySelector('#mission')
    return {active:rc.graphics.cabin===rc.player.car,pressed:eye.ariaPressed,
      margin:eye.getBoundingClientRect().left-mission.getBoundingClientRect().right}
  })
  console.log('cabin',cabin)
  assert.ok(cabin.active&&cabin.pressed==='true'&&cabin.margin>=3)
  await shot('dashboard')
  await switchCamera()
  assert.equal(await p.evaluate(()=>rc.graphics.cabin),null)
  const before=await frame(1)
  let pads
  if(touch){
    pads=[await center('stick'),await center('gas'),{x:w*.6,y:h*.59}]
    await fingers('touchStart',pads)
    await fingers('touchMove',[{...pads[0],x:pads[0].x+19},pads[1],{...pads[2],x:pads[2].x+42}])
  }else{
    await p.keyboard.down('w')
    await p.keyboard.down('d')
  }
  const moving=await frame(10)
  console.log('moving',moving)
  assert.ok(moving.gear.gas===1&&moving.gear.steer>.2&&moving.speed>1&&moving.wheel>0)
  if(touch){
    assert.ok(moving.view>before.view)
    await fingers('touchEnd')
    await fingers('touchStart',[pads[1]])
  }else await p.keyboard.up('d')
  await p.evaluate(()=>{rc.life.report('mission',rc.player,5,true)})
  const fast=await frame(63,true)
  console.log('accelerate',fast)
  await shot('wanted')
  assert.ok(fast.speed>7&&Math.hypot(fast.x-before.x,fast.z-before.z)>8)
  assert.equal(fast.stars,5)
  if(touch){
    await fingers('touchEnd')
    await fingers('touchStart',[await center('brake'),await center('handbrake')])
  }else{
    await p.keyboard.up('w')
    await p.keyboard.down('s')
    await p.keyboard.down('Space')
  }
  const stop=await frame(10)
  assert.ok(stop.speed<fast.speed&&stop.gear.gas===-1&&stop.gear.handbrake)
  if(touch)await fingers('touchEnd')
  else {await p.keyboard.up('s');await p.keyboard.up('Space')}
  assert.ok(!(await frame(1)).gear.gas)
  await p.evaluate(()=>{
    rc.life.dismiss()
    rc.player.car.speed=rc.player.speed=0
    rc.advanceQA(1,false)
  })
  if(touch)await p.locator('[data-pad=car]').tap()
  else await p.keyboard.press('f')
  const out=await frame(2,true)
  console.log('out',out)
  assert.equal(out.car,false)
  await shot('exit')
  if(touch)await p.locator('[data-pad=car]').tap()
  else await p.keyboard.press('f')
  assert.ok((await frame(2)).car)
  if(touch){
    await p.evaluate(()=>{rc.settings.steering=1;rc.advanceQA(0,true);rc.input.layout()})
    await fingers('touchStart',[await center('left'),await center('gas')])
    const keys=(await frame(5)).gear
    assert.ok(keys.gas===1&&keys.steer===-1)
    await fingers('touchEnd')
    await shot('buttons')
  }
  assert.deepEqual(failures,[])
  console.log('OK',w,h)
}catch(e){console.error(e.stack,failures);await shot('failed');process.exitCode=1}
finally{await b.close()}
