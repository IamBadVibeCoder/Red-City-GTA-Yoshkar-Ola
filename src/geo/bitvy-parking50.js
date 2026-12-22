import {courtApron} from './court-aprons.js'

// On the uphill side of Bitvy 38 a row of parallel cars faces west.
// The aisles at either end stay clear. No individual painted lines.
export function bitvyParking(w){
  const lane=w.segments[19651]
  if(lane?.b.x!==3358.6||lane.b.z!==1153.3||
    w.buildings[29906]?.addr!=='улица Героев Сталинградской Битвы, 38')return
  // Keep the original hashed parking coordinates. At the western end
  // only the traffic node shared with Kirpichnaya moved north.
  const length=Math.hypot(81.2,8.5),dx=81.2/length,dz=8.5/length
  const point=(u,d)=>[3277.4+u*dx-d*dz,1144.8+u*dz+d*dx]
  const first=w.parking.length,count=6
  const inner=-lane.r.width*.5+.09
  const p=[...point(8.42,inner),...point(60.43,inner),...point(58.71,-5.78),...point(10.49,-5.78)]
  courtApron(w,{p,kerbs:[1,2,3],access:false})
  for(let i=0;i<count;i++){
    const [x,z]=point(14.5+8.04*i,-4.022)
    const bay={x,z,yaw:Math.atan2(-dx,dz),parallel:true,occupancy:.68}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
  }
  w.sites.bitvyParking={first,count}
}
