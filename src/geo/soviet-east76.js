import {courtApron} from './court-aprons.js'
import {placeNumberedPorch} from './medvedevo-homes41.js'
import {edge} from './blocks.js'
import {installWings} from './wings46.js'
import {pitchedRidge} from './soviet-yard75.js'

const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
const apron=(w,s,a,b,l,r,access=true)=>courtApron(w,{
  p:[...point(s,a,l),...point(s,b,l),...point(s,b,r),...point(s,a,r)],access
})

// The only marked bays run along the outside edge of the access road.
// The entrance from Pushkina and the turning loop remain free of cars.
const bays=[
  [65343,19.1,-7.2,7],
  [65344,9.71,-7.2,5],
  [65345,11.31,-7.2,5]
]

export function sovietBays76(w){
  if(!w.sites.sovietYard75||w.sites.sovietEast76||w.buildings[29685]?.p[0]!==-5306.7||w.segments[65343]?.a.x!==-5255.9)return []
  const site=w.sites.sovietEast76={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const [id,t,d,n]of bays){
    const s=w.segments[id],yaw=Math.atan2(-s.dz,-s.dx)
    s.pavedPocket=true
    const a=id===65343?8.21:-.264,b=id===65345?20.331:s.len+.171
    site.pads.push(apron(w,s,a,b,-1.34,d-2.95))
    out.push([-29685,...point(s,t,d),yaw,n,true,'concrete',.63])
    site.groups.push({id,t,d,n})
    site.count+=n
  }
  return out
}

function paving(w,site,b){
  // The paths run to the courtyard edge on the inside of the three wings.
  for(const [i,a,z,d]of [[3,-.48,33.13,2.77],[4,-1.341,39.14,3.54],[5,-1.76,30.77,2.77]]){
    const e=edge(b.p,i)
    const p=(u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz]
    site.pads.push(courtApron(w,{p:[...p(a,.049),...p(z,.049),...p(z,d),...p(a,d)],access:false}))
  }
  // The footway is separated from the shop windows by short grass
  // strips. Preserve the breaks in the lawn in front of both entrances.
  const west=edge(b.p,9)
  const pt=(u,d)=>[west.x+u*west.nz+d*west.nx,west.z-u*west.nx+d*west.nz]
  const strip=(a,z,l,r)=>site.pads.push(courtApron(w,{
    p:[...pt(a,l),...pt(z,l),...pt(z,r),...pt(a,r)],material:'stone',access:false
  }))
  strip(-.11,43.455,.047,4.282)
  strip(-8.04,51.25,5.992,8.429)
  for(const [a,z] of [[-.08,3.54],[13.771,24.374],[33.74,39.329]])strip(a,z,4.266,6.001)
  for(const i of [8,0]){
    const e=edge(b.p,i)
    const p=(u,d)=>[e.x+u*e.nz+d*e.nx,e.z-u*e.nx+d*e.nz]
    const q=i===8?[...p(0,.044),...p(e.length,.044),...pt(.11,4.274),...p(e.length,4.35),...p(.029,4.35)]:
      [...p(0,.044),...p(e.length,.044),...p(e.length,4.35),...p(0,4.35),...pt(43.314,4.274)]
    site.pads.push(courtApron(w,{p:q,material:'stone',access:false}))
  }
}

function sections(b,box){
  // Both corners of the higher wing lie on the long outside wall.
  // Project them from inside, keeping every point of the parent outline.
  const west=edge(b.p,9)
  const p=i=>b.p.slice(2*i,2*i+2)
  function project(i){
    const [x,z]=p(i)
    const q=west.point((x-west.x)*west.nz-(z-west.z)*west.nx)
    return [q.x,q.z]
  }
  const north=project(5),south=project(4)
  const parts=[
    {h:21.7,p:[...p(4),...p(5),...north,...south]},
    {h:15.5,p:[...north,...p(5),...p(6),...p(7),...p(8),...p(9)]},
    {h:15.5,p:[...south,...p(0),...p(1),...p(2),...p(3),...p(4)]}
  ]
  const shell={...b,parts,sovietEast76:true}
  if(!installWings(shell,box,[29685,22.2,-5306.7,-187.5,[
    [21.7,[],[4,-2,9,-3]],[15.5,[],[-1,5,6,7,8,9]],[15.5,[],[9,0,1,2,3,-1]]
  ]]))return
  const [high,n,s]=shell.volumes
  pitchedRidge(high,2,2.69)
  pitchedRidge(n,3,2.28)
  pitchedRidge(s,2,2.28)
  Object.assign(b,{volumes:shell.volumes,wingHeights:shell.wingHeights,sovietEast76:true,ridgeLimit:b.h+2.69})
}

const entrances=[
  [3,11.129,1,null],
  [3,27.522,2,null],
  [4,9.064,3,6962],
  [4,28.426,4,6963],
  [5,3.407,5,null],
  [5,19.364,6,null]
]

export function sovietEast76(w,box){
  const site=w.sites.sovietEast76,b=w.buildings[29685]
  if(!site||b?.addr!=='Советская улица, 28А'||b.levels!==7||b.volumes||b.parts?.length)return
  if(![6962,6963].every(i=>w.doors[i]?.b===b&&w.doors[i]?.porch?.estimated))return
  site.firstDoor=w.doors.length
  for(const [i,u,n,key] of entrances)placeNumberedPorch(w,b,i,u,n,key,3,'sovietEast76')
  Object.assign(b,{year:2020,structure:'brick',suburbHome:'sovietEast76'})
  sections(b,box)
  paving(w,site,b)
  pushkinFronts(w,site)
}

// Both short front volumes are attached to a five-storey residential
// block. The old geometry inferred nine floors from the land use.
function pushkinFronts(w,site){
  for(const [id,parent,side,height] of [[21052,13155,2,4.264],[21051,13156,0,4.117]]){
    const b=w.buildings[id],house=w.buildings[parent]
    if(b?.levels!==9||b.addr||b.p.length!==8||b.doors.length||house?.levels!==5)continue
    const rear=edge(b.p,2),wall=edge(house.p,side)
    const p=wall.point(wall.length*.5)
    if(Math.abs((p.x-rear.x)*rear.nx+(p.z-rear.z)*rear.nz)>.14)continue
    house.pushkinEnd76=side
    Object.assign(b,{h:height,levels:1,roofShape:'flat',pushkinFront76:parent})
    const e=edge(b.p,0)
    const at=(u,d)=>[e.x+u*e.nz+d*e.nx,e.z-u*e.nx+d*e.nz]
    site.pads.push(courtApron(w,{p:[...at(-.63,.036),...at(e.length+.62,.036),
      ...at(e.length+.62,4.534),...at(-.63,4.534)],access:false}))
    if(id===21052){
      const path=(a,c,l,r)=>site.pads.push(courtApron(w,{
        p:[...at(a,l),...at(c,l),...at(c,r),...at(a,r)],access:false
      }))
      path(9.46,13.245,4.516,11.418)
      path(16.644,19.667,4.516,11.418)
      path(12.453,17.146,4.491,5.882)
      path(12.453,17.146,9.546,11.422)
    }else{
      site.pads.push(courtApron(w,{p:[...at(5.122,4.481),...at(8.296,4.481),
        ...at(4.418,12.682),...at(1.11,12.682)],access:false}))
    }
  }
}
