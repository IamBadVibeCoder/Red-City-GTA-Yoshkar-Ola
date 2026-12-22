import {courtApron} from './court-aprons.js'

// Vehicles along the edge of the lawn, outside the foot of the stairs.
// The satellite view resolves parked cars, no individual painted lines.
export function konakovaParking(w){
  if(w.buildings[29885]?.addr!=='Первомайская улица, 79'||w.sites.konakovaParking)return
  const area=w.sites.konakovaParking={first:w.parking.length,count:0,areas:[]}
  for(const [id,side,start,end,slots] of [
    [24998,-1,3.8,24.3,[8.78,17.89]],
    [83088,-1,5.62,25.9,[10.61,19.96]]
  ]){
    const {a,dx,dz}=w.segments[id]
    const point=(u,d)=>[a.x+u*dx-side*d*dz,a.z+u*dz+side*d*dx]
    area.areas.push(courtApron(w,{material:'tar',access:false,kerbs:[1,2,3],p:[
      ...point(start-1.6,2.1),...point(end+1.6,2.1),...point(end,5.51),...point(start,5.51)]}))
    for(const t of slots){
      const [x,z]=point(t,4.12),bay={x,z,yaw:Math.atan2(dx*side,-dz*side),parallel:true,occupancy:.68}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      area.count++
    }
  }
}
