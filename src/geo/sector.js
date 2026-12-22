import {eyeHeight} from '../life/perception.js'
import {throughCar,throughTrain} from '../ballistics.js'

// The map shows a horizontal cut at eye level. Use exact intersections
// against the nearby outlines rather than repeated walking collision
// queries. The police still check their own 3D sight line to the player.
const cache=new WeakMap()
const {min,max,abs,sin,cos}=Math
function neighbourhood(world,p,radius){
  const span=radius+23,segments=[]
  function append(x,z,u,v,top,bottom){
    if(min(x,u)>p.x+span||max(x,u)<p.x-span||min(z,v)>p.z+span||max(z,v)<p.z-span)return
    segments.push(x,z,u-x,v-z,top,bottom)
  }
  function ring(r,top,bottom){
    for(let i=0,k=r.length-2;i<r.length;k=i,i+=2)append(r[k],r[k+1],r[i],r[i+1],top,bottom)
  }
  if(world?.layers?.buildings)for(const b of world.near(p.x,p.z,span,'buildings')){
    if(b.wheel||b.openShelter&&!b.doors.length)continue
    const top=b.h+(b.roofHeight||0)
    if(b.upperVias){
      for(const wing of b.groundWings)ring(wing.p,wing.h,0)
      ring(b.p,top,b.groundWings[0].h)
    }else if(b.walkOver){
      for(const wing of b.groundWings)ring(wing.p,wing.h,0)
      ring(b.walkOver.p,b.walkOver.h,b.walkOver.base)
    }else if(b.groundWings&&!b.wash){
      for(const wing of b.groundWings)ring(wing.p,wing.h??top,0)
    }else if(b.groundWings){
      for(const wing of b.groundWings)ring(wing.p,b.wash.height,0)
      ring(b.p,top,b.wash.height)
    }else ring(b.p,top,0)
    if(b.holes)for(const r of b.holes)ring(r,top,0)
  }
  if(world?.layers?.fixed)for(const f of world.near(p.x,p.z,span,'fixed')){
    if(!f.s||f.thinRail||f.top==null)continue
    const {a,b}=f.s
    append(a.x,a.z,b.x,b.z,f.top,-3.2)
  }
  return {x:p.x,z:p.z,span,world,segments:new Float32Array(segments)}
}
export function sector(life,p,radius,half){
  const time=life.time||0,world=life.world,y=eyeHeight(p)
  let entry=cache.get(p)
  let area=entry?.area
  if(!area||area.world!==world||max(abs(area.x-p.x),abs(area.z-p.z))+radius>area.span){
    area=neighbourhood(world,p,radius)
    entry=undefined
  }
  if(entry&&entry.half===half&&abs(entry.radius-radius)<.15&&abs(entry.yaw-p.yaw)<.027&&
    abs(entry.y-y)<.12&&(p.x-entry.x)**2+(p.z-entry.z)**2<.35&&time-entry.time<.32&&entry.time<=time)
    return entry.edges
  const n=p.siren?24:16
  const origin={x:p.x,z:p.z,y}
  const edges=entry?.edges?.length===n+1?entry.edges:Array.from({length:n+1},()=>({}))
  const lines=area.segments
  const cars=[]
  for(const c of life.cars||[]){
    if(c===p||c===life.player?.car||c===life.player?.passenger||c===p.car)continue
    const dx=p.x-c.x,dz=p.z-c.z,range=radius+6.6
    if(abs(dx)>range||abs(dz)>range||dx*dx+dz*dz>range*range)continue
    cars.push(c)
  }
  const direction={x:0,y:0,z:0}
  for(let i=0;i<=n;i++){
    const a=p.yaw+half*(2*i/n-1),u=sin(a),v=-cos(a)
    direction.x=u;direction.z=v
    let d=throughTrain(life,origin,direction,radius)
    for(let k=0;k<lines.length;k+=6){
      if(y>lines[k+4]||y<lines[k+5])continue
      const dx=lines[k+2],dz=lines[k+3],denom=u*dz-v*dx
      if(abs(denom)<1e-8)continue
      const x=lines[k]-p.x,z=lines[k+1]-p.z
      const t=(x*dz-z*dx)/denom
      if(t<0||t>=d)continue
      const f=(x*v-z*u)/denom
      if(f>=0&&f<=1)d=t
    }
    for(const c of cars){
      const x=c.x-p.x,z=c.z-p.z
      if(abs(x*v-z*u)>6.6||x*u+z*v< -6.6||x*u+z*v>d+6.6)continue
      d=throughCar(origin,direction,c,d)
    }
    edges[i].x=p.x+d*u
    edges[i].z=p.z+d*v
  }
  cache.set(p,{area,time,x:p.x,z:p.z,y,yaw:p.yaw,radius,half,edges})
  return edges
}
