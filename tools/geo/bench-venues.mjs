import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
import {District,building} from '../../src/render/buildings.js'
import {landmarks} from '../../src/render/landmarks.js'
import {Scene} from 'three'
import {art} from '../../src/geo/venues.js'
// Median CPU time to produce geometry on this machine. Excludes GPU
// upload, atlas creation and the interleaved city simulation.
const w=new World(data)
console.log('id, name, [near triangles, near ms, distant triangles, distant ms]')
for(const b of Object.values(w.sites.venues)){
  const total=[]
  for(const detail of [true,false]){
    const costs=[]
    for(let i=0;i<30;i++){
      const district=new District(w)
      const tick=performance.now()
      building(district,b,detail)
      costs.push(performance.now()-tick)
      if(i===0)total.push([...district.batches.values()].reduce((v,b)=>v+b.idx.length,0)/3)
    }
    total.push(costs.sort((a,b)=>a-b)[15].toFixed(2))
  }
  console.log(b.id,b.name,total)
}
console.log('Gallery: distance, game minute, triangles, calls (excluding canvas dial)')
const scene=new Scene(),m=landmarks(scene,w)
for(const [d,t] of [[5,719],[5,721.25],[550,723]]){
  m.update(art.at(3,d),t,45)
  let c=0,k=0
  scene.children.find(o=>o.name.startsWith('Национальная')).traverse(o=>{
    if(o.isMesh&&o.visible){
      k++
      c+=Math.min(o.geometry.index.count,o.geometry.drawRange.count)/3
    }
  })
  console.log(d,t,c,k)
}
m.dispose()
