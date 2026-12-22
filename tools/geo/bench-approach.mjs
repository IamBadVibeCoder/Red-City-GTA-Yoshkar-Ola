import {World} from '../../src/geo/index.js'
import {building,District} from '../../src/render/buildings.js'
import {DistrictBatch} from '../../src/render/district-batch.js'
import {civicSculpture,farSculpture} from '../../src/render/nogotkov.js'
import data from '../../public/data/world.json' with {type:'json'}

// Geometry preparation only. The reported time excludes shader compilation,
// textures and drawing, which depend on the target device.
const world=new World(data)
const stats=[]
for(const b of [
  world.buildings[5352],world.buildings[5353],world.buildings[8027],world.buildings[6270],
  ...Object.values(world.sites.arrivals),world.sites.coach,null
]){
  const row={id:b?.id??'statues'}
  for(const detail of [true,false]){
    const elapsed=[]
    let tris=0
    for(let i=0;i<35;i++){
      const g=new District(world)
      const batch=b?null:new DistrictBatch()
      const start=performance.now()
      if(b)building(g,b,detail)
      else (detail?civicSculpture:farSculpture)(batch)
      elapsed.push(performance.now()-start)
      if(!i)tris=batch?batch.idx.length/3:[...g.batches.values()].reduce((v,b)=>v+b.idx.length,0)/3
    }
    const key=detail?'near':'far'
    row[key]=tris
    row[key+'Ms']=+elapsed.sort((a,b)=>a-b)[17].toFixed(3)
  }
  stats.push(row)
}
console.table(stats)
