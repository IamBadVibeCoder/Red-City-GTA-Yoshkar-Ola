import {listedBranches} from './branches.js'

// OSM 178240684 is the eaves outline of the ceremonial entrance. The two
// piers and eight individual columns have ground plans of their own.
const angle=Math.atan2(-17.6,6.3)
export const gate={x:168.27,z:-212.65,angle,dx:Math.cos(angle),dz:Math.sin(angle),soffit:7.61}
export function threshold(u,d){
  const {x,z,dx,dz}=gate
  return {x:x+u*dx-d*dz,z:z+u*dz+d*dx}
}
export const colonnade=[
  [-5.7,-.713],[-5.68,.803],[5.64,-.79],[5.64,.803],
  [-1.46,-.777],[-1.46,.756],[1.54,-.7],[1.56,.783]
]
export const sideRails=[[-14.072,-8.843],[8.839,13.787]]
export function gateCourt(x,z,r){
  if(x<125-r||x>186+r||z< -247-r||z> -191+r)return false
  const u=(x-gate.x)*gate.dx+(z-gate.z)*gate.dz
  const d=(z-gate.z)*gate.dx-(x-gate.x)*gate.dz
  return Math.abs(u)<(d< -15.5?7.03:13.97)+r&&d>=-39-r&&d<5+r
}
export function railIndex(w){
  if(!w.buildings[10367]?.parkGate)return
  for(const [left,right] of sideRails){
    const a=threshold(left,.98),b=threshold(right,.98)
    const s={a,b,dx:gate.dx,dz:gate.dz,len:right-left}
    w.layers.fixed.insert({s,r:.074,top:1.829,park:true},a.x,a.z,b.x,b.z,5.1)
  }
}
export function parkGate(data,box){
  const b=data.buildings[10367]
  if(b?.p[0]!==166.9||b.parts?.length!==12||b.doors?.length)return
  b.parkGate=true
  b.h=11.86
  b.groundWings=b.parts.filter(k=>k.base===0).map(k=>({p:k.p,...box(k.p),h:gate.soffit}))
  b.spans=[
    {p:b.p,base:gate.soffit,h:10.76},
    {p:b.parts[2].p,base:10.76,h:b.h}
  ]
}
export function balloonShop(world,contains){
  const tenants=listedBranches(world,contains,[
    ['Весёлая затея','gift','zatey',[[5722,'Комсомольская улица, 124Б',1,2.95]]]
  ])
  for(const t of tenants){
    const b=world.buildings[t.building],d=b.doors.find(d=>d.tenants.includes(t))
    // OSM 13062833261 is the entrance to the retail pavilion. Only the
    // placement of the address inside its multi-tenant premises is inferred.
    d.osm=13062833261
    delete d.estimated
    b.balloonShop=true
    const {x,z,nx,nz}=d,at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    d.stairs={x,z,nx,nz,at,half:2.167,start:1.04,depth:1.793,count:2,height:.287,porch:true}
    world.sites.courtyardSteps.push(d.stairs)
  }
  return tenants
}
