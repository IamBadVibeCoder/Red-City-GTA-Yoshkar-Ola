import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import {listedBranches,movePoint} from './branches.js'
import {installWings} from './wings46.js'

const street='Красноармейская улица, '
export const academyHomes=[
  [29941,street+'50',5,2,[[6,12.06,7173],[6,26.01,null],[6,42.4,7174],[6,58.79,7175]]],
  [29947,street+'52',8,2,[[1,5.72,7181],[1,37.2,7182],[1,69.14,7183]]],
  [5833,street+'61',5,2,[[1,11.78,null]]]
]

// The uncut OSM upper storeys bridge a service road. Split the ground
// floor at the two side walls of the passage and keep its clearance.
function shopWing(b,box){
  const [high,low]=b.parts
  const p=[...b.p.slice(0,4),...high.p.slice(6,10),...b.p.slice(8)]
  const split={...b,spans:[],parts:[{...high,p},low]}
  if(!installWings(split,box,[b.id,16.1,-134.6,-940.1,[
    [15.5,[],[0,-2,-2,-2,4,5,6,7,8,9]],
    [3.1,[],[3,-1,-1,-1,1,2]]
  ]]))return
  Object.assign(b,{volumes:split.volumes,wingHeights:split.wingHeights})
  for(const part of b.volumes)part.academy59='trade'
}

export function academy59(w,box,contains){
  if(!w.sites.market59||w.sites.academy59)return
  const [a,b,c]=academyHomes.map(([id])=>w.buildings[id]),side=w.buildings[29942]
  if(a?.spans?.length!==1||a.parts?.length!==2||a.volumes||side?.p[0]!==-62.7||
     b?.p[0]!==-170.1||c?.p[0]!==-262.8)return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:academyHomes},'academy59')
  if(first===w.doors.length)return
  const site=w.sites.academy59={first,count:w.doors.length-first}
  Object.assign(b,{structure:'brick',year:2024,academy59:'academy',roofShape:'flat'})
  Object.assign(c,{structure:'brick',year:1977,academy59:'south'})
  Object.assign(side,{structure:'brick',year:1979,roofShape:'flat',academy59:'pier'})
  Object.assign(a,{structure:'brick',year:1979,roofShape:'flat'})
  shopWing(a,box)
  // Seen from the carriageway, the bakery is left of the dairy.
  // Leave their original room keys and cash registers in old saves.
  const frontage=edge(c.p,3)
  for(const [id,name,u]of [[907,'Хлебница',7.035],[7494,'Сернурский сырзавод',21.19]]){
    const d=w.doors[id],t=d?.tenants[0]
    if(d?.b!==c||t?.name!==name)continue
    movePoint(w.layers.doors,d,{...frontage.point(u,0),nx:frontage.nx,nz:frontage.nz,academyShop:u})
    movePoint(w.layers.pois,t,{...frontage.point(u,-2.83),estimated:true,savedTill:[t.x,t.z,t.name].join('|')})
  }
  // The tiled strip at no. 61 leads to the bus stop, while at
  // no. 50 the paths are separated by a line of trees and shrubs.
  for(const [e,left,right,end]of [[frontage,-.25,28.76,7.994],[edge(a.p,2),-1.6,58.4,2.749]]){
    const p=[]
    for(const [u,v]of [[left,0],[right,0],[right,end],[left,end]]){
      const q=e.point(u,v)
      p.push(q.x,q.z)
    }
    courtApron(w,{material:'stone',access:false,p})
  }
  // The door is set inside the ground-floor arcade. The pavement at
  // segment 20963 crosses the facade less than four metres from the
  // kerb. Recessing the landing keeps the ramp clear of that footway.
  const e=edge(b.p,3),v=(u,h=0)=>{const a=e.point(u,h);return [a.x,a.z]}
  const p=[...v(30.92),...v(30.92,-3.27),...v(38.16,-3.27),...v(38.16)]
  const arch={p,...box(p),base:3.707,h:b.h,arcade59:true}
  b.p=[...b.p,...p]
  b.spans=[arch]
  b.arcadeEdge=e
  site.recess=courtApron(w,{material:'stone',access:false,p})
  site.pavement=courtApron(w,{material:'stone',access:false,p:[...v(-.35,0),...v(e.length+.22,0),...v(e.length+.22,6.12),...v(-.35,6.95)]})
  w.layers.ceilings.insert(arch,arch.left,arch.top,arch.right,arch.bottom,5)
  const [t]=listedBranches(w,contains,[['Пятёрочка','supermarket','academy59',[
    [b.id,b.addr,5,3.62]
  ]]])
  if(t){
    t.branchHours='08:00-22:00'
    const d=b.doors.find(d=>d.tenants.includes(t))
    d.academyStore=true
    site.store=d
  }
  const clinic=w.buildings[826]
  if(clinic?.addr===street+'37'&&clinic.name?.startsWith('Стационар')){
    clinic.academy59='clinic'
    clinic.type='hospital'
  }
}

export function academySteps(w,steps){
  for(const d of w.buildings[5833]?.doors||[])if(d.academyShop)
    steps(d,1.103,2.38,1.592,.624,4,d,false)
  const d=w.sites.academy59?.store
  if(!d)return
  const at=steps(d,1.205,2.117,1.327,.412,3,d,false)
  const origin=at(-2.282,0)
  const ramp={...origin,nx:d.nx,nz:d.nz}
  steps(ramp,1.205,5.451,.955,.412,0,ramp,false)
  d.academyRamp=ramp.stairs
  // The left column lines up with the side wall, clear of the ramp.
  d.academyProps=[[-3.482,3.012,.151,3.67],[2.488,3.012,.2,3.67],
    [-3.996,4.522,.389,1.51],[2.104,4.522,.389,1.51]]
  for(const [u,v,r,top] of d.academyProps){
    const {x,z}=at(u,v)
    w.layers.fixed.insert({x,z,r,top},x,z,x,z,5.08)
  }
  for(const u of [-3.237,-1.327]){
    const a=at(u,1.22),b=at(u,5.451),s={a,b,dx:d.nx,dz:d.nz,len:4.231}
    w.layers.fixed.insert({s,r:.044,thinRail:ramp.stairs},a.x,a.z,b.x,b.z,5.08)
  }
}
