import {localFrame,awning,clearanceTools} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {installWings} from './wings46.js'

const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]

// The two diagonal paths meet at the playground. Keep the four corners
// free for entering cars and for people walking towards the bus stop.
const rows=[
  [28832,6797,16.91,5.935,6],
  [18309,6802,28.36,-5.935,7],
  [18309,6802,46.17,-5.935,4],
  [338,86217,22.17,-5.935,11],
  [28832,6795,19.44,-5.935,3]
]

export function sovietYardBays75(w){
  if(!w.sites.forestTale74||w.sites.sovietYard75||w.buildings[28832]?.p[0]!==-5392||w.segments[6797]?.a.x!==-5406.2)return []
  const site=w.sites.sovietYard75={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  const pad=(...q)=>site.pads.push(courtApron(w,{p:q.flat()}))
  const lane=w.segments[6802],bearing=Math.atan2(lane.dx,-lane.dz)
  for(const t of [21.431,31.184]){
    const [x,z]=point(lane,t,4.114),space={x,z,yaw:bearing,parallel:true,occupancy:.51}
    pad(point(lane,t-4.1,1.36),point(lane,t+4.1,1.36),point(lane,t+3.46,5.75),point(lane,t-3.46,5.75))
    w.parking.push(space)
    w.layers.parking.insert(space,x,z)
    site.groups.push({house:18309,id:6802,t,d:4.114,n:1,parallel:true})
    site.count++
  }
  for(const [house,id,t,d,n] of rows){
    const s=w.segments[id],side=Math.sign(d),yaw=Math.atan2(side*s.dz,side*s.dx)
    s.pavedPocket=true
    const a=t-1.42*n-.176,b=t+1.42*n+.176,far=d+side*2.99
    pad(point(s,a-.33,side*1.43),point(s,b+.33,side*1.43),point(s,b,far),point(s,a,far))
    out.push([-house,...point(s,t,d),yaw,n,true,'concrete',.63])
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  // The head of the lane below the south end wall is paved. It has
  // no through connection to the northbound carriageway of Sovietskaya.
  const approach=w.segments[6793]
  pad(point(approach,5.48,1.52),point(approach,5.48,19.51),point(approach,6.566,21.13),
    point(approach,14.357,21.13),point(approach,15.292,19.392),point(approach,15.292,1.52))
  return out
}

function paving(w,site){
  // Separate aprons for each façade keep grass between the walks
  // and the driving lanes. Width follows the four fronts in the aerial.
  for(const [house,index,from,to,lo,hi] of [
    [28832,1,-1.32,58.625,.052,.864],
    [28832,1,-1.432,57.251,2.185,3.985],
    [28832,8,-.52,16.76,.051,.886],
    [28832,8,-.91,17.355,2.184,4.244],
    [18309,1,-.616,46.262,.044,.849],
    [18309,1,-.615,46.262,2.06,3.339],
    [338,2,-1.001,64.68,.041,.989],
    [338,2,-2.588,65.02,1.718,3.443]
  ]){
    const e=edge(w.buildings[house].p,index)
    const p=(u,d)=>[e.x+u*e.nz+d*e.nx,e.z-u*e.nx+d*e.nz]
    const path=[...p(from,lo),...p(to,lo),...p(to,hi),...p(from,hi)]
    site.pads.push(courtApron(w,{p:path,material:'tar',access:false}))
  }
}

export function sovietYard75(w,box){
  const site=w.sites.sovietYard75
  if(!site)return
  const b=w.buildings[28832]
  if(b?.addr!=='Советская улица, 47')return
  if(b.doors.length!==2||w.doors[6878]?.b!==b||w.doors[6879]?.b!==b)return
  // Four west-facing staircases. The first is on the setback of the
  // taller wing. The external pin is near its return, so keep the full
  // landing against the long wall, clear of the re-entrant corner.
  site.firstDoor=w.doors.length
  for(const [i,u,n,key] of [[8,13.43,1,null],[1,18.116,2,6878],[1,32.542,3,null],[1,47.516,4,6879]])
    placeNumberedPorch(w,b,i,u,n,key,3,'sovietYard75')
  b.suburbHome='sovietYard75'
  paving(w,site)
  stopCanopy(w,site)
  w.buildings[18309].polevayaSeven75=true
  const shell={...b,h:22.2,levels:7,sovietYard75:true}
  if(installWings(shell,box,[28832,22.2,-5392,-494.2,[
    [15.5,[3,1],[2,3,-2,1]],
    [21.7,[2,1,5,5],[0,1,-1,4,5,5,6,7,8]]
  ]])){
    pitchedRidge(shell.volumes[0],1)
    pitchedRidge(shell.volumes[1],8)
    b.ridgeLimit=shell.h+2.613
    Object.assign(b,{h:shell.h,levels:shell.levels,volumes:shell.volumes,wingHeights:shell.wingHeights,sovietYard75:true})
  }
}

// Use the same axis and overhang as roofFrame. Keep the low roof out
// of the collision silhouette above the upper edge of its own gable.
export function pitchedRidge(v,i,height=2.613){
  const e=edge(v.p,i)
  const c=Math.cos(e.angle),s=Math.sin(e.angle)
  let a=Infinity,b=-Infinity
  for(let j=0;j<v.p.length;j+=2){
    const t=c*v.p[j+1]-s*v.p[j]
    a=Math.min(a,t)
    b=Math.max(b,t)
  }
  v.ridgeEdge=i
  v.roofShape='gabled'
  v.roofHeight=height
  v.pitchedWing={c,s,mid:(a+b)*.5,half:(b-a)*.5+(v.p.length===8?.245:0)}
}

// The sign belongs to several route names. Retain the exact marker,
// timetable and road, adding only the covered seat behind the kerb.
function stopCanopy(w,site){
  const q=w.stops[281]
  if(q?.x!==-5368.4||q.z!==-512.8)return
  const f=site.shelter=localFrame(-5370.66,-509.971,-1.63902)
  const {at}=f,{barrier,reserve}=clearanceTools(w)
  const pad=[at(-6.081,-3.81),at(6.682,-5.015),at(6.682,6.499),at(-6.081,6.499)]
  site.pads.push(courtApron(w,{p:pad.flatMap(p=>[p.x,p.z]),material:'stone',access:false}))
  barrier(at(-1.765,-.36),at(1.765,-.36),.065,1.076)
  for(const u of [-1.765,1.765])barrier(at(u,-.372),at(u,-.313),.061,2.453)
  barrier(at(-1.153,-.083),at(1.153,-.083),.249,.476)
  awning(w,f,-1.921,1.921,-.623,.897,2.327,2.651)
  reserve(at(-1.885,0),at(1.885,0),1.832)
}
