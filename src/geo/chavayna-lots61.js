import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

// Inside the two yards reached from the existing service lanes.
// Keep the boulevard itself and the perpendicular pedestrian paths clear.
const groups=[
  [719,71869,-5.982,9.78,4],
  [719,21280,5.977,4.51,2],
  [8022,21269,5.886,8.802,4]
]
export function chavaynaLots61(w){
  if(!w.sites.volkovaParking60||w.buildings[719]?.addr!=='бульвар Чавайна, 41'||w.sites.chavaynaLots61)return []
  const site=w.sites.chavaynaLots61={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,id,d,u,n]of groups){
    const road=w.segments[id],angle=Math.atan2(road.dz,road.dx)
    const {at}=localFrame(road.a.x,road.a.z,angle),side=Math.sign(d)
    const q=at(u,d),left=u-n*1.42-.14,right=u+n*1.42+.14
    out.push([-house,q.x,q.z,angle+(side<0?Math.PI:0),n,true,'unmarked',.72])
    site.count+=n
    const a=side*(road.r.width*.5-.07),b=d+side*2.941
    const p=[at(left,a),at(left,b),at(right,b),at(right,a)].flatMap(p=>[p.x,p.z])
    site.areas.push(courtApron(w,{p,material:'tar'}))
  }
  return out
}
