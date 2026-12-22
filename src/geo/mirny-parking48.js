import {archways} from './arches.js'
import {courtApron} from './court-aprons.js'

// Survey the clear straight portions only. The driveways, ramp approaches
// and the passages through house 4 must stay open in a fully occupied yard.
// [house, aisle segment, side, [distance along aisle, count, occupancy]]
const rows=[
  // Uraeva 6А, 6Б. Four small banks around the sand surface. The two
  // gaps let pedestrians approach the gates directly from the drive.
  [29872,77911,1,[[10.9,5,.79]]],
  [29870,77916,-1,[[15.88,7,.82]]],
  [29870,61524,-1,[[17.54,6,.86],[43.86,7,.93]]],
  [29870,77917,-1,[[22.5,6,.75]]],
  [29872,77912,1,[[19.66,6,.76]]],
  // West of the courtyard playground at house 4 and its eastern return.
  [29757,47155,1,[[17.94,5,.84],[39.96,6,.78]]],
  [29758,61533,1,[[15.75,3,.81],[31.45,4,.81],[48.92,5,.84]]],
  // Outside the north and east elevations, not on the arch approaches.
  [29757,61527,-1,[[14.8,6,.6],[43.47,7,.68],[78.61,8,.7],[109.15,7,.65]]],
  [29758,61530,-1,[[18.62,8,.71]]],
  [29758,61531,1,[[16.53,7,.73],[52.89,8,.76],[72.31,4,.63]]],
  // Beside the low east end of house 6.
  [13304,47147,-1,[[18.4,8,.66]]],
  [13304,51861,1,[[12.5,4,.72]]],
  [13304,47142,-1,[[21.65,7,.72],[47.4,6,.68]]]
]

const mapped=w=>w.buildings[29756]?.mirny&&w.buildings[29870]?.addr==='бульвар Ураева, 6А'&&
  w.segments[51869]?.r.passage&&w.segments[61535]?.r.passage&&w.segments[66026]?.r.passage&&
  w.segments[77917]?.a.x===w.segments[77916]?.b.x
export function mirnyParking(w){
  if(!mapped(w))return []
  const output=[]
  w.sites.mirnyParking={first:w.parking.length,count:0,areas:[]}
  for(const [house,index,k,ranges]of rows){
    const s=w.segments[index]
    for(const [distance,count,occupancy]of ranges){
      const offset=k*5.935,dx=s.dx*k,dz=s.dz*k
      const x=s.a.x+s.dx*distance-s.dz*offset,z=s.a.z+s.dz*distance+s.dx*offset
      output.push([-house,x,z,Math.atan2(dz,dx),count,true,'concrete',occupancy])
      w.sites.mirnyParking.count+=count
    }
  }
  return output
}
export function mirnyGround(w){
  const area=w.sites.mirnyParking
  if(!area)return
  function pad(index,vertices,kerbs,material='tar'){
    const {a,dx,dz}=w.segments[index],p=[]
    for(let i=0;i<vertices.length;i+=2){
      const u=vertices[i],v=vertices[i+1]
      p.push(a.x+dx*u-dz*v,a.z+dz*u+dx*v)
    }
    const s=courtApron(w,{p,kerbs,material,access:false})
    if(s)area.areas.push(s)
    return s
  }
  for(const [,index,k,ranges]of rows){
    for(const [u,n]of ranges){
      const a=u-n*1.42-.26,b=u+n*1.42+.26
      pad(index,[a-.84,k*2.15,b+.84,k*2.15,b,k*3.59,b,k*9.03,a,k*9.03,a,k*3.59],[1,2,3,4,5])
    }
  }
  // The tunnel model already includes paving by the gate. Keep the verge
  // clear below it and connect both side passages to the court itself.
  const walk=(points,material='stone')=>{
    const p=points.flatMap(({x,z})=>[x,z])
    const shape=courtApron(w,{p,material,access:false})
    if(shape)area.areas.push(shape)
  }
  for(const g of archways){
    const rect=(a,d,b,D)=>walk([g.point(a,d),g.point(b,d),g.point(b,D),g.point(a,D)])
    for(const k of [-1,1])rect(k*2.39,.14,k*18.074,5.356)
    if(!g.side)continue
    const u=g.side*4.095
    rect(u-1.024,-g.length-.024,u+1.024,-g.length-3.63)
    rect(u-1.024,5.356,u+1.024,g.side<0?15.96:7.43)
  }
  // The south footway at 4 and the shops at 6/1 share the alignment of
  // the block. The route at the west entrance stays entirely outside
  // the older concrete parking strip at the corner of Uraeva 6А.
  const c=Math.cos(.331),s=Math.sin(.331)
  const local=(u,d)=>({x:2560.9+c*u-s*d,z:-718.9+s*u+c*d})
  const strip=(a,d,b,D,material)=>walk([local(a,d),local(b,d),local(b,D),local(a,D)],material)
  strip(.19,136.96,182.27,139.76)
  strip(91.80,139.76,94.64,143.37)
  strip(182.55,104.36,185.55,136.96)
  strip(185.55,124.59,199.63,127.43)
  strip(-83.19,139.2,-77.66,163.08)
  strip(-77.66,139.2,-55.15,143.021)
  strip(-57.269,143.021,-53.6,162.78)
  strip(-94.41,140.39,-83.19,162.96,'tar')
  strip(-83.19,163.08,-74.45,175.42)
  strip(-80.1,175.42,-77.89,212.86)
  strip(-86.21,46.6,-84.33,103.42)
  strip(-64.87,78.85,-19.09,81.01)
  strip(-63.04,43.72,-60.879,78.85)
  strip(-63.22,18.79,-61.03,29.28)
  strip(-62.74,.82,-60.53,18.79)
  strip(-56.26,.85,-19.23,3.54)

}
