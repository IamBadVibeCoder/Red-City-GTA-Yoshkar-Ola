import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {mkdtemp,rm,mkdir,writeFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {createServer} from 'vite'

// Use the same camera transforms, actor variants, paint and exposure for
// comparisons. CABIN_GAME can point at a previous source tree.
const root=resolve(process.env.CABIN_GAME||fileURLToPath(new URL('../..',import.meta.url)))
const out=resolve(process.env.QA_DIR||'../city73-cabin')
const vehicles=process.argv.slice(2)
if(!vehicles.length)vehicles.push('city','cross','sedan','touring','importSuv','van','bread','lorry','tipper','trolley','nefaz','vector','lineCab')
const cacheDir=await mkdtemp(resolve(tmpdir(),'red-city-cabin-'))
await mkdir(out,{recursive:true})
const server=await createServer({root,cacheDir,configFile:false,logLevel:'error',server:{host:'127.0.0.1',port:0,hmr:false}})
let browser
try{
  await server.listen()
  const touch=!!process.env.WEBKIT
  browser=touch?await webkit.launch({executablePath:process.env.WEBKIT}):await chromium.launch({
    executablePath:process.env.CHROMIUM||undefined,
    args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
  const page=await browser.newPage({viewport:{width:1056,height:528}})
  const issues=[]
  page.on('pageerror',e=>issues.push(e.message))
  page.on('console',m=>{if(m.type()==='error')issues.push(m.text().slice(0,200))})
  const origin='http://127.0.0.1:'+server.httpServer.address().port
  await page.route(origin+'/cabin-test.html',r=>r.fulfill({contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0">'}))
  await page.goto(origin+'/cabin-test.html')
  await page.evaluate(async()=>{
    const [T,{makeCar,poseCar,disposeCar,cabinEye},{Cast},{catalogue},
      {streetOccupants,cabinOccupants,seatPose},{busLayout,busPeople,disposeBusPeople},library]=await Promise.all([
      import('/node_modules/three/build/three.module.js'),import('/src/vehicles/index.js'),import('/src/render/people.js'),
      import('/src/garage.js'),import('/src/vehicles/passengers.js'),import('/src/vehicles/bus-people.js'),
      fetch('/actors-v6.json').then(r=>r.json())])
    const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    renderer.setSize(1056,528)
    const sample=document.createElement('canvas')
    sample.width=40
    sample.height=20
    const preview=sample.getContext('2d',{willReadFrequently:true})
    document.body.appendChild(renderer.domElement)
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,2,.026,70)
    scene.background=new T.Color(0xacc2d1)
    const sun=new T.DirectionalLight(0xfff0d7,2.1)
    sun.position.set(6,7,-4)
    scene.add(sun,new T.HemisphereLight(0xf6faff,0xaea195,2.07))
    const ground=new T.Mesh(new T.PlaneGeometry(90,90),new T.MeshStandardMaterial({color:0x746e68}))
    ground.rotation.x=-Math.PI*.5
    scene.add(ground)
    for(const z of [-5,5]){
      const mark=new T.Mesh(new T.BoxGeometry(35,.01,.095),new T.MeshStandardMaterial({color:0xefe9cc}))
      mark.position.set(0,.005,z)
      scene.add(mark)
    }
    const cast=new Cast(library)
    const player={x:1.415,z:0,yaw:0,hp:100,role:'Даня'}
    cast.player=player
    window.cabinViews=(key,filter)=>{
      const bus={trolley:['7',false],nefaz:['24-П',false],vega:['24-П',true],vector:['3-П',true],
        midCab:['22К',false],stepCab:['22К',true],lineCab:['17К',true]}[key]
      const shape=bus?{variant:4,transit:true,bus:key!=='trolley',routeNumber:bus[0],shortBus:bus[1],
        line:{length:710},at:0,next:{at:340,name:'Центр'},riders:Array.from({length:8},(_,j)=>({variant:5+j,hp:100,stops:j+1}))}:
        catalogue.find(q=>q.key===key).shape
      const car={...shape,x:0,z:0,yaw:0,hp:100,speed:0,passengers:key==='city'?1:3,fares:key==='city'?[11]:['Соня',4,3],driverVariant:6,
        color:0x497e97,quality:2}
      const model=makeCar(car),data=model.userData.vehicle,result={}
      scene.add(model)
      const seat=bus?busLayout(car).seats.find(s=>s.x>0):seatPose(data,car,1)
      const {x,y,z}=seat
      const scale=bus?1.27:data.heavy?1.149:1
      const views=[
        ['front',[.04,y+1.114,z-4.107*scale],[0,y+.406,z]],
        ['corner',[1.915*scale,y+1.067,z-1.771],[0,y+.388,z]],
        ['side',[1.395*scale,y+1.098,z+.585],[x,y+.312,z-.054]],
        ['window',[data.width+.225,y+.801,z-.298],[x,y+.153,z-.131]],
        // Diagnostic free camera in the aisle or above the handbrake.
        // Leave the entire exterior body in view, including the wheels.
        // The tall centre console of the delivery van covers the usual probe.
        ['feet',key==='bread'?[-.17,y+.23,z-.063]:[bus?.05:0,y+.391,z-.241],[x,y-.158,z-.289]],
        ['inside',cabinEye(car).toArray(),[x,y+.293,z-.121]]
      ]
      if(key==='city')views.splice(0,0,
        ['bonnet',[.048,y+1.164,z-3.1],[0,y+.379,z]],
        ['profile',[1.574,y+1.239,z+.315],[x,y+.537,z-.074]])
      for(const [name,eye,aim]of views){
        if(filter&&!filter.includes(name))continue
        const inside=name==='inside'
        camera.position.set(...eye)
        camera.lookAt(...aim)
        camera.updateMatrixWorld(true)
        player.passenger=bus&&inside?car:null
        player.car=!bus&&inside?car:null
        for(let i=0;i<3;i++){
          const t=2.531+i*.034
          poseCar(model,car,t,.075,inside,800)
          model.updateMatrixWorld(true)
          if(bus)busPeople(model,car,cast,t,.034,camera,2,player)
          else{
            streetOccupants(model,car,cast,t,.034,camera,2,player)
            if(inside)cabinOccupants(model,car,cast,t,.034,camera)
          }
          renderer.render(scene,camera)
        }
        // Draw counts alone also pass when a nearby solid fills the whole view.
        preview.drawImage(renderer.domElement,0,0,sample.width,sample.height)
        const rgba=preview.getImageData(0,0,sample.width,sample.height).data
        let min=255,max=0
        for(let i=0;i<rgba.length;i+=4){
          const value=(rgba[i]+rgba[i+1]+rgba[i+2])/3
          min=Math.min(min,value)
          max=Math.max(max,value)
        }
        result[name]={calls:renderer.info.render.calls,tris:renderer.info.render.triangles,range:max-min,
          image:renderer.domElement.toDataURL('image/jpeg',.946).split(',')[1]}
      }
      if(bus)disposeBusPeople(model)
      disposeCar(model)
      scene.remove(model)
      return result
    }
  })
  const stats={}
  const views=process.env.CABIN_VIEWS?.split(',').map(s=>s.trim()).filter(Boolean)
  for(const key of vehicles){
    const records=await page.evaluate(args=>window.cabinViews(...args),[key,views?.length?views:null])
    assert.ok(Object.keys(records).length,key+' had no matching views')
    for(const [view,result]of Object.entries(records)){
      assert.ok(result.tris>500,key+' '+view)
      assert.ok(result.range>8,key+' '+view+' is obscured or blank')
      const name=key+'-'+view
      await writeFile(resolve(out,name+'.jpg'),Buffer.from(result.image,'base64'))
      stats[name]=[result.calls,result.tris]
    }
    console.log(key,Object.keys(records).length,'views')
  }
  await writeFile(resolve(out,'metrics.json'),JSON.stringify(stats,null,2))
  assert.deepEqual(issues,[])
}finally{
  await browser?.close()
  await server.close()
  await rm(cacheDir,{recursive:true,force:true})
}
