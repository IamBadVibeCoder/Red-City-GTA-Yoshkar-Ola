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
const shot=async label=>{await p.screenshot({path:'../red-city-qa/bike-'+w+'-'+label+'.jpg',quality:90})}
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
    g.load(true,null)
    const s=g.life.scooters.find(m=>m.parked&&m.model==='go')
    Object.assign(g.player,{x:s.x,z:s.z,yaw:s.yaw,ground:s.ground})
    g.cameraYaw=s.yaw
    g.advanceQA=(n,render)=>{
      for(let i=0;i<n&&!g.menu;i++)g.step(1/30,g.input.read())
      if(render)g.graphics.draw(g,1/30)
      g.ui.update()
      const c=g.player.scooter
      return {x:c?.x,z:c?.z,yaw:c?.yaw,speed:c?.speed,money:g.money,ride:c?.model,gear:g.input.read(),standing:s.parked,
        onFoot:!c&&!g.player.car,charge:document.querySelector('#prompt')?.innerText}
    }
    g.advanceQA(0,true)
    g.input.layout()
  })
  const toggle=async()=>touch?p.locator('[data-pad=car]').tap():p.keyboard.press('f')
  const before=await frame(1,true)
  await shot('stand')
  assert.ok(before.charge.includes('Яндекс Go'))
  await toggle()
  const ride=await frame(1,true)
  assert.ok(ride.ride==='go'&&ride.money===before.money-30)
  await shot('ride')
  if(touch){
    const s=await center('stick')
    const gas=await center('gas')
    await fingers('touchStart',[s,gas])
    await fingers('touchMove',[{...s,x:s.x+12},gas])
  }else{
    await p.keyboard.down('w')
    await p.keyboard.down('d')
  }
  const moving=await frame(9)
  console.log('mounted',ride.ride,moving.speed,moving.yaw,ride.yaw)
  assert.ok(moving.gear.gas===1&&moving.gear.steer>.2&&moving.speed>.2&&moving.yaw!==ride.yaw)
  if(touch){
    await fingers('touchEnd')
    await fingers('touchStart',[await center('brake')])
  }else{
    await p.keyboard.up('w')
    await p.keyboard.up('d')
    await p.keyboard.down('s')
  }
  const still=await frame(18,true)
  if(touch)await fingers('touchEnd')
  else await p.keyboard.up('s')
  assert.equal(still.speed,0)
  await toggle()
  const after=await frame(1,true)
  assert.ok(after.onFoot&&after.standing)
  assert.equal(after.money,before.money-30)
  assert.deepEqual(failures,[])
  console.log({touch,w,h,paid:before.money-after.money,returned:after.standing})
}finally{await b.close()}
