import {courtApron} from './court-aprons.js'

// North side of Krasnoarmeyskaya. Leave both lamps, the crossing
// barriers, the ramp to the footway and the entrance to Olimp clear.
const strips=[
  [18952,6.487,8.103,15.92,65.41,[19.84,28.391,36.651,45.263,53.506,61.968]],
  [18953,5.603,7.199,11.891,39.477,[16.56,25.81,35.17]],
  [18953,5.603,7.199,42.84,63.827,[46.738,55.414]]
]

export function volkovaParking60(w){
  if(!w.sites.parkParking59||w.sites.volkovaParking60||w.buildings[66]?.addr!=='Красноармейская улица, 17')return
  const site=w.sites.volkovaParking60={first:w.parking.length,count:0,areas:[]}
  for(const [id,d,far,start,end,slots] of strips){
    const s=w.segments[id],{dx,dz}=s,near=s.r.width*.5-.093
    const point=(u,v)=>[s.a.x+u*dx-v*dz,s.a.z+u*dz+v*dx]
    site.areas.push(courtApron(w,{material:'tar',p:[
      ...point(start,near),...point(end,near),...point(end-.31,far),...point(start+.31,far)]}))
    for(const t of slots){
      const [x,z]=point(t,d),bay={x,z,yaw:Math.atan2(dx,-dz),parallel:true,occupancy:.71}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.count++
    }
  }
}
