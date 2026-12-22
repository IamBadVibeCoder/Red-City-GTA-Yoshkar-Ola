import {courtApron} from './court-aprons.js'

// The west side of Pervomayskaya has a wider pocket than the shaded
// service road behind no. 100. Keep the lamp standards between rows.
const strips=[
  [5256,1,7.223,9.006,16.88,101.26,[20.91,29.04,37.31,45.46,54.32,62.76,71.48,80.31,89.07,97.9]],
  [8203,1,6.727,8.094,12.41,38.63,[16.56,25.81,35.17]],
  [8203,1,6.727,8.094,43.61,69.46,[47.1,56.35,66.06]],
  [5536,-1,8.727,10.921,45.55,68.12,[49.25,57.3,65.27]],
  [5536,-1,8.727,10.921,74.9,92.83,[78.37,86.84]],
  [5537,-1,9.367,12.214,.04,56.72,[3.64,12.01,20.53,28.76,36.96,45.02,53.18]],
  [9442,-1,4.14,5.854,58.4,107.32,[62.62,70.54,78.92,86.84,95.3,103.3]]
]

export function redArmyParking(w){
  if(!w.sites.firstMayParking||w.sites.redArmyParking)return
  const site=w.sites.redArmyParking={first:w.parking.length,count:0,areas:[]}
  for(const [id,side,d,far,start,end,slots] of strips){
    const s=w.segments[id],{dx,dz}=s,near=s.r.width*.5-.093
    const point=(u,v)=>[s.a.x+u*dx-side*v*dz,s.a.z+u*dz+side*v*dx]
    site.areas.push(courtApron(w,{material:'tar',p:[
      ...point(start,near),...point(end,near),...point(end-.31,far),...point(start+.31,far)]}))
    for(const t of slots){
      const [x,z]=point(t,d),bay={x,z,yaw:Math.atan2(dx*side,-dz*side),parallel:true,occupancy:id===9442?.61:.79}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.count++
    }
  }
}
