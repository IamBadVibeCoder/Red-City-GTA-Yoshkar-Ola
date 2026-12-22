import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {District} from '../src/render/buildings.js'
import {nikonova} from '../src/render/nikonova.js'
const w=new World(data),b=w.near(858,-52,13,'buildings').find(b=>b.id===13887)
for(const detail of [false,true]){
  const times=[]
  let total=0,size=0
  for(let i=0;i<19;i++){
    const g=new District(w)
    const start=performance.now()
    nikonova(g,b,detail)
    total=0;size=0
    for(const batch of g.batches.values()){
      const geo=batch.geometry()
      geo.computeBoundingSphere()
      total+=geo.index.count/3
      size+=Object.values(geo.attributes).reduce((sum,a)=>sum+a.array.byteLength,geo.index.array.byteLength)
      geo.dispose()
    }
    times.push(+(performance.now()-start).toFixed(2))
  }
  const first=times[0]
  times.sort((a,b)=>a-b)
  console.log({detail,first,triangles:total,bytes:size,median:times[9]})
}
