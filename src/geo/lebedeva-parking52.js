import {courtApron} from './court-aprons.js'

// Parallel pockets by the post-war blocks. Distances are measured along
// each service lane, leaving a gap opposite the residential walkways.
export const lebedevaBays=[
  [23965,-1,[22.1,38.67,54.1,71.22]],
  [23965,1,[23.02,31.06,43.72,55.84,63.88,74.23]],
  [23985,-1,[11.98,20.02,33.05]]
]
export function lebedevaParking(w){
  if(w.sites.lebedevaParking||w.buildings[371]?.addr!=='улица Лебедева, 35'||w.segments[23965]?.a.x!==3723.1||
    w.segments[23985]?.a.x!==3644.5)return
  const first=w.parking.length
  for(const [index,side,offsets]of lebedevaBays){
    const {a,dx,dz}=w.segments[index]
    const point=(u,d)=>[a.x+u*dx-side*d*dz,a.z+u*dz+side*d*dx]
    const start=offsets[0]-4.36,end=offsets.at(-1)+4.36
    const p=[...point(start-1,2.18),...point(end+1,2.18),...point(end,5.75),...point(start,5.75)]
    courtApron(w,{p,kerbs:[1,3],access:false})
    for(const t of offsets){
      const [x,z]=point(t,4.022)
      const bay={x,z,yaw:Math.atan2(side*dx,-side*dz),parallel:true,occupancy:.61}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
    }
  }
  w.sites.lebedevaParking={first,count:w.parking.length-first}
}
