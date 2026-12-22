import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='../red-city-qa/lighting/'+(process.argv[2]||'cloth')
await mkdir(dir,{recursive:true})
const web=process.env.WEBKIT,q=Number(process.env.Q??1)
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(155000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-970))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&'+(process.argv[3]||'shore')+(q?'':'&mobile=1'))
  await p.waitForFunction(()=>window.render&&rc.terrain.meadow.ready)
  const info=await p.evaluate(async()=>{
    const {wetCostume}=await import('/src/render/people.js')
    s.weather.rain=.88
    s.weather.wet=.98
    render()
    const {player:n}=s
    const {userData:d}=rc.playerModels.get(n)
    wetCostume(d,n,s.t+12,.92,1,null,s.world)
    if(!d.damp)throw Error('Missing coat shader')
    const water=d.damp.wetUniform.value
    const value=water.clone()
    const {camera:cam,renderer:r,film,scene}=rc
    const draw=()=>{
      film.render(r,scene,cam,rc.q)
      return r.domElement.toDataURL('image/png')
    }
    const rows=[]
    for(const [x,z,id] of [[-.61,1.22,'back'],[.61,-1.27,'front']]){
      cam.position.set(n.x+x,1.617,n.z+z)
      cam.lookAt(n.x,1.38,n.z)
      cam.fov=35
      cam.updateProjectionMatrix();cam.updateMatrixWorld()
      water.copy(value)
      const soaked=draw()
      const a=film.stats
      const shaders=r.info.programs.length
      water.set(0,0,0)
      const dry=draw()
      const b=film.stats
      if(a.calls!==b.calls||a.triangles!==b.triangles||shaders!==r.info.programs.length)throw Error('Dampness added geometry or extra program')
      rows.push({id,dry,soaked,calls:a.calls,triangles:a.triangles,shaders})
    }
    return {rows,wet:value.toArray(),code:r.getContext().getError()}
  })
  for(const {id,dry,soaked,...stats} of info.rows){
    console.log(id,info.wet,stats)
    assert.notEqual(dry,soaked)
    for(const [key,data] of Object.entries({dry,soaked}))await writeFile(dir+'/q'+q+'-'+id+'-'+key+'.png',Buffer.from(data.split(',')[1],'base64'))
  }
  assert.equal(info.code,0)
  assert.deepEqual(errors,[])
}finally{await b.close()}
