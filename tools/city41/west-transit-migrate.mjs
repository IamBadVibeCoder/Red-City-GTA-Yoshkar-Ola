// Generate route-distance correspondence and exercise ticket restoration.
// The harness stages a replacement at a fixed publicLines slot for QA only.
import {readFileSync,writeFileSync} from 'node:fs'
import {World,dist} from '../../src/geo/index.js'
import {publicLines,readRoute,resumeTransit,saveTransit,wireAnchor} from '../../src/life/transit.js'
import world from '../../public/data/world.json' with {type:'json'}
const six=process.argv.includes('--six')
const route=six?9:10
const folder=new URL('../../../red-city-qa/city41/transit/physical/'+(six?'six':'seven')+'/',import.meta.url)
const load=f=>JSON.parse(readFileSync(new URL(f+'.json',folder)))
const save=(name,data)=>writeFileSync(new URL(name+'.json',folder),JSON.stringify(data,null,2)+'\n')
const old=readRoute(load('../before')[route])
const next=readRoute(load('lines')[0])
if(old.ref!==next.ref||dist(old.sections[0],next.sections[0])>.01)throw Error('Different route seam')
const round=n=>+n.toFixed(5)
const key=p=>p.x+','+p.z
const points=new Map()
for(const s of next.sections){
  if(!points.has(key(s)))points.set(key(s),[])
  points.get(key(s)).push(s)
}
const candidates=[]
for(const a of old.sections){
  for(const b of points.get(key(a))||[]){
    if(a.u*b.u+a.v*b.v<.84)continue
    candidates.push([a.start,b.start])
  }
}
for(const a of old.stops)for(const b of next.stops){
  if(dist(a,b)<.25)candidates.push([a.at,b.at])
}
candidates.push([old.length,next.length])
candidates.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
const scores=[],previous=[]
for(const [i,p] of candidates.entries()){
  let best=0,from=-1
  for(let j=0;j<i;j++){
    if(scores[j]<=best||p[0]-candidates[j][0]<.01||p[1]-candidates[j][1]<.01)continue
    best=scores[j];from=j
  }
  scores.push(best+1)
  previous.push(from)
}
const chain=[]
for(let i=scores.length-1;i>=0;i=previous[i])chain.unshift(candidates[i])
if(chain[0][0]!==0||chain[0][1]!==0)throw Error('Seam not on longest increasing chain')
const between=(a,b,t)=>a[1]+(t-a[0])*(b[1]-a[1])/(b[0]-a[0])
// Preserve every matched distance to 2 cm while compressing long unchanged
// stretches into just their endpoints.
const anchors=[]
let start=0
while(start<chain.length-1){
  anchors.push(chain[start].map(round))
  let end=start+2
  for(;end<chain.length;end++){
    const a=chain[start],b=chain[end]
    let bad=false
    for(let i=start+1;i<end;i++)if(Math.abs(between(a,b,chain[i][0])-chain[i][1])>.019){
      bad=true
      break
    }
    if(bad)break
  }
  start=end-1
}
anchors.push(chain.at(-1).map(round))
function convert(t){
  const i=anchors.findIndex(q=>q[0]>t)
  if(i<1)return 0
  return Math.min(next.length-.000001,between(anchors[i-1],anchors[i],t))
}
const stops=old.stops.map((a,oldIndex)=>{
  const at=convert(a.at)
  const score=s=>{
    const d=Math.abs(s.at-at)
    return Math.min(d,next.length-d)+.65*dist(s,a)
  }
  const exact=next.stops.filter(s=>dist(s,a)<.25)
  const b=(exact.length?exact:next.stops.slice()).sort((x,y)=>score(x)-score(y))[0]
  return {oldIndex,oldAt:round(a.at),newIndex:next.stops.indexOf(b),newAt:round(b.at),d:round(dist(a,b)),exact:!!exact.length}
})
const table={route,ref:old.ref,before:round(old.length),after:round(next.length),anchors,stops}
save('migration',table)
const w=new World(world,{consume:true}),lines=publicLines.slice()
lines[route]=next
function sample(line,at){
  at=(at+line.length)%line.length
  const s=line.sections.findLast(p=>p.start<=at)
  return {x:s.x+(at-s.start)*s.u,z:s.z+(at-s.start)*s.v}
}
const failures=[]
const summary={route,ref:old.ref,anchors:anchors.length,full:chain.length,stops:stops.length,unchanged:stops.filter(s=>s.exact).length,driving:0,stationary:0,within12:0,maxDisplacement:0}
function test(oldAt,oldIndex=-1){
  const open=oldIndex>=0
  const at=open?next.stops[stops[oldIndex].newIndex].at:convert(oldAt)
  const before=wireAnchor(w,old,oldAt),after=wireAnchor(w,next,at)
  const d=dist(before,after)
  summary.maxDisplacement=Math.max(summary.maxDisplacement,round(d))
  if(d<=12)summary.within12++
  summary[open?'stationary':'driving']++
  const last=open?stops[oldIndex].newIndex:next.stops.findLastIndex(s=>s.at<=at)
  const a=sample(next,at-3.04),b=sample(next,at+3.04)
  const offset=(after.x-(a.x+b.x)*.5)*Math.cos(after.yaw)+(after.z-(a.z+b.z)*.5)*Math.sin(after.yaw)
  const data={route,ref:next.ref,length:Math.round(next.length),at,offset,open,next:(last+1)%next.stops.length,last,
    speed:open?0:8,hp:93,shortBus:true,riders:[[3,2,85]],exchanged:open}
  const life={world:w,cars:[],serviceLines:lines,time:10,people:[]}
  const player={...after}
  if(!resumeTransit(life,player,data)){
    failures.push({oldAt,oldIndex,at,offset,reason:'restore'})
    return
  }
  const saved=saveTransit(player,lines)
  if(!saved||saved.route!==route||saved.next!==data.next||saved.last!==last||saved.open!==open||saved.hp!==93||saved.riders.length!==1)
    failures.push({oldAt,oldIndex,at,offset,reason:'roundtrip'})
}
for(let t=0;t<old.length;t+=5)test(t)
old.stops.forEach((s,i)=>test(s.at,i))
summary.failures=failures.length
save('migration-check',{summary,failures})
console.log(summary)
if(failures.length)process.exitCode=1
