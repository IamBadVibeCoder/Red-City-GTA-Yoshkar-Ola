// Controlled views of the real game with its film pass. Set QA_DIR to
// preserve the output, WIDE=1 for the desktop profile, or WEBKIT to test it.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QA_DIR,WIDE}=process.env
const out=QA_DIR||'../red-city-qa/inns'
const args=process.argv.slice(2)
await mkdir(out,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const issues=[]

const bedroom={
  entry:null, window:[-.106,1.58,-.12,0,1.563,3.073,49],
  bed:[1.62,1.349,1.927,-1.62,1.07,.06,58],
  desk:[-.421,1.51,-1.537,2.127,1.248,.768,54],
  doorway:[.619,1.638,2.11,-.376,1.351,-2.047,57],
  pickup:[1.041,1.178,.773,2.18,.974,1.37,36]
}
const publicArea={
  entry:null,room:[.02,1.467,2.085,-.136,1.637,-2.633,61],
  left:[.522,1.443,3.2,-4.162,1.361,-.096,56],
  right:[-.431,1.636,-1.42,3.309,1.359,.951,51]
}
const places={
  ...Object.fromEntries([214,338,383,456,581,592,599,660,806,922,1426,1427,1565,1699,1715,1729,1762,1908,1976,2166,2241,2487,2493].map(d=>['s'+d,bedroom])),
  ...Object.fromEntries([102,1195,1427,1428,1564,1565,1699,1729,1762,2166,2241,7472,7473,'7473b'].map(d=>[d,publicArea])),
  '2166b':{...publicArea,seats:[.043,1.47,-3.428,-3.294,1.071,.24,59],screen:[0,1.743,3.78,0,2.964,-8,55],
    opening:4,car:10,waiting:12,bridge:16,bus:20.9,birds:29,final:34.1}
}
try{
  const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE})
  page.setDefaultTimeout(75000)
  const issue=msg=>{issues.push(msg);console.error(msg)}
  page.on('pageerror',err=>issue(err.stack||err.message))
  page.on('console',m=>{if(m.type()==='error')issue(m.text())})
  page.on('response',r=>{if(r.status()>=400)issue(r.url()+' '+r.status())})
  await page.goto('http://127.0.0.1:5187/qa.html?q='+(WIDE?'2':'0&mobile=1'))
  await page.waitForFunction(()=>window.render)
  await page.evaluate(async()=>{
    window.make=(await import('/src/indoors/index.js')).makeRoom
    s.life.cars.length=0
    s.life.reset()
    s.life.people.length=0
    s.partner=null
    s.cameraYaw=0;s.pitch=.082;s.t=10
  })
  for(const [id,presets] of Object.entries(places)){
    const views=Object.entries(presets).filter(([key])=>!args.length||args.includes(id)||args.includes(key)||args.includes(id+'-'+key))
    if(!views.length)continue
    const stats=await page.evaluate(async id=>{
      s.room?.dispose()
      s.room=null
      const stay=id.startsWith('s')
      const d=rc.world.doors[+id.replace(/[^0-9]+/g,'')]
      s.minutes=887
      s.weather=(await import('/src/render/sky.js')).forecast(s.minutes)
      Object.assign(s.player,{x:d.x+d.nx*2.7,z:d.z+d.nz*2.7,yaw:Math.atan2(-d.nx,d.nz),ground:0,y:0,speed:0})
      s.cameraYaw=s.player.yaw
      rc.terrain.update(s.player,s.t,s.weather.wet,true)
      rc.landmarks?.update(s.player,s.minutes,s.t)
      render()
      const start=performance.now()
      const r=s.room=make(d,{...d.tenants[id.endsWith('b')?1:0],stay})
      s.cameraYaw=r.start.yaw
      const cost=performance.now()-start
      let count=0,calls=0
      for(const m of r.scene.children)if(m.isMesh){
        count+=(m.isInstancedMesh?m.count:1)*(m.geometry.index?.count??m.geometry.attributes.position.count)/3
        calls++
      }
      Object.assign(s.player,r.start,{ground:0,y:0,speed:0})
      r.update(.016,s.player,956)
      render()
      render()
      return {id,suite:r.suite?.label,profile:r.profile?.code,glass:r.glass?.uGlass.value.z,cost,triangles:count,calls,frame:{...rc.film.stats}}
    },id)
    assert.ok(stats.triangles<70000)
    assert.ok(stats.calls<=14)
    console.log(JSON.stringify(stats))
    for(const [name,info] of views){
      await page.evaluate(preset=>{
        if(!preset)return
        const r=s.room
        if(typeof preset==='number'){
          r.screen.play()
          r.update(preset,s.player,956)
          const {camera,target,fov}=r.screen
          preset=[camera.x,camera.y,camera.z,target.x,target.y,target.z,fov]
        }
        const [x,y,z,tx,ty,tz,fov]=preset
        rc.camera.position.set(x,y,z)
        rc.camera.lookAt(tx,ty,tz)
        rc.camera.fov=fov
        rc.camera.updateProjectionMatrix()
        rc.camera.updateMatrixWorld()
        rc.playerModels.get(s.player).visible=false
        rc.film.render(rc.renderer,r.scene,rc.camera,rc.q)
      },info)
      await page.screenshot({path:out+'/'+id+'-'+name+'.jpg',quality:94})
    }
  }
  assert.deepEqual(issues,[])
}finally{await browser.close()}
