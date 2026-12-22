// With Vite running on port 5187:
// QA_DIR=../red-city-qa/heavy node tests/heavy-browser.mjs
import {chromium} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir=process.env.QA_DIR
if(dir)await mkdir(dir,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:844,height:390}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.goto('http://127.0.0.1:5187/manifest.webmanifest')
  await page.exposeFunction('saveShot',async(name,uri)=>{
    if(dir)await writeFile(dir+'/'+name+'.jpg',Buffer.from(uri.split(',')[1],'base64'))
  })
  const results=await page.evaluate(async output=>{
    const T=await import('/node_modules/three/build/three.module.js')
    const {makeHeavy,poseHeavy,disposeHeavy}=await import('/src/vehicles/heavy.js')
    const {heavyEye}=await import('/src/vehicles/heavy-spec.js')
    const {cabinMirror}=await import('/src/vehicles/mirrors.js')
    const {hurtCar,repairCar}=await import('/src/vehicles/damage.js')
    const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
    r.setSize(844,390)
    r.shadowMap.enabled=!!output
    r.shadowMap.type=T.PCFShadowMap
    const scene=new T.Scene(),camera=new T.PerspectiveCamera(36,844/390,.028,350)
    const sun=new T.DirectionalLight(0xffe6ce,1.88)
    sun.position.set(6,7,-4)
    sun.castShadow=true
    sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera,{left:-7,right:7,bottom:-7,top:7,near:.02,far:25})
    sun.shadow.normalBias=.018
    const sky=new T.HemisphereLight(0xe8f5ff,0xd4bea8,2.1)
    scene.background=new T.Color(0xcfdbe2)
    const floor=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x858380}))
    floor.rotation.x=-Math.PI/2
    floor.receiveShadow=true
    scene.add(sun,sky,floor)
    const marks=new T.MeshLambertMaterial({color:0xe9e0ca})
    for(const s of [-1,1])for(let i=-1;i<2;i++){
      const m=new T.Mesh(new T.BoxGeometry(.111,.004,3),marks)
      m.position.set(s*2.193,0,i*5.45)
      scene.add(m)
    }
    const result=[]
    const memories=[]
    const levels=['front','side','rear','mid','far','cab','crash','night']
    for(let k=0;k<2;k++){
      for(const model of ['bread','lorry','tipper']){
        const car={x:0,z:0,yaw:0,variant:2,model,quality:0,hp:100,speed:5}
        const g=makeHeavy(car)
        scene.add(g)
        const d=g.userData.vehicle
        const l=d.spec.length/2,h=d.spec.height*.5
        for(const view of levels){
          let inside=false
          const night=view==='night'?.925:0
          const phase=levels.indexOf(view)/10
          sky.intensity=2.1-1.82*night
          sun.intensity=1.88-1.72*night
          sun.position.set(6,7,view==='rear'?4:-4)
          scene.background.setHex(night?0x192331:0xcfdbe2)
          switch(view){
            case 'side':camera.position.set(-l*1.988,1.54,.034);break
            case 'rear':camera.position.set(-l*1.76,h*2.988,l*2.154);break
            case 'mid':camera.position.set(24,14,-28);break
            case 'far':camera.position.set(73,32,-83);break
            case 'cab':inside=true;heavyEye(car,camera.position);car.wheelAngle=.107;car.rain=.55;break
            case 'crash':{
              hurtCar(car,-.968,-l,36,'crash',.69)
              hurtCar(car,-d.spec.width/2,d.spec.axles[0],26,'shot',.32)
              camera.position.set(-l*1.12,h*1.47,-l*2.1)
              break
            }
            case 'night':
              repairCar(car)
              car.rain=.84
              car.hazard=1
              camera.position.set(l*.882,h*.946,-l*2.542)
              break
            default:camera.position.set(l*1.514,h*1.957,-l*1.922)
          }
          camera.fov=inside?70:view==='mid'?6:view==='far'?2.29:36
          camera.updateProjectionMatrix()
          if(inside)camera.rotation.set(-.12,0,0,'YXZ')
          else camera.lookAt(0,h,0)
          camera.updateMatrixWorld()
          g.updateMatrixWorld(true)
          d.lod.update(camera)
          poseHeavy(g,car,phase,night,inside,1045)
          if(inside)cabinMirror(r,scene,g,phase,0)
          r.render(scene,camera)
          if(!k)result.push({model,view,tri:r.info.render.triangles,
            calls:r.info.render.calls,lod:d.lod.getCurrentLevel()})
          if(!k&&output)await window.saveShot(model+'-'+view,r.domElement.toDataURL('image/jpeg',.946))
          if(r.getContext().isContextLost())throw new Error('Context lost')
        }
        disposeHeavy(g)
      }
      r.render(scene,camera)
      memories.push({...r.info.memory})
    }
    r.dispose()
    return {result,memories}
  },!!dir)
  console.table(results.result)
  console.log(results.memories)
  assert.deepEqual(errors,[])
  assert.deepEqual(...results.memories)
  for(const row of results.result){
    const lod=row.view==='mid'?1:row.view==='far'?2:0
    assert.equal(row.lod,lod)
    if(lod)assert.ok(row.calls<=8+(dir&&lod===1?1:0))
  }
}finally{await browser.close()}
