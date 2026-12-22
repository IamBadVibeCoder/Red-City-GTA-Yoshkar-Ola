import {edge} from './blocks.js'
import {courtApron} from './court-aprons.js'

// A through drive behind the parking row connects the bend of the west
// courtyard drive with the middle of the eastern service street.
export function medicalLane(w,vertex){
  const b=w.buildings[29860],left=w.segments[32359],right=w.segments[47326]
  if(!w.sites.suburb64||b?.addr!=='Медицинская улица, 11'||right?.a.x!==4741.9||
      right.b.x!==4734.8||left?.a.x!==4614.8)return
  const e=edge(b.p,3),v=7.49
  const at=(u,d)=>{
    const p=e.point(u,d)
    return vertex(p.x,p.z)
  }
  const link=(r,a,b)=>{
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={id:w.segments.length,r,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    if(r===right.r)w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    return s
  }
  const old=right.b,offset=(right.a.x-e.x)*e.nx+(right.a.z-e.z)*e.nz
  const ahead=(v-offset)/(right.dx*e.nx+right.dz*e.nz)
  const joint=vertex(right.a.x+right.dx*ahead,right.a.z+right.dz*ahead)
  const previous=old.links.indexOf(right)
  if(previous<0||ahead<7||right.len-ahead<7)return
  old.links.splice(previous,1)
  right.b=joint
  right.len=ahead
  joint.links.push(right)
  const tail=link(right.r,joint,old)
  const nodes=[left.a,at(-8.04,-.37),at(-7.12,3.669),at(-4.75,6.422),at(-1.105,v),at(107.45,v),joint]
  const r={type:'service',width:4.54,drive:true,p:nodes.flatMap(q=>[q.x,q.z])}
  w.roads.push(r)
  const lanes=nodes.slice(1).map((b,j)=>link(r,nodes[j],b))
  w.sites.medicalLane={lanes,tail}
  // Recover the pre-survey stairwell IDs before exposing the new lane to
  // the entrance estimator. Routing already needs all the nodes above.
  return ()=>{
    for(const s of lanes)w.layers.segments.insert(s,s.a.x,s.a.z,s.b.x,s.b.z,r.width*.5)
  }
}

export const medicalRows=[[15.28,9],[51.107,8],[69.97,4],[91.167,8]]
export function medicalBays(w){
  if(!w.sites.medicalLane)return []
  const site=w.sites.medicalLane,e=edge(w.buildings[29860].p,3)
  // Keep the crossing, a shallow kerb cut, and a marked accessible space
  // open. Cars face outward from their own circulation lane.
  site.first=w.parking.length
  const bays=medicalRows
  const rows=[]
  for(const [u,n] of bays){
    const p=e.point(u,13.3)
    const coords=v=>Object.values(e.point(v,16.216))
    const x=u-n*1.42-.103,y=u+n*1.42+.103
    courtApron(w,{p:[...coords(x),...coords(y),...Object.values(e.point(y,10.223)),...Object.values(e.point(x,10.223))],
      material:'tar',kerbs:[0],access:false})
    rows.push([-29860,p.x,p.z,e.angle,n,true,'unmarked',.72])
  }
  site.count=bays.reduce((n,[,k])=>n+k,0)
  return rows
}
