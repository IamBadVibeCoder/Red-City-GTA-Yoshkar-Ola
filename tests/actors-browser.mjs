// Set QA_DIR to keep screenshots. This exercises the actual Vite game camera,
// vehicle and actor LOD selection, not an isolated turntable renderer.
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
import {chromium} from 'playwright'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const errors=[]
async function study(mobile){
  const dir=process.env.QA_DIR&&process.env.QA_DIR+(mobile?'/mobile':'/wide')
  if(dir)await mkdir(dir,{recursive:true})
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1216,height:728},hasTouch:mobile})
  page.setDefaultTimeout(90000)
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  await page.goto('http://127.0.0.1:5187/qa.html?q='+(mobile?'0&mobile=1':'2')+'&pos=2435.96,-483.84,1.894,.084,956')
  await page.waitForFunction(()=>window.render)
  await page.evaluate(async()=>{
    const {busLayout}=await import('/src/vehicles/bus-people.js')
    const {s,rc}=window
    s.life.cars.length=0
    s.life.reset()
    s.life.people.length=0
    const base=rc.lens.bind(rc)
    window.inspectCrew=mode=>{
      const aboard=mode==='look'||mode==='rear'
      const bus={x:2435.96,z:-483.84,yaw:1.894,variant:4,transit:true,bus:true,shortBus:true,
        routeNumber:'3-П',at:mode==='pilot'?0:3,speed:7.2,hp:100,quality:rc.q,parked:false,
        riders:[24,25,28,29,26,27,30,31,9].map(variant=>({variant,hp:100})),
        next:{name:'Первомайская улица'}}
      s.life.cars=[bus]
      s.player={role:'Даня',x:bus.x,z:bus.z+(aboard?0:5.5),yaw:bus.yaw,speed:0,passenger:aboard?bus:null}
      s.vehicleView=aboard?'inside':'follow'
      s.cameraYaw=bus.yaw+(aboard?1.611:0)
      s.pitch=.1
      s.partner=null
      s.t=10
      const {x,y,z}=busLayout(bus).pilot
      const preset={
        pilot:[[x,y+.539,z-1.715],[x,y+.49,z],31],
        driver:[[x,y+.539,z-1.715],[x,y+.49,z],31],
        wrist:[[x+.987,y+.605,z-.092],[x,y+.519,z-.157],47],
        hands:[[x+.663,y+.558,z-.95],[x,y+.362,z-.31],24],
        seats:[[.06,y+.602,z+1.037],[.22,y+.434,z+3.16],61],
        rear:[[.06,y+.602,z+1.037],[.39,y+.434,z+3.16],61],
      }[mode]
      rc.lens=state=>{
        base(state)
        if(!preset)return
        const camera=rc.camera
        const c=Math.cos(bus.yaw),s=Math.sin(bus.yaw)
        function local([u,v,w]){return [bus.x+c*u-s*w,v,bus.z+s*u+c*w]}
        camera.position.set(...local(preset[0]))
        camera.lookAt(...local(preset[1]))
        camera.fov=preset[2]
        camera.updateProjectionMatrix()
        camera.updateMatrixWorld()
      }
      window.render()
      s.t+=1/30
      window.render()
      const v=rc.cars.get(bus).userData.vehicle
      const state=v.busPeople
      let triangles=0
      const actors=[]
      for(const {actor} of state.crew.values())if(actor.visible){
        const {skin,lod,rig,grip}=actor.userData
        actors.push({skin,lod,grip})
        triangles+=rig.geometry.index.count/3
      }
      return {actors,triangles,old:v.driver.visible}
    }
  })
  const modes=mobile?['pilot','seats','look']:['pilot','driver','wrist','hands','seats','look','rear']
  for(const mode of modes){
    const shot=await page.evaluate(mode=>window.inspectCrew(mode),mode)
    console.log(mobile?'mobile':'wide',mode,shot.actors.map(p=>p.skin+'.'+p.lod).join(' '),shot.triangles)
    assert.equal(shot.old,false)
    assert.ok(shot.actors.length>0,mode)
    if(['pilot','driver','hands','wrist'].includes(mode)){
      const operator=shot.actors.find(p=>p.skin===(mode==='pilot'?'pilotF':'pilot'))
      assert.equal(operator?.grip,'wheel',mode)
      assert.equal(operator.lod,mobile?1:0,mode)
    }
    if(mode==='seats'||mode==='rear'){
      assert.ok(shot.actors.some(p=>p.skin==='knitter'||p.skin==='retired'))
      assert.ok(shot.actors.some(p=>p.skin==='commuter'||p.skin==='editor'))
    }
    if(mobile)assert.ok(shot.actors.every(p=>p.lod>0),mode)
    assert.ok(shot.actors.filter(p=>p.lod===0).length<=1)
    if(dir)await page.screenshot({path:dir+'/vector-'+mode+'.jpg',quality:94})
  }
  await page.close()
}
try{
  await study(true)
  await study(false)
  assert.deepEqual(errors,[])
}finally{await browser.close()}
