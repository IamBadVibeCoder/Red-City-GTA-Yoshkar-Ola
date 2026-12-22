// The centre of a route can be clear while the sign next to the door
// catches a slightly offset walker. Check both shoulders as well, but
// report that separately so a narrow corridor isn't counted as blocked.
import {w,along,dist,stream,site,tiled,counts,cause,open,walkers,store} from '../city41/access-core.mjs'
const {approachPath}=await import('../../src/geo/walk.js')
await walkers()
let tested=0
const hit=[],missing=[]
const offsets=[0,.18,-.18,.35,-.35],doors=w.doors.slice().sort(tiled)
for(const d of doors){
  const q=approachPath(w,d)
  if(!q){missing.push(d.id);continue}
  const {road:s}=q,p=q.path.at(-1),t=(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz
  const path=[...q.path,along(s,Math.min(s.len,Math.max(0,t)))]
  const issues=new Map()
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i],gap=dist(a,b)
    if(gap<.001)continue
    const n=Math.ceil(gap/.15),dx=(b.x-a.x)/gap,dz=(b.z-a.z)/gap
    for(let j=0;j<=n;j++){
      const origin={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
      stream(origin)
      const floor=w.floor(origin.x,origin.z)
      for(const offset of offsets){
        tested++
        const at={x:origin.x-dz*offset,z:origin.z+dx*offset}
        if(open(at,floor))continue
        const failure=cause(at,.33,false,floor)
        const key=offset+'|'+failure.kind
        if(issues.has(key))continue
        const record={door:d.id,house:d.b?.id,label:d.b?.addr,road:s.id,offset,...site(at),hit:failure,step:i}
        issues.set(key,record)
        hit.push(record)
      }
    }
  }
}
function summaryFor(records){
  return {doors:new Set(records.map(x=>x.door)).size,byCause:counts(records)}
}
const summary={doors:doors.length,missing:missing.length,tested}
for(const offset of [0,.18,.35]){
  const records=hit.filter(p=>Math.abs(p.offset)===offset)
  summary[offset]={...summaryFor(records),new:summaryFor(records.filter(p=>p.door>=7797))}
}
console.log(JSON.stringify(summary,null,2))
store('width',{summary,missing,hit})
if(missing.length||summary[0].doors)process.exitCode=1
