// Run separately with the local Vite server running. The probe avoids actors,
// the effects pass and the exterior so the budget reflects static rooms only.
import {chromium} from 'playwright'
import assert from 'node:assert/strict'

const fresh=process.argv.includes('--fresh')
const retail=process.argv.includes('--retail')
const service=process.argv.includes('--service')
const fashion=process.argv.includes('--fashion')
const tech=process.argv.includes('--tech')
const banks=process.argv.includes('--banks')
const goods=['beauty','hardware','decor','campus','care','sport','stage','collections','night','gifts','restaurants','motor','wash','fuel'].find(a=>process.argv.includes('--'+a))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM,
  args:['--disable-dev-shm-usage','--enable-unsafe-swiftshader']})
try{
  const page=await browser.newPage({viewport:{width:480,height:240}})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text())})
  await page.goto('http://127.0.0.1:5187/manifest.webmanifest')
  const result=await page.evaluate(async ({fresh,retail,service,fashion,tech,banks,goods})=>{
    const {World}=await import('/src/geo/index.js')
    const {makeRoom,venue}=await import('/src/indoors/index.js')
    const {counterStyle}=await import('/src/indoors/food-fresh.js')
    const {retailProfile,retailStyle}=await import('/src/indoors/retail-profiles.js')
    const {identify}=await import('/src/indoors/profiles.js')
    const {WebGLRenderer,PerspectiveCamera,Scene}=await import('/node_modules/three/build/three.module.js')
    const world=new World(await (await fetch('/data/world.json')).json())
    const renderer=new WebGLRenderer({antialias:false})
    renderer.setSize(480,240)
    const camera=new PerspectiveCamera(59,2,.03,120)
    let count=0,total=0,calls=0,textures=0,max=0,worst=''
    for(const door of world.doors)for(const t of door.tenants){
      if(goods==='restaurants'){
        if(!identify(door,t)?.house)continue
      }else if(goods){
        if(identify(door,t)?.family!==goods)continue
      }else if(tech||banks){
        if(venue(t).category!==(banks?'bank':'electronics'))continue
      }else if(fashion){
        if(identify(door,t)?.family!=='fashion')continue
      }else if(service){
        if(identify(door,t)?.family!=='service')continue
      }else if(retail){
        if(!retailStyle({profile:retailProfile(door,t),tenant:t}))continue
      }else if(fresh){
        if(!counterStyle({scene:{name:t.name},shop:venue(t),tenant:t}))continue
      }else if(t.name!=='Магнит'&&!['cafe','bakery'].includes(venue(t).category))continue
      const r=makeRoom(door,t)
      camera.position.set(0,1.762,r.start.z+.71)
      camera.lookAt(0,1.353,r.counter.z)
      r.stepLight(count%2?1250:640)
      renderer.render(r.scene,camera)
      let triangles=0
      r.scene.traverse(mesh=>{
        if(mesh.isMesh)triangles+=(mesh.count??1)*(mesh.geometry.index?.count??mesh.geometry.attributes.position.count)/3
      })
      calls=Math.max(calls,renderer.info.render.calls)
      textures=Math.max(textures,renderer.info.memory.textures)
      if(triangles>max){max=triangles;worst=t.name}
      total+=triangles
      count++
      r.dispose()
      if(r.scene.children.length||renderer.getContext().isContextLost())throw new Error(t.name)
      if(count%20===0)await new Promise(r=>requestAnimationFrame(r))
    }
    renderer.render(new Scene(),camera)
    const left={...renderer.info.memory}
    renderer.dispose()
    return {count,average:Math.round(total/count),max,worst,calls,textures,left}
  },{fresh,retail,service,fashion,tech,banks,goods})
  console.log(result)
  assert.deepEqual(errors,[])
  const min={beauty:59,hardware:125,decor:45,campus:80,care:110,sport:42,stage:22,collections:11,night:44,gifts:14,restaurants:60,motor:28,wash:15,fuel:38}
  assert.ok(result.count>=(min[goods]??(banks?60:tech?80:fashion?85:service?100:retail?53:fresh?145:320)))
  assert.ok(result.max<70000)
  assert.ok(result.calls<=11)
  assert.equal(result.left.geometries,0)
  assert.ok(result.left.textures<=1)
}finally{await browser.close()}
