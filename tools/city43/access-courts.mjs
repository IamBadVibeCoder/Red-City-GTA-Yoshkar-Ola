// Re-run actual NPC manoeuvres for both passenger cars and vans, then
// sweep both lanes against a fully occupied parking area. Node 22.
import {w,fixtures,stream,cause,dist,along,store,driveable} from '../city41/access-core.mjs'
import {replay} from '../city41/access-sim.mjs'
const {laneAt}=await import('../../src/life/parking-path.js')
const {collision}=await import('../../src/life/road-space.js')
const {aisleAt}=await import('../../src/life/parking-path.js')
const reports={}
function inspect(name,roads){
  const tests=[],contacts=[]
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
      for(const c of rows)for(const lead of ['sedan','van'])for(const convoy of [false,true])
        tests.push({...replay(c,lead,convoy),lead,convoy})
      const seen=new Set()
      for(let t=0;t<=s.len;t+=.085){
        const p=laneAt(s,t,dir)
        stream(p)
        visits++
        const car=lot.find(c=>dist(c,p)<9&&collision({variant:2},p,p.yaw,c,.22))
        if(!w.blocked(p.x,p.z,1.15,0,true)&&!fixtures.at(p.x,p.z,1.15)&&!car)continue
        const hit=car?{kind:'parked',x:car.x,z:car.z}:cause(p,1.15,true)
        if(seen.has(hit.kind))continue
        seen.add(hit.kind)
        contacts.push({id,t,dir,...p,hit})
      }
    }
  }
  const stopped=tests.filter(t=>!t.ok||!t.initialFit||t.stall>4)
  const summary={roads:roads.length,tests:tests.length,bad:stopped.length,visits,hits:contacts.length}
  console.log(name,summary)
  reports[name]={summary,stopped,contacts,tests}
}
inspect('polevaya',[7891,7892,7893,31075,31076,31077,42465,42466,42467,42468,42469,42470,43337,43338,6805,6806,59964])
inspect('yasnaya',[49985,49986,49987,49988,49989,49995,49996,49997,54767,54768,54769,83574,83575,
  86198,86199,86200,86201,86202,86203,86205])
inspect('sredina',[78803,78804,78805,78806,78807,83609,w.sites.sredina43.id,w.sites.sredinaAisle.id])
const done=new Set(Object.values(reports).flatMap(r=>r.tests.map(t=>t.s)))
const other=w.parking.slice(8146).map(p=>aisleAt(w,p)?.s.id).filter(id=>id!=null&&!done.has(id))
inspect('others',[...new Set(other)])
store('courts',reports)
