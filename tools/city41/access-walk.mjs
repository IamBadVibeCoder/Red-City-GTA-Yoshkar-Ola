// Courtyard access in both directions. The visual path is proposed before
// loading vegetation and props, as in the cached footway construction.
import {w,fixtures,walkers,open,stream,tiled,site,round,cause,dist,counts,store,headroom} from './access-core.mjs'
await walkers()
const {approachPath}=await import('../../src/geo/walk.js')
const {exitPoint}=await import('../../src/life/alarm.js')
const life={world:w,cars:[],people:[],hooks:{fixture:(...p)=>fixtures.at(...p)}}
const limit=process.argv.find(s=>s.startsWith('--door='))?.slice(7)
const doors=w.doors.filter(d=>!limit||limit.split(',').includes(String(d.id))).sort(tiled)
const routes=doors.map(d=>({d,q:approachPath(w,d)}))
const failures=[],blocked=[],exits=[],detached=[],tooLow=[],noTrigger=[],close=[]
const home=d=>({id:d.id,b:d.b?.id,label:d.b?.addr||d.b?.name,shops:d.tenants.map(t=>t.name).filter(Boolean).join(', ')||undefined})
const log=(d,p,hit)=>({...home(d),...site(p),hit})
const trigger=(d,p,y)=>{
  if(d.foodTruck)return true
  const gap=dist(d,p)
  if(gap>=2.87||d.stairs&&Math.abs(d.stairs.height-y)>=.3)return false
  return !w.near(p.x,p.z,8,'doors').some(o=>o!==d&&!o.foodTruck&&
    (!o.stairs||Math.abs(o.stairs.height-y)<.3)&&dist(o,p)<gap)
}
let steps=0,longest=0,staircases=0
for(const {d,q} of routes){
  stream(d)
  const dest=w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
  const p=exitPoint(life,dest,d),floor=w.floor(p.x,p.z,d.stairs?.height||0)
  const free=open(p,floor)
  let outward=0
  for(let i=0;i<16;i++){
    const a=i*Math.PI/8
    if(open({x:p.x+.134*Math.cos(a),z:p.z+.134*Math.sin(a)},floor))outward++
  }
  if(!free||!outward)exits.push({...log(d,p,cause(p,.33,false,floor)),free,outward})
  if(dist(d,p)>4.8)detached.push({...home(d),gap:round(dist(d,p)),...site(p)})
  if(!q){failures.push(home(d));continue}
  if(d.stairs)staircases++
  const path=q.path,road=q.road
  const end=path.at(-1),start=path[0]
  if(!trigger(d,start,w.floor(start.x,start.z)))noTrigger.push({...home(d),...site(start),gap:round(dist(d,start))})
  const t=Math.max(0,Math.min(road.len,(end.x-road.a.x)*road.dx+(end.z-road.a.z)*road.dz))
  const centre={x:road.a.x+road.dx*t,z:road.a.z+road.dz*t}
  longest=Math.max(longest,dist(start,end))
  const profile=[]
  for(let i=1;i<=path.length;i++){
    const a=path[i-1],b=path[i]||centre,n=Math.max(1,Math.ceil(dist(a,b)/.19))
    for(let j=i===1?0:1;j<=n;j++)profile.push({
      x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n,apron:i===path.length&&j>0})
  }
  const touched=new Set()
  let low=false
  for(const direction of [1,-1]){
    let ground=w.floor(profile[0].x,profile[0].z)
    for(const point of profile){
      ++steps
      stream(point)
      const next=w.floor(point.x,point.z,ground)
      if(!open(point,ground)){
        const hit=cause(point,.33,false,ground)
        const key=hit.kind+Number(point.apron)
        if(!touched.has(key)){
          blocked.push({...log(d,point,hit),direction,road:road.id,connect:point.apron,ground:round(ground)})
          touched.add(key)
        }
      }
      const clear=headroom(point,next)
      if(!low&&clear<1.85){tooLow.push({...home(d),...site(point),clear:round(clear)});low=true}
      ground=next
    }
    profile.reverse()
  }
  if(d.b?.id===448||d.b?.addr==='бульвар Ураева, 4')
    close.push({...home(d),free,outward,road:road.id,collisions:[...touched],low})
}
const direct=blocked.filter(h=>!h.connect),links=blocked.filter(h=>h.connect)
const summary={doors:routes.length,staircases,steps,longest:round(longest),missing:failures.length,
  exitCollisions:exits.length,exitKinds:counts(exits),trapped:exits.filter(q=>!q.outward).length,
  distant:detached.length,wrongTarget:noTrigger.length,lowHeadroom:tooLow.length,
  paths:new Set(direct.map(q=>q.id)).size,pathKinds:counts(direct),
  roadLinks:new Set(links.map(q=>q.id)).size,roadLinkKinds:counts(links)}
console.log(summary)
store(limit?'walk-sample':'walk',{summary,exits,blocked,tooLow,detached,failures,noTrigger,close})
