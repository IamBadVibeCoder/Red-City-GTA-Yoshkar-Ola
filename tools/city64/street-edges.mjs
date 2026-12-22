// The nearest centreline is not necessarily the nearest road edge. A
// wider incoming street can reach a porch at its rounded end cap while
// a narrower lane between the two appears to have room to spare.
import {pathToFileURL} from 'node:url'
function distance2(p,a,b){
  const dx=b.x-a.x,dz=b.z-a.z
  const t=Math.max(0,Math.min(1,((p.x-a.x)*dx+(p.z-a.z)*dz)/(dx*dx+dz*dz||1)))
  return (p.x-a.x-t*dx)**2+(p.z-a.z-t*dz)**2
}
const side=(p,a,b)=>(p.x-a.x)*(b.z-a.z)-(p.z-a.z)*(b.x-a.x)
function separation2(p,q,a,b){
  if(side(p,a,b)*side(q,a,b)<0&&side(a,p,q)*side(b,p,q)<0)return 0
  return Math.min(distance2(p,a,b),distance2(q,a,b),distance2(a,p,q),distance2(b,p,q))
}
function inside(p,box){
  const signs=box.map((a,i)=>side(p,a,box[(i+1)%4]))
  return signs.every(v=>v>=0)||signs.every(v=>v<=0)
}
export function streetEdges(w){
  const rows=[]
  let stairs=0
  for(const d of w.doors){
    const s=d.stairs||w.steps(d.x,d.z)
    if(!s?.at||!s.half||!s.depth)continue
    stairs++
    const box=[s.at(-s.half,0),s.at(-s.half,s.depth),s.at(s.half,s.depth),s.at(s.half,0)]
    const mid=s.at(0,s.depth*.5)
    let clearance=Infinity,street
    for(const lane of w.near(mid.x,mid.z,11+s.depth+s.half,'segments')){
      if(!lane.r.drive)continue
      let nearest=inside(lane.a,box)||inside(lane.b,box)?0:Infinity
      for(let i=0;i<4;i++)nearest=Math.min(nearest,separation2(lane.a,lane.b,box[i],box[(i+1)%4]))
      const offset=Math.sqrt(nearest)-lane.r.width*.5
      if(offset>=clearance)continue
      street=lane
      clearance=offset
    }
    if(street&&clearance<3)rows.push([d.id,street.id,clearance,d.b.id,d.b.addr,mid.x,mid.z])
  }
  return {stairs,rows:rows.sort((a,b)=>a[2]-b[2])}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {w,store}=await import('../city41/access-core.mjs')
  const {stairs,rows}=streetEdges(w)
  const narrow=rows.filter(q=>q[2]<.38)
  console.log({stairs,close:rows.length,narrow:narrow.length,first:rows[0]})
  store('steps-by-street',rows)
  if(narrow.length)process.exitCode=1
}
