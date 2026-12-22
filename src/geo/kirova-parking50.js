import {courtApron} from './court-aprons.js'

// Only the visible paved pockets. Existing paths and gaps between rows
// lead to the numbered porches. Use a light rear kerb without white lines.
// House, public aisle, side and tuples of centre offset, count and occupancy.
const rows=[
  [7828,23819,1,[[20.2,6,.58]]],
  [7828,23820,1,[[21.4,8,.64],[45.8,5,.53]]],
  [29761,61043,-1,[[15.25,5,.72]]],
  [20411,52032,1,[[21.6,7,.62],[44.2,6,.71],[71.7,8,.58],[97,6,.54]]]
]

export function kirovaParking(w){
  if(!w.sites.razinaParking||w.buildings[20411]?.addr!=='улица Воинов-Интернационалистов, 32')return []
  const area=w.sites.kirovaParking={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,index,side,ranges] of rows){
    const s=w.segments[index],{a,dx,dz}=s,v=5.935*side
    const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
    for(const [u,n,occupancy] of ranges){
      out.push([-house,...point(u,v),Math.atan2(dz*side,dx*side),n,true,'unmarked',occupancy])
      const left=u-n*1.42-.26,right=u+n*1.42+.26
      const p=[...point(left-.65,2.1*side),...point(right+.65,2.1*side),...point(right,3.54*side),
        ...point(right,9.03*side),...point(left,9.03*side),...point(left,3.54*side)]
      // The parking renderer already builds the rear stones.
      area.areas.push(courtApron(w,{p,kerbs:[1,2,4,5],access:false}))
      area.count+=n
    }
  }
  return out
}
