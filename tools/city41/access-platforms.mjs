// Include survey signs with no simulated service as well as dispatchable
// platforms. The free-play map can still teleport a player to either kind.
import {w,fixtures,stream,walkers,open,site,tiled,store,dist} from './access-core.mjs'
const {clearArrival}=await import('../../src/destruction.js')
const {publicLines}=await import('../../src/life/transit.js')
const {linesAt,nearPlatform}=await import('../../src/life/departures.js')
await walkers()
const signs=[],issues=[]
let visits=0,active=0,steps=0
for(const sign of w.stops.slice().sort(tiled)){
  stream(sign)
  const p={...sign,ground:0}
  clearArrival({player:p,world:w,fixtures,open:(x,z)=>open({x,z})},true)
  const linked=linesAt(publicLines,sign),serving=nearPlatform({world:w},p,publicLines)
  const visible=new Set(linesAt(publicLines,serving).map(entry=>entry.key))
  if(linked.length)active++
  visits+=linked.length
  const road=w.nearest(p.x,p.z,48,s=>s.r.drive)
  const yaw=road?Math.atan2(road.s.dx,-road.s.dz):0
  let ways=0,left=0,right=0
  for(let i=0;i<32;i++){
    const a=yaw+i*Math.PI/16
    let clear=true
    for(let k=1;k<=12;k++){
      const x=p.x+Math.sin(a)*k*.15,z=p.z-Math.cos(a)*k*.15
      steps++
      if(!open({x,z},p.ground)||Math.abs(w.floor(x,z,p.ground)-p.ground)>.44){clear=false;break}
    }
    if(!clear)continue
    ways++
    if(Math.cos(a-yaw)>.5)left++
    if(Math.cos(a-yaw)<-.5)right++
  }
  const row={...site(sign),name:sign.name,id:w.stops.indexOf(sign),refs:linked.map(a=>a.number),
    player:site(p),gap:+dist(p,sign).toFixed(3),blocked:w.blocked(p.x,p.z,.52,p.ground),trapped:!open(p,p.ground),
    fixture:fixtures.at(p.x,p.z,.56)?.id,available:linked.every(a=>visible.has(a.key)),ways,left,right}
  signs.push(row)
  if(row.blocked||row.trapped||row.fixture!=null||!row.available||row.gap>9||!ways)issues.push(row)
}
const summary={lines:publicLines.length,signs:signs.length,active,visits,steps,
  issues:issues.length,leastWays:Math.min(...signs.map(p=>p.ways)),maxGap:Math.max(...signs.map(p=>p.gap))}
console.log(summary)
if(issues.length)console.log(issues.slice(0,8))
store('all-platforms',{summary,issues,signs})
