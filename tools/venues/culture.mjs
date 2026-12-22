// Controlled views of the real game with its film pass. Set QA_DIR to
// preserve the output, WIDE=1 for the desktop profile, or WEBKIT to test it.
import {chromium,webkit} from 'playwright'
import {mkdir} from 'node:fs/promises'
import assert from 'node:assert/strict'
const {WEBKIT,CHROMIUM,QA_DIR,WIDE}=process.env
const out=QA_DIR||'../red-city-qa/culture'
const args=process.argv.slice(2)
await mkdir(out,{recursive:true})
const browser=WEBKIT?await webkit.launch({executablePath:WEBKIT}):await chromium.launch({
  executablePath:CHROMIUM,args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
const issues=[]
const places={
  1134:{
    entry:null,
    room:[0,1.53,5.63,0,1.77,-4,52],
    music:[10.3,1.39,-3.861,10.64,1.393,-8.347,46],
    craft:[4.33,1.586,3.512,5.927,1.071,-.149,38],
    deer:[-2.807,1.553,1.788,-4.114,1.384,-.764,42],
    studio:[-4.698,1.624,-5.796,-5.289,.819,-7.285,44],
    steps:[-9.934,1.781,7.595,-9.455,2.117,-2,56],
    gallery:[13.522,5.386,5.138,9.917,5.156,.116,59],
    approach:'upstairs',
    painting:[0,5.493,-5.83,0,5.472,-10.376,47],
    small:[13.618,5.33,1.245,12.073,5.301,.495,51],
    atrium:[-3.194,5.447,-3.692,2.836,2.093,4.633,59],
  },
  1462:{
    entry:null,
    room:[.22,1.562,5.401,.261,1.441,-4,53],
    clerk:[1.746,1.565,-2.636,.1,1.449,-5.746,42],
    arch:[3.318,1.455,-.285,6.531,1.336,-.459,54],
    water:[2.026,1.551,-2.213,5.447,1.229,-5.605,42],
    steps:[-3.423,1.611,5.965,-4.934,2.688,.225,64],
    landing:[-4.894,4.53,-3.061,-2.106,4.447,4.687,64],
    approach:'upstairs',
    marriage:[1.622,4.576,-.715,1.617,4.415,-5.634,47],
    book:[1.329,4.534,-3.467,1.547,4.167,-4.917,44],
    reverse:[-4.447,4.612,-2.324,2.741,4.585,-4.925,48],
  }
}
try{
  const page=await browser.newPage({viewport:WIDE?{width:1280,height:720}:{width:844,height:390},hasTouch:!WIDE})
  page.setDefaultTimeout(75000)
  page.on('pageerror',err=>issues.push(err.message))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text())})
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
    const stats=await page.evaluate(id=>{
      s.room?.dispose()
      const d=rc.world.doors[id]
      const start=performance.now()
      const r=s.room=make(d,d.tenants[0])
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
      return {id,cost,triangles:count,calls,frame:{...rc.film.stats}}
    },id)
    assert.ok(stats.triangles<70000)
    assert.ok(stats.calls<=14)
    console.log(JSON.stringify(stats))
    for(const [name,info] of views){
      await page.evaluate(preset=>{
        if(!preset)return
        const r=s.room
        if(preset==='upstairs'){
          Object.assign(s.player,r.balcony.upstairs)
          s.t+=1
          r.update(.016,s.player,956)
          render()
          render()
          return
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
