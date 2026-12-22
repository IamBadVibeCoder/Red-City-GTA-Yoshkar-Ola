// Inspect the broad candidate pool by default. Write only unspecialised
// edges with a matching building on the current map.
import {writeFileSync} from 'node:fs'
import zones from '../../src/geo/workzones.json' with {type:'json'}
import {World} from '../../src/geo/index.js'
import {sharedWall} from '../../src/geo/attached69.js'
import {edge} from '../../src/geo/blocks.js'
import {styleFor} from '../../src/render/district.js'
import data from '../../public/data/world.json' with {type:'json'}
const w=new World(data)
const found=[]
for(const a of w.buildings){
  if(a.type!=='yes'||a.levels>2||a.addr||a.doors.length||a.material||a.roofShape||a.porch||a.plot||a.parts||a.name)continue
  const p=styleFor(a.attached69?{...a,attached69:null}:a)
  if(!p.home)continue
  let best
  for(const b of w.near(a.x,a.z,48,'buildings')){
    if(b.levels<3||!b.addr||a===b||b.parts)continue
    for(let i=0;i<a.p.length/2;i++){
      const e=edge(a.p,i)
      if(e.length<4)continue
      for(let j=0;j<b.p.length/2;j++){
        const f=edge(b.p,j)
        const span=sharedWall(e,f)
        if(!span||best&&best.span>=span)continue
        best={id:a.id,b:b.id,i,j,span:+span.toFixed(2),addr:b.addr,levels:a.levels,house:b.type,material:b.structure||b.material,timber:p.timber}
      }
    }
  }
  if(best)found.push(best)
}
if(process.argv.includes('--write')){
  const busy=new Set(zones.rows.map(q=>q[0]))
  // The postal annex at Mira, 52 already has a hand-built exterior.
  busy.add(10208)
  const rows=[]
  for(const {id,b,i,j,span} of found){
    const a=w.buildings[id]
    if(busy.has(id)||a.porches?.length||a.spans||a.sombathei||a.color||a.roof||a.structure||a.frontDoors)continue
    rows.push([id,b,i,j,span])
  }
  writeFileSync(new URL('../../src/geo/attached69.json',import.meta.url),
    JSON.stringify({source:w.sourceSha256,rows})+'\n')
  console.log(rows.length,'wings')
}else console.log(JSON.stringify(found,null,2))
