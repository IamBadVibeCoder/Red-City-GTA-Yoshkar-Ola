// Re-run actual NPC manoeuvres for both passenger cars and vans, then
// sweep both lanes against a fully occupied parking area. Node 22.
import {w,fixtures,stream,cause,dist,along,store,driveable,laneAt} from '../city41/access-core.mjs'
import {replay} from '../city41/access-sim.mjs'

import {collision} from '../../src/life/road-space.js'
const reports={}
function inspect(name,roads){
  const tests=[],contacts=[],redirected=[]
  let visits=0
  for(const id of roads){
    const s=w.segments[id],mid=along(s,s.len/2)
    const lot=w.near(mid.x,mid.z,s.len*.5+14,'parking')
      .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
    for(const dir of s.r.oneway?[1]:[-1,1]){
      const node=dir===1?s.b:s.a
      const rows=s.len>26?[[s.id,dir,0,mid.x,mid.z,'main']]:[]
      for(const other of node.links){
        if(other===s||!driveable(other)||other.len<=4||other.r.oneway&&other.b===node)continue
        rows.push([s.id,dir,other.id,node.x,node.z,'junction'])
      }
      for(const c of rows)for(const lead of ['sedan','van'])for(const convoy of [false,true]){
        try{
          tests.push({...replay(c,lead,convoy,true),lead,convoy})
        }catch(e){
          if(!e.message.includes('Left the prescribed route'))throw e
          redirected.push({row:c,lead,convoy})
        }
      }
      const seen=new Set()
      for(let t=0;t<=s.len;t+=.085){
        const p=along(s,t,laneAt({world:w},s,dir))
        p.yaw=Math.atan2(dir*s.dx,-dir*s.dz)
        stream(p)
        visits++
        const car=lot.find(c=>dist(c,p)<9&&collision({variant:2},p,p.yaw,c,.22))
        const f=fixtures.at(p.x,p.z,1.055)
        if(!w.blocked(p.x,p.z,1.055,0,true)&&(!f||f.kind==='barrier')&&!car)continue
        const hit=car?{kind:'parked',x:car.x,z:car.z}:cause(p,1.055,true)
        if(seen.has(hit.kind))continue
        seen.add(hit.kind)
        contacts.push({id,t,dir,...p,hit})
      }
    }
  }
  const stopped=tests.filter(t=>!t.ok||!t.initialFit||t.stall>4)
  const summary={roads:roads.length,tests:tests.length,bad:stopped.length,visits,hits:contacts.length,redirected:redirected.length}
  console.log(name,summary)
  reports[name]={summary,stopped,contacts,redirected,tests}
}
inspect('courts',[23178,23179,23180,23181,23143,23144,35755,35756,35757,44438,44439,9477,79808,79809,
  9322,9323,9324,9325,9329,9330,9331,91637,91691,11715,19906,19907,19908,
  44440,44441,26785,26786,91388,91389,91390])
store('traffic-courts',reports)
if(reports.courts.stopped.length||reports.courts.contacts.length)process.exitCode=1
