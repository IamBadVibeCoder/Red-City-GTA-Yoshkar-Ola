import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

// Inside the yards reached from the existing service lanes.
// Keep the connecting roadway and the perpendicular pedestrian paths clear.
const groups=[
  [1006,18795,7.011,9.33,4],
  [6151,88797,5.621,7.48,3],
  [6151,88796,-5.851,17.92,3],
  [6151,88773,-5.472,12.75,2],
  [6151,88778,5.856,8.98,3]
]
export function druzhbyLots62(w){
  if(!w.sites.chavaynaLots61||w.buildings[1045]?.addr!=='улица Дружбы, 95А'||w.sites.druzhbyLots62)return []
  const site=w.sites.druzhbyLots62={first:w.parking.length,count:0,areas:[]}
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
