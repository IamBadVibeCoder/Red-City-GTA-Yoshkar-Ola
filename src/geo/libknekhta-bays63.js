import {courtApron} from './court-aprons.js'

// A short, unmarked parallel row between the access drive and the play
// area. Keep the opposite kerb free along the six paths to the building.
export function libknekhtaBays(w){
  if(w.sites.libknekhtaBays||w.buildings[403]?.addr!=='улица Карла Либкнехта, 65')return
  const road=w.segments[23186]
  if(road?.a.x!==3181.1||road.b.x!==3130)return
  const {a,dx,dz}=road
  const point=(u,d)=>[a.x+u*dx+d*dz,a.z+u*dz-d*dx]
  const first=w.parking.length
  const pad=courtApron(w,{p:[...point(52.5,2.14),...point(79.4,2.14),...point(78.32,5.48),...point(53.66,5.48)],kerbs:[1,3],access:false})
  for(const u of [57.87,66.02,74.18]){
    const [x,z]=point(u,3.896)
    const bay={x,z,yaw:Math.atan2(-dx,dz),parallel:true,occupancy:.79}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
  }
  w.sites.libknekhtaBays={first,count:3,pad}
}
