import {courtApron} from './court-aprons.js'

// Only the visible paved pockets. Existing paths and gaps between rows
// lead to the numbered porches. Use a light rear kerb without white lines.
// House, public aisle, side and tuples of centre offset, count and occupancy.
const rows=[
  [547,20384,1,[[43.2,3,.51]]],
  [547,20388,1,[[13.6,5,.67]]],
  [547,20389,1,[[32.7,7,.59],[89.1,4,.63],[111.3,4,.65]]],
  [29764,9374,-1,[[13.7,4,.65],[36.6,5,.76],[48.4,2,.61]]],
  [29765,9372,1,[[57.3,6,.83]]],
  [6251,23077,1,[[15.5,5,.67]]],
  [6251,23077,-1,[[18.28,5,.78]]],
  [6251,23075,-1,[[21.3,5,.57],[36.7,3,.65]]],
  [6253,46472,-1,[[14.8,5,.76]]],
  [6262,44365,1,[[10.9,3,.54],[42.7,5,.62],[59.4,4,.52],[79.6,7,.69]]]
]

export function municipalParking(w){
  if(!w.sites.mirnyParking||w.segments[20384]?.a.x!==1548.2||w.buildings[547]?.addr!=='улица Эшкинина, 22')return []
  const area=w.sites.municipalYards={first:w.parking.length,count:0,areas:[]}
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
