import {art} from './venues.js'

export const galleryMonuments={
  governor:{x:-226.7,z:252.8,angle:art.angle+Math.PI*.5},
  leonid:{x:-137.5,z:291.8,angle:art.angle+.534},
  cannon:{x:-215.8,z:253.4,angle:art.angle+Math.PI*.5}
}
export const artPots=[[-66.077,20.208],[-59.916,20.204],[-87.413,1.317],[-95.129,1.322]]
export const gallerySides=[
  {id:8027,x:55.587,z:.661,k:1,length:38.169,count:8,h:15.118},
  {id:5353,x:-112.055,z:35.646,k:-1,length:44.679,count:10,h:17.935}
]
export function squareArcade(s,i){
  return art.at(s.x-s.k*1.651,s.z+s.k*s.length*i/s.count)
}
export function localFrame(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  const at=(u,d)=>({x:x+c*u-s*d,z:z+s*u+c*d})
  return {x,z,angle,c,s,at}
}
export function awning(world,frame,left,right,back,front,base,h){
  const points=[frame.at(left,back),frame.at(left,front),frame.at(right,front),frame.at(right,back)]
  const p=points.flatMap(p=>[p.x,p.z])
  const X=points.map(p=>p.x),Z=points.map(p=>p.z)
  const span={p,base,h,left:Math.min(...X),right:Math.max(...X),top:Math.min(...Z),bottom:Math.max(...Z)}
  world.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
}
export const entranceFrame=d=>localFrame(d.x,d.z,Math.atan2(-d.nx,d.nz))
export function clearanceTools(world){
  const post=({x,z},r,top=4)=>world.layers.fixed.insert({x,z,r,top},x,z,x,z,5+r)
  function reserve(a,b,width){
    const len=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
    const s={a,b,len,dx,dz,depth:width}
    world.layers.frontage.insert(s,a.x,a.z,b.x,b.z,width*.5+3)
  }
  function barrier(a,b,r,top=1.2){
    const len=Math.hypot(b.x-a.x,b.z-a.z),dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
    const s={a,b,dx,dz,len}
    world.layers.fixed.insert({s,r,top},a.x,a.z,b.x,b.z,r+5)
  }
  function steps(d,half,height,count,start,depth,openRight=false){
    const {x,z,nx,nz}=d,at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
    const s=d.stairs={x,z,nx,nz,half,height,count,depth,start,at,porch:d}
    world.sites.courtyardSteps.push(s)
    for(const k of [-1,1]){
      const gap=k>0&&openRight?start:0
      const a=at(k*half,gap),b=at(k*half,depth)
      world.layers.fixed.insert({s:{a,b,dx:nx,dz:nz,len:depth-gap},r:.035,thinRail:s},a.x,a.z,b.x,b.z,5.08)
    }
  }
  function move(d,f){
    const bin=world.layers.doors.at(d.x,d.z),i=bin.indexOf(d)
    if(i!==-1)bin.splice(i,1)
    Object.assign(d,{x:f.x,z:f.z,nx:-f.s,nz:f.c,estimated:true})
    world.layers.doors.insert(d,d.x,d.z)
  }
  return {post,reserve,barrier,steps,move}
}
function department(world,b,x,z,angle,name,source,node){
  const nx=-Math.sin(angle),nz=Math.cos(angle)
  const tenant={name,type:'government',addr:b.addr,building:b.id,estimated:true,source,
    x:x-nx*2.7,z:z-nz*2.7}
  const d={id:world.doors.length,x,z,nx,nz,b,tenants:[tenant],osm:node}
  b.doors.push(d)
  world.doors.push(d)
  world.layers.doors.insert(d,x,z)
  world.pois.push(tenant)
  world.layers.pois.insert(tenant,tenant.x,tenant.z)
  world.offices.push(tenant)
  if(world.coverage){
    world.coverage.listed++
    world.coverage.named++
    world.coverage.entrances++
  }
  return d
}
export function civicSquare(world){
  world.offices=[]
  if(world.sites.venues?.gallery?.venue!=='gallery')return
  const complex=world.buildings[5352],forest=world.buildings[5353],museum=world.buildings[8027]
  const office=world.doors[998],b=office?.b
  if(complex?.addr!=='Ленинский проспект, 24А'||forest?.addr!=='Ленинский проспект, 24Б'||
    museum?.doors[0]?.id!==1131||b?.id!==6270||office?.tenants[0]?.type!=='townhall'||
    complex.doors.length||forest.doors.length)return
  const {post,reserve,barrier,steps,move}=clearanceTools(world)
  const mfc=department(world,complex,-242.9,223.8,art.angle,'МФЦ Мои документы','mfc24',9760989224)
  const mn=department(world,forest,-288,251.9,art.angle,'Минприроды Республики Марий Эл','forest24',14459222311)
  const hall=art.at(8.471,94.358)
  move(office,localFrame(hall.x,hall.z,art.angle+Math.PI))
  steps(mfc,8.171,.931,6,1.982,4.234)
  steps(office,6.237,.74,5,3.994,6.11)
  awning(world,entranceFrame(office),-6.754,6.754,0,5.178,4.376,5.433)
  for(const u of [-5.536,5.536])post(office.stairs.at(u,3.774),.408,4.76)
  for(const s of gallerySides){
    const origin=art.at(s.x,s.z)
    awning(world,localFrame(origin.x,origin.z,art.angle+s.k*Math.PI/2),0,s.length,0,1.802,
      s.k>0?4.796:4.422,s.h)
    for(let i=0;i<=s.count;i++)post(squareArcade(s,i),.344,4.983)
    world.buildings[s.id].h=s.h
    world.buildings[s.id].arcade=s
  }
  reserve(art.at(-24.931,89.534),art.at(41.717,89.534),11.59)
  reserve(art.at(8.471,82.811),art.at(8.471,87.005),13.3)
  reserve(art.at(-130.128,38.841),art.at(-111.824,38.841),8.053)
  b.h=18.713
  b.squareOffice=true
  complex.publicHall=true
  complex.h=18.431
  for(const [name,obj] of Object.entries(galleryMonuments)){
    const {x,z,angle}=obj
    if(name==='leonid')post(obj,.955,4.775)
    else{
      const f=localFrame(x,z,angle)
      if(name==='governor')barrier(f.at(-1.763,0),f.at(1.863,0),1.558,3.68)
      if(name==='cannon')barrier(f.at(-1.389,0),f.at(1.401,0),.847,1.327)
    }
  }
  for(const [x,z] of artPots)post(art.at(x,z),.329,.668)
  world.sites.publicSquare={mfc,mn,office}
}
