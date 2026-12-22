// Sweep both directions through every vehicle passage and test junctions
// including a second turn beyond short exit stubs. The same branch, gating,
// steering and collision checks run during play at 30 Hz.
import {w,fixtures,stream,cause,along,store,driveable,laneAt} from '../city41/access-core.mjs'
import {replay} from '../city41/access-sim.mjs'
const {gated}=await import('../../src/life/junction.js')
const life={world:w,cars:[],hooks:{fixture:(...p)=>fixtures.at(...p)}}
const ids=new Set(),holes=[]
for(const s of w.segments.filter(s=>s.r.passage&&driveable(s))){
  ids.add(s.id)
  holes.push(s.id)
  for(const node of [s.a,s.b])for(const q of node.links)if(driveable(q)){
    ids.add(q.id)
    if(q.len<12)for(const next of [q.a,q.b])for(const r of next.links)if(driveable(r))ids.add(r.id)
  }
}
let count=0,samples=0,passed=0,raisedPassed=0
const redirected=[],closed=[],slow=[],stuck=[],contacts=[]
function test(row,kind){
  count++
  let result
  try{
    result=replay(row,kind,false)
  }catch(e){
    // Wide approach roads can choose a different exit for this starting
    // lane. Report these as untested rather than completed journeys.
    if(!/^Left the prescribed route at /.test(e.message))throw e
    redirected.push({row,kind,error:e.message})
    return
  }
  if(result.ok&&result.initialFit){
    passed++
    if(result.stall>4.5)slow.push({row,kind,result})
    return
  }
  stream(result.final)
  const barriers=result.path.filter(k=>gated(life,w.segments[Math.abs(k)]))
  if(barriers.length){
    closed.push({row,kind,barriers})
    result=replay(row,kind,false,true)
    if(result.ok&&result.initialFit){
      raisedPassed++
      return
    }
  }
  stuck.push({row,kind,barriers,result})
}
for(const id of ids){
  const s=w.segments[id]
  for(const dir of s.r.oneway?[1]:[-1,1]){
    const n=dir>0?s.b:s.a
    const side=laneAt(life,s,dir)
    for(let t=0;t<s.len;t+=.08){
      samples++
      const p=along(s,t,side)
      stream(p)
      const f=fixtures.at(p.x,p.z,.982)
      if(w.blocked(p.x,p.z,1.055,0,true)||f&&f.kind!=='barrier'){
        contacts.push({id,t,dir,...p,side,hit:cause(p,1.055,true)})
        break
      }
    }
    for(const next of n.links){
      if(next===s||!driveable(next)||next.r.oneway&&next.b===n)continue
      const dot=dir*(next.a===n?1:-1)*(s.dx*next.dx+s.dz*next.dz)
      if(dot<-.82)continue
      const row=[id,dir,next.id,n.x,n.z,'portal']
      for(const kind of ['sedan','van'])test(row,kind)
    }
  }
}
const summary={holes:holes.length,segments:ids.size,samples,count,passed,
  redirected:redirected.length,closed:closed.length,raisedPassed,slow:slow.length,
  stuck:stuck.length,contacts:contacts.length}
console.log(summary)
store('arches',{summary,stuck,contacts,holes,redirected,closed,slow})
if(stuck.length||contacts.length)process.exitCode=1
