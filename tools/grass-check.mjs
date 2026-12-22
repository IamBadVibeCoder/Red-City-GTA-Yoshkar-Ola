import {chromium,webkit} from 'playwright'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const dir='../red-city-qa/lighting/'+(process.argv[2]||'turf')
await mkdir(dir,{recursive:true})
const web=process.env.WEBKIT,q=Number(process.env.Q??1)
const b=web?await webkit.launch({executablePath:web}):await chromium.launch({executablePath:process.env.CHROMIUM,args:['--enable-unsafe-swiftshader','--disable-dev-shm-usage']})
const p=await b.newPage({viewport:q?{width:1280,height:720}:{width:844,height:390},hasTouch:!q})
const errors=[]
p.setDefaultTimeout(155000)
p.on('pageerror',e=>errors.push(e.message))
p.on('console',e=>{if(e.type()==='error')errors.push(e.text().slice(-395))})
try{
  await p.goto('http://127.0.0.1:5187/qa.html?q='+q+'&'+(process.argv[3]||'shore')+(q?'':'&mobile=1'))
  await p.waitForFunction(()=>window.render&&rc.terrain.meadow.ready)
  const info=await p.evaluate(async()=>{
    const m=rc.terrain.meadow
    m.update(s.player,rc.q,true)
    render()
    const g=m.mesh.geometry
    let raised=0,shown=0
    const list=[]
    for(let i=0;i<g.instanceCount;i++){
      const v=rc.camera.position.clone().fromBufferAttribute(g.attributes.patchPosition,i)
      if(v.y>0){
        raised++
        const pos=v.clone().project(rc.camera)
        if(pos.z>0&&pos.z<1&&Math.abs(pos.x)<1&&Math.abs(pos.y)<1){
          shown++
          if(list.length<3)list.push([v.toArray(),pos.toArray()])
        }
      }
    }
    const draw=()=>{
      rc.film.render(rc.renderer,rc.scene,rc.camera,rc.q)
      return rc.renderer.domElement.toDataURL('image/png')
    }
    const all=draw()
    const full={...rc.film.stats}
    m.mesh.visible=false
    const bare=draw()
    const removed=full.triangles-rc.film.stats.triangles
    return {all,bare,removed,raised,shown,list,program:m.mesh.material.customProgramCacheKey(),grass:g.instanceCount}
  })
  for(const key of ['all','bare']){
    await writeFile(dir+'/q'+q+'-'+key+'.png',Buffer.from(info[key].split(',')[1],'base64'))
    delete info[key]
  }
  console.log(JSON.stringify(info))
  assert.ok(info.removed===info.grass*6)
  assert.deepEqual(errors,[])
}finally{await b.close()}
