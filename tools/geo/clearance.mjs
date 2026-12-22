// Feed the offline clearance calculation with exactly the same building outlines,
// open passages, segment order and manual corrections as the game.
import data from '../../public/data/world.json' with {type:'json'}
import {World} from '../../src/geo/index.js'
import {dispatch} from '../../src/dispatch/index.js'
const w=new World(data,{clearance:false,consume:true})
const ids=new Map(w.roads.map((r,i)=>[r.p,i]))
const ways=w.roads.map(r=>r.p)
const fixed=[...w.crossings,...w.stops,...w.lights].map(({x,z})=>[x,z])
// Road-centred passenger pickups and drop-offs must stay on the graph.
for(const {goals} of dispatch(w))for(const g of goals)if(g.kind==='stop'||g.kind==='drive'){
  const {s}=w.nearest(g.x,g.z,6)
  fixed.push([s.a.x,s.a.z],[s.b.x,s.b.z])
}
// Preserve the side of the courtyard used by the staircases on Polevaya 1A,
// the 17K turn at the lamp on its approach and the industrial arch piers.
fixed.push([-5218.8,-497.1],[-5217.7,-480.7],[5057.9,-2710.7])
const buildings=w.buildings.filter(b=>!b.wheel&&!b.beachTower&&!(b.openShelter&&!b.doors.length)&&
  !(b.base>2.5)).map(b=>[b.p,b.holes||[]])
const segments=[]
for(const s of w.segments.slice(0,w.osmSegmentCount)){
  const {id,a,b,r}=s
  if(!r.drive)continue
  const allowed=!r.bridge&&!r.passage&&!r.tunnel&&!r.frontage&&!r.oneway&&!r.lanes&&!r.layer&&
    ['residential','unclassified','living_street','secondary','tertiary'].includes(r.type)
  segments.push([id,ids.get(r.p),a.x,a.z,b.x,b.z,r.width,allowed])
}
process.stdout.write(JSON.stringify({source:w.sourceSha256,ways,fixed,buildings,segments}))
