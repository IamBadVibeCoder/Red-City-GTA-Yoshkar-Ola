import {courtApron} from './court-aprons.js'

// Only the visible paved pockets. Existing paths and gaps between rows
// lead to the numbered porches. Use a light rear kerb without white lines.
// House, public aisle, side and tuples of centre offset, count and occupancy.
const rows=[
  [13166,41212,-1,[[20.43,8,.79],[78.9,5,.61],[104.2,9,.71]]],
  [29759,21687,-1,[[32.7,6,.83],[80.04,4,.79]]]
]

export function uraevaParking(w){
  if(w.sites.uraevaParking||w.buildings[13166]?.addr!=='бульвар Ураева, 14')return []
  const area=w.sites.uraevaParking={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,index,side,ranges] of rows){
    const s=w.segments[index],{a,dx,dz}=s,v=5.935*side
    const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
    for(const [u,n,occupancy] of ranges){
      out.push([-house,...point(u,v),Math.atan2(dz*side,dx*side),n,true,'unmarked',occupancy])
      area.count+=n
      const left=u-n*1.42-.26,right=u+n*1.42+.26
      const p=[...point(left-.65,2.1*side),...point(right+.65,2.1*side),...point(right,3.54*side),
        ...point(right,9.03*side),...point(left,9.03*side),...point(left,3.54*side)]
      // The parking renderer already builds the rear stones.
      area.areas.push(courtApron(w,{p,kerbs:[1,2,4,5],access:false}))
    }
  }
  // Street-facing customer parking. Vehicles can use the wide asphalt
  // forecourt. The through carriageway is not an NPC parking aisle.
  const s=w.segments[29659],{a,dx,dz}=s,v=-15.52
  const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
  area.customers={first:area.first+area.count,count:0,areas:[]}
  for(const [u,n] of [[13.84,5],[41.58,4],[67.42,5],[99.45,6]]){
    const l=u-n*1.42-.27,r=u+n*1.42+.27
    out.push([-13166,...point(u,v),Math.atan2(-dz,-dx),n,true,'unmarked',.72])
    area.customers.count+=n
    const p=[...point(l-2.57,-6.47),...point(r+2.57,-6.47),...point(r,-11.2),
      ...point(r,v-3.04),...point(l,v-3.04),...point(l,-11.2)]
    area.customers.areas.push(courtApron(w,{p,kerbs:[1,2,4,5]}))
  }
  return out
}
