import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const mobile=process.env.MOBILE||process.env.WEBKIT
const b=process.env.WEBKIT?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:mobile?{width:812,height:375}:{width:1152,height:648},hasTouch:!!mobile})
const errors=[]
p.on('pageerror',e=>errors.push(e.message))
p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
try{
  const path='../red-city-qa/lighting/'+(mobile?process.env.WEBKIT?'wk':'touch':'pc')
  await p.goto('http://127.0.0.1:5187/qa.html?q='+(mobile?0:1)+'&pos=2389,-504,1.89,.249,936')
  await p.waitForFunction(()=>window.render!=null,undefined,{timeout:45000})
  const report=await p.evaluate(async()=>{
    const {driveCar}=await import('/src/vehicles/handling.js')
    const car=s.player.car={x:2370.44,z:-508.62,variant:0,cab:true,driven:true,hp:100,yaw:1.894,speed:21}
    Object.assign(s.player,car)
    s.life.cars.length=s.life.people.length=0
    s.life.cars.push(car)
    s.t=1
    Object.assign(s.weather,{rain:0,wet:.2,cloud:.235})
    s.life.rain=0
    s.life.player=s.player
    render()
    const model=rc.cars.get(car)
    const start=model.userData.vehicle.rearSpin
    const models=new Map([[car,model]])
    for(let i=0;i<49;i++){
      const dt=1/30
      driveCar(car,{handbrake:true,steer:i>21?-.2:0},dt,s.world,s.life)
      s.t+=dt
      rc.trails.update(s,models)
      Object.assign(s.player,{x:car.x,z:car.z,yaw:car.yaw,speed:car.speed})
    }
    s.pitch=.56
    s.cameraYaw=car.yaw+.52
    render()
    render()
    const end=model.userData.vehicle
    return {start,rear:end.rearSpin,front:end.spin,n:rc.trails.count,visible:rc.trails.mesh.visible,hp:car.hp}
  })
  console.log(report)
  await p.screenshot({path:path+'-skid.jpg',quality:94})
  await p.evaluate(()=>{
    s.cameraYaw=s.player.car.yaw+Math.PI-.225
    s.pitch=.394
    render()
  })
  await p.screenshot({path:path+'-skid-side.jpg',quality:94})
  assert.deepEqual(errors,[])
  assert.equal(report.rear,report.start)
  assert.notEqual(report.front,report.start)
  assert.ok(report.n>=30&&report.visible)
  assert.equal(report.hp,100)
}finally{await b.close()}
