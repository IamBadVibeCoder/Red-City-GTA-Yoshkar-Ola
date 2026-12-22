import {courtApron} from './court-aprons.js'

// Only the visible paved pockets. Existing paths and gaps between rows
// lead to the numbered porches. Use a light rear kerb without white lines.
// House, public aisle, side and tuples of centre offset, count and occupancy.
const rows=[
  [23138,48179,1,[[18.8,4,.78]]],
  [23138,48185,1,[[15.2,5,.66],[34,6,.83],[50.1,5,.74]]],
  [23676,65415,-1,[[19.9,8,.81]]],
  [21031,77811,1,[[10,5,.79]]],
  [23215,47946,-1,[[18.62,5,.69]]],
  [23126,48147,1,[[31.24,5,.75]]],
  [19133,48194,1,[[14.8,5,.73]]],
  [23109,47938,1,[[13.6,4,.78]]],
  [30037,72205,-1,[[16.8,3,.68]]],
  [30037,72206,-1,[[12.4,3,.77]]]
]

export function boulevardParking(w){
  if(w.sites.boulevardParking||w.buildings[23138]?.addr?.endsWith(', 4Б')!==true)return []
  const area=w.sites.boulevardParking={first:w.parking.length,count:0,areas:[]}
  return courtRows(w,area,rows)
}

export function courtRows(w,area,rows){
  const out=[]
  for(const [house,index,side,ranges] of rows){
    const {a,dx,dz}=w.segments[index]
    const point=(u,d)=>[a.x+u*dx-d*dz,a.z+u*dz+d*dx]
    for(const [u,n,occupancy,depth=5.935] of ranges){
      const v=side*depth,back=side*(depth+3.095)
      out.push([-house,...point(u,v),Math.atan2(dz*side,dx*side),n,true,'unmarked',occupancy])
      area.count+=n
      const left=u-n*1.42-.26,right=u+n*1.42+.26
      const p=[...point(left-.65,2.1*side),...point(right+.65,2.1*side),...point(right,3.54*side),
        ...point(right,back),...point(left,back),...point(left,3.54*side)]
      // The parking renderer already builds the rear stones.
      area.areas.push(courtApron(w,{p,kerbs:[1,2,4,5],access:false}))
    }
  }
  return out
}

// The panorama also shows vehicles along the facade side of the driveway.
// Leave gaps at the steps. Perpendicular bays remain on the far side.
export function boulevardKerb(w){
  const area=w.sites.boulevardParking
  if(!area||area.kerb)return
  const s=w.segments[48185],{a,dx,dz}=s
  const point=(u,d)=>[a.x+u*dx+d*dz,a.z+u*dz-d*dx]
  const pad=(start,end,near,far,material)=>courtApron(w,{material,access:false,
    p:[...point(start,near),...point(end,near),...point(end,far),...point(start,far)]})
  area.kerb={first:w.parking.length,count:0,areas:[
    pad(.76,s.len,2.2,5.17,'tar'),
    pad(.76,s.len,5.17,6.936,'stone')
  ]}
  for(const u of [22.57,30.61,44.22,52.26]){
    const [x,z]=point(u,3.94)
    const bay={x,z,yaw:Math.atan2(-dx,dz),parallel:true,occupancy:.72}
    w.parking.push(bay)
    w.layers.parking.insert(bay,x,z)
    area.kerb.count++
  }
}
