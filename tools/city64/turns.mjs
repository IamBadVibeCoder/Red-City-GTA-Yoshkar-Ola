// Replay every directed service turn meeting the amended driveways.
// Keep both sides of each connection. At a controlled entrance record
// stopped traffic first, then test the manoeuvre with the gate lifted.
import {w,fixtures,stream,along,laneAt,store} from '../city41/access-core.mjs'
import {replay} from '../city41/access-sim.mjs'
import {stroiteleyLanes68} from '../../src/geo/stroiteley-lanes68.js'
import {nagornyLanes67} from '../../src/geo/nagorny-lanes67.js'
import {porchWidths64,suburbBends64} from '../../src/geo/suburban-access64.js'
const {canFit}=await import('../../src/life/road-space.js')
const nagorny=process.argv.includes('--nagorny')
const stroiteley=process.argv.includes('--stroiteley')
const id=stroiteley?'turns68':nagorny?'turns67':'turns64'
const roads=new Set(stroiteley?[]:nagorny
  ?[w.sites.kirpichnaya67.aisle,w.segments[90425]]
  :Object.keys(porchWidths64).map(key=>w.segments[key]))
for(const [,,,x,z] of stroiteley?stroiteleyLanes68:nagorny?nagornyLanes67:suburbBends64){
  const n=w.nodes.find(n=>n.x===x&&n.z===z)
  if(!n)throw Error('Missing junction at '+x+', '+z)
  for(const s of n.links)if(s.r.drive)roads.add(s)
}
const rows=[],hits=[],results=[],controlled=[]
let probes=0
for(const s of roads){
  const yaw=Math.atan2(s.dx,-s.dz)
  for(const dir of [-1,1]){
    const p=dir>0?s.b:s.a
    for(const q of p.links){
      if(q===s||!q.r.drive)continue
      const d=q.a===p?1:-1
      if(dir*d*(s.dx*q.dx+s.dz*q.dz)<-.76)continue
      if((dir>0||!s.r.oneway)&&(d>0||!q.r.oneway))rows.push([s.id,dir,q.id,p.x,p.z,'yard'])
      if(!roads.has(q)&&(dir<0||!s.r.oneway)&&(d<0||!q.r.oneway))
        rows.push([q.id,-d,s.id,p.x,p.z,'yard'])
    }
  }
  for(const dir of [-1,0,1]){
    if(dir<0&&s.r.oneway)continue
    const lat=dir?laneAt({world:w},s,dir):0
    const count=Math.ceil(s.len/.064)
    for(let i=0;i<=count;i++){
      const p=along(s,i*s.len/count,lat)
      stream(p)
      probes++
      const f=fixtures.at(p.x,p.z,1.05)
      if(!canFit(w,{variant:2},p,yaw)||f){
        hits.push({s:s.id,dir,...p,fixture:f?.id})
        break
      }
    }
  }
}
const passed=r=>r.ok&&r.initialFit&&r.stall<4
for(const row of rows)for(const kind of ['sedan','van'])for(const line of [true,false]){
  // Start the car on a straight, not 13 cm from the turn on Pushkina.
  const approach=row[0]===72410&&row[2]===72409?26:18
  const run=raised=>replay([...row,kind],kind,line,raised,false,approach)
  let result=run(false)
  if(!passed(result)){
    const test=run(true)
    if(passed(test)){
      controlled.push(result)
      result=test
    }
  }
  results.push(result)
}
const errors=results.filter(p=>!passed(p))
const summary={roads:roads.size,probes,hits:hits.length,turns:rows.length,runs:results.length,gated:controlled.length,failed:errors.length}
console.log(summary)
store(id,{summary,hits,errors,controlled,results})
if(errors.length||hits.length)process.exitCode=1
