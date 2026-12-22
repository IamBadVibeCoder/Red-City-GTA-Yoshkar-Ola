// Identify the exact public OSM way and nearby fixtures for manual review.
import {readFileSync} from 'node:fs'
import {w,walkers,open,stream,site,round,cause,dist,store,headroom,along,location,folder,fixtures} from './access-core.mjs'
await walkers()
const snapshot=JSON.parse(readFileSync(folder+'/paths-before-rerouting.json'))
const ids=new Set(snapshot.priority.map(t=>t.s))
const roads=new Map(w.roads.map((r,i)=>[r,i]))
const points=t=>[round(t.x),round(t.z)]
function point(n){
  const y=w.floor(n.x,n.z)
  stream(n)
  const links=n.links.map(s=>s.id)
  return {x:n.x,z:n.z,y:round(y),links,clear:open(n,y),blocked:w.blocked(n.x,n.z,.33,y),obstacle:cause(n,.33,false,y)}
}
function close(s,p){
  const t=(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz
  return dist(p,along(s,Math.min(s.len,Math.max(0,t))))
}
function select(o){return Object.fromEntries(Object.entries(o).filter(([k,v])=>v!=null&&['number','string','boolean'].includes(typeof v)))}
const surveyed=[]
for(const id of ids){
  const s=w.segments[id],mid=along(s,s.len/2),range=s.len/2+90
  const hits=snapshot.priority.filter(t=>t.s===id)
  const obstructions=[]
  const nearest=field=>w.near(mid.x,mid.z,range,field).map(p=>[round(close(s,p)),p]).sort((a,b)=>a[0]-b[0])
  for(const [d,o] of nearest('fixed')){
    if(o.s){
      if(Math.min(close(s,o.s.a),close(s,o.s.b),close(o.s,s.a),close(o.s,s.b))>9)continue
      obstructions.push({...select(o),a:points(o.s.a),b:points(o.s.b)})
    }else if(d<=6)obstructions.push(select(o))
  }
  const buildings=[...new Set(hits.filter(t=>t.hit.building!=null).map(t=>t.hit.building))].map(i=>{
    const b=w.buildings[i]
    return {...select(b),p:b.p,holes:b.holes,doors:b.doors.map(q=>[q.id,q.x,q.z,q.kind])}
  })
  const stops=nearest('stops').slice(0,2).map(([d,m])=>[d,m.x,m.z,m.name])
  const benches=nearest('benches').filter(([d])=>d<5).map(([d,m])=>[d,m.x,m.z,m.angle])
  const doors=nearest('doors').slice(0,4).map(([d,m])=>[d,m.id,m.x,m.z,m.b.id])
  const a=point(s.a),b=point(s.b)
  const related=[...new Set([...s.a.links,...s.b.links])].filter(t=>t!==s).map(t=>({id:t.id,r:roads.get(t.r),type:t.r.type,a:points(t.a),b:points(t.b)}))
  surveyed.push({id,road:roads.get(s.r),type:s.r.type,properties:select(s.r),a,b,related,obstructions,buildings,stops,benches,doors,hits})
}
store('survey',surveyed)
console.log({unique:ids.size,links:surveyed.length,stops:surveyed.filter(p=>p.stops[0]?.[0]<50).map(o=>o.id)})
