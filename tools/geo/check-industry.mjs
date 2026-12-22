import {World} from '../../src/geo/index.js'
import {District,building} from '../../src/render/buildings.js'
import info from '../../src/geo/workzones.json' with {type:'json'}
import data from '../../public/data/world.json' with {type:'json'}
import {performance} from 'node:perf_hooks'

const world=new World(data),tiles=new Map()
for(const [id,kind] of info.rows){
  const b=world.buildings[id]
  const key=[kind,Math.floor(b.x/128),Math.floor(b.z/128)].join('/')
  if(!tiles.has(key))tiles.set(key,[])
  tiles.get(key).push(b)
}
for(const detail of [false,true]){
  for(let pass=0;pass<3;pass++){
    const bins=[[],[],[]]
    for(const [key,items] of tiles){
      const start=performance.now(),g=new District(world)
      for(const b of items)building(g,b,detail)
      let tris=0
      for(const batch of g.batches.values()){
        tris+=batch.idx.length/3
        batch.geometry().dispose()
      }
      bins[+key[0]].push({key,n:items.length,triangles:tris,time:performance.now()-start})
    }
    if(pass<2)continue
    for(const kind of [1,2]){
      const table=bins[kind].sort((a,b)=>a.time-b.time)
      const ms=p=>+table[Math.floor(p*(table.length-1))].time.toFixed(3)
      console.log({detail,kind,tiles:table.length,median:ms(.5),p95:ms(.95),p99:ms(.99),peak:ms(1),
        triangles:table.reduce((a,b)=>a+b.triangles,0),biggest:table.sort((a,b)=>b.triangles-a.triangles)[0]})
    }
  }
}
