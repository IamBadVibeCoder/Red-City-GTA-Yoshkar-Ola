// Run each revision in a fresh Node process. Only generation is timed.
// Geometry checks include ordering and bounds, outside the measurements.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../../',import.meta.url)
const {World}=await import(new URL('src/geo/index.js',root))
const {Terrain}=await import(new URL('src/render/land.js',root))
const {default:data}=await import(new URL('public/data/world.json',root),{with:{type:'json'}})
const T=await import(new URL('node_modules/three/build/three.module.js',root))
const world=new World(data,{consume:true})
const material=new Proxy({},{get:(target,k)=>target[k]??=new T.MeshBasicMaterial({name:k})})
const terrain=Object.assign(Object.create(Terrain.prototype),{world,material})
const spots=[[390,-72],[3131,-143],[-3200,-142],[328,-646],[-1020,-409],[1030,-360],[-3411,-299],[-1248,2192],[-7830,-181],[520,-145]]
const mean=a=>a.reduce((s,n)=>s+n,0)/a.length
for(const [quality,radius] of [[0,327],[2,630]]){
  const cpu=[],worst=[],digests=[]
  for(let round=0;round<3;round++){
    const hash=createHash('sha256')
    for(const [x,z] of spots){
      const mesh=new T.Group()
      const iterator=terrain.areas({x,z},quality,radius,mesh)
      let peak=0
      const start=process.threadCpuUsage()
      for(;;){
        const t=performance.now()
        const {done}=iterator.next()
        peak=Math.max(peak,performance.now()-t)
        if(done)break
      }
      const elapsed=process.threadCpuUsage(start)
      if(round){
        cpu.push((elapsed.user+elapsed.system)/1000)
        worst.push(peak)
      }
      for(const {geometry:g,material:m} of mesh.children){
        hash.update(JSON.stringify([m.name,g.boundingSphere]))
        for(const [key,a] of Object.entries(g.attributes)){
          hash.update(JSON.stringify([key,a.itemSize,a.array.length]))
          hash.update(a.array)
        }
        hash.update(g.index.array)
        g.dispose()
      }
    }
    digests.push(hash.digest('hex'))
  }
  assert.equal(new Set(digests).size,1)
  worst.sort((a,b)=>a-b)
  console.log(JSON.stringify({quality,radius,samples:cpu.length,meanCpuMs:mean(cpu),
    medianMaxStepMs:mean(worst.slice(worst.length/2-1,worst.length/2+1)),geometry:digests[0]}))
}
