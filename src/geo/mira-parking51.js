import {courtApron} from './court-aprons.js'

// Only the visible paved pockets. Existing paths and gaps between rows
// lead to the numbered porches. Use a light rear kerb without white lines.
// House, public aisle, side and tuples of centre offset, count and occupancy.
const rows=[
  [6370,63365,1,[[16.5,6,.68],[40.9,5,.59]]],
  [6370,63364,1,[[30.5,4,.63]]],
  [388,6885,-1,[[23.18,3,.77]]]
]

export function miraParking(w){
  if(!w.sites.kirovaParking||w.buildings[6370]?.addr!=='бульвар Ураева, 5')return []
  const area=w.sites.miraParking={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,index,side,ranges] of rows){
    const s=w.segments[index],{a,dx,dz}=s,v=(s.r.type==='residential'?6.435:5.935)*side
    const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
    for(const [u,n,occupancy] of ranges){
      out.push([-house,...point(u,v),Math.atan2(dz*side,dx*side),n,true,'unmarked',occupancy])
      area.count+=n
      // At Mira 52 the road builder cuts the kerb and supplies the apron.
      if(s.r.type==='residential')continue
      const left=u-n*1.42-.26,right=u+n*1.42+.26
      const p=[...point(left-.65,2.1*side),...point(right+.65,2.1*side),...point(right,3.54*side),
        ...point(right,9.03*side),...point(left,9.03*side),...point(left,3.54*side)]
      // The parking renderer already builds the rear stones.
      area.areas.push(courtApron(w,{p,kerbs:[1,2,4,5],access:false}))
    }
  }
  return out
}
