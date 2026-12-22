import {playJump} from './footfall.js'
import {climbGeometry,roofAt} from './geo/climb-geometry.js'
import {carTop,climbableCar,nearbyCarTops} from './vehicles/car-top.js'
import {touchesCar} from './vehicles/handling.js'
import {touchesTrain} from './life/trains.js'
import {walkableBank} from './swimming.js'

const {sin,cos,hypot,min,max,abs}=Math
const mix=(a,b,t)=>a+(b-a)*t
const clamp=v=>max(0,min(1,v))
const snapshot=p=>({x:p.x,z:p.z,ground:p.ground||0,yaw:p.yaw})
const surfaceY=(s,x,z)=>s.height?s.height(x,z):s.top
const reach=2.56
const stepHeight=.24
const dot=(a,b)=>a.x*b.x+a.z*b.z

// Horizontal distance from the lip, and sole height in world space.
// Time marks are shared with the hand plants and the bent-knee landing.
function path(c){
  const {from,to,edgeX,edgeZ,ledge:h}=c
  const d=hypot(from.x-edgeX,from.z-edgeZ),e=hypot(to.x-edgeX,to.z-edgeZ)
  const start=from.ground,end=to.ground
  const rise=max(0,h-start)
  return c.kind==='vault'?[
    [0,-d,start],[.22,-min(.42,d*.89),max(start+.18*rise,h-.65)],
    [.5,0,h+.065],[.76,min(.42,e*.81),max(end,h-.55)],
    [.9,e,end],[1,e,end]
  ]:[
    [0,-d,start],[.28,-min(.4,d*.93),max(start+.17*rise,h-1.38)],
    [.51,-min(.24,d*.68),max(start+.42*rise,h-.79)],
    [.72,min(.12,e*.46),h+.025],[1,e,end]
  ]
}

// Monotone cubic interpolation through the contacts. Adjacent spans share
// velocities and the apex has a zero vertical tangent, even at a low rail.
function tangent(keys,i,k){
  if(i===0||i===keys.length-1)return 0
  const a=keys[i-1],b=keys[i],c=keys[i+1]
  const u=(b[k]-a[k])/(b[0]-a[0]),v=(c[k]-b[k])/(c[0]-b[0])
  return u*v>0?2*u*v/(u+v):0
}
function coordinate(keys,i,k,t){
  const a=keys[i],b=keys[i+1],span=b[0]-a[0]
  return mix(a[k],b[k],t*t*(3-2*t))+span*t*(1-t)*((1-t)*tangent(keys,i,k)-t*tangent(keys,i+1,k))
}
export function poseClimb(p,c){
  const keys=c.path??=path(c),u=clamp(c.phase)
  let i=0
  while(i<keys.length-2&&keys[i+1][0]<u)i++
  const t=(u-keys[i][0])/(keys[i+1][0]-keys[i][0])
  const distance=coordinate(keys,i,1,t)
  p.x=c.edgeX+distance*sin(c.yaw)
  p.z=c.edgeZ-distance*cos(c.yaw)
  p.ground=coordinate(keys,i,2,t)
  p.y=p.vy=p.speed=0
  p.yaw=c.yaw
}

function steady(g,s){
  if(!s)return true
  const car=s.car
  if(!car)return !s.fixture||s.fixture.hp>0
  return g.life.cars.includes(car)&&climbableCar(car)&&
    (car.x-s.x0)**2+(car.z-s.z0)**2<.09**2&&abs(car.yaw-s.yaw)<.04
}

function clearBelow(g,x,z,ground,bank=false){
  if(ground<-.04&&(!bank||ground< -2.36||!walkableBank(g.world,x,z)))return false
  if(g.world.blocked(x,z,.33,ground)||g.fixtures.at(x,z,.284)||touchesTrain(g.life,x,z,.32,ground))return false
  return !g.life.cars.some(c=>abs((c.ground||0)-ground)<2.65&&touchesCar(c,x,z,.292))
}
function space(g,x,z,y,pad=.21){
  if(!g.world.solid)return true
  for(const [a,b] of [[0,0],[pad,0],[-pad,0],[0,pad],[0,-pad]]){
    if(g.world.solid(x+a,y+.13,z+b)||g.world.solid(x+a,y+1.24,z+b)||g.world.solid(x+a,y+1.83,z+b))return false
  }
  return !touchesTrain(g.life,x,z,.3,y)
}

function pathFree(g,c){
  const u=sin(c.yaw),v=-cos(c.yaw)
  const length=hypot(c.from.x-c.to.x,c.from.z-c.to.z)
  const count=Math.ceil(length/.091)
  for(let i=1;i<=count;i++){
    const d=i*length/count,x=c.from.x+d*u,z=c.from.z+d*v
    // Do not vault a foreground object to reach a second, taller one.
    if(c.from.ground<2.7){
      const o=g.fixtures.at(x,z,.154)
      if(o&&o!==c.target.fixture)return false
    }
    for(const car of g.life.cars){
      if(car!==c.target.car&&car!==c.origin?.car&&abs((car.ground||0)-c.from.ground)<2.48&&
        touchesCar(car,x,z,.18))return false
    }
  }
  const sample={}
  for(let i=1;i<=14;i++){
    c.phase=i/14
    poseClimb(sample,c)
    const {x,z,ground:y}=sample
    // Test the torso and the shoulders throughout the actual arc. The
    // feet tuck towards the body while a hand supports it above the lip.
    for(const side of [0,.187,-.187]){
      const a=x-side*v,b=z+side*u
      if(g.world.solid?.(a,y+.48,b)||g.world.solid?.(a,y+1.32,b)||g.world.solid?.(a,y+1.85,b))return false
    }
    if(touchesTrain(g.life,x,z,.31,y))return false
  }
  c.phase=0
  return true
}

function route(g,s,e,midair){
  const p=g.player,vault=s.kind==='fence'
  const u=(e.x-p.x)/e.d,v=(e.z-p.z)/e.d
  const yaw=Math.atan2(u,-v)
  let to,ledge
  if(vault){
    // At a quay rail the two feet can be on different grades. The rim
    // stays level, while a player returning uphill stands below it.
    const tolerance=s.embankment?.59:.38
    if(abs(p.ground-s.base)>(s.embankment?tolerance:.34)||s.top-p.ground>1.66)return
    for(let d=.65;d<=1.49;d+=.105){
      const x=e.x+u*d,z=e.z+v*d
      if(s.contains(x,z,.414))continue
      const ground=g.world.floor(x,z,p.ground)||0
      if(abs(ground-p.ground)>tolerance||!clearBelow(g,x,z,ground,s.embankment))return
      to={x,z,ground,yaw};break
    }
    if(!to)return
    ledge=s.top
    // Centre the supporting hand over a broad bench or a rail.
    const inset=min(.39,(hypot(to.x-e.x,to.z-e.z)-.49)*.5)
    e={x:e.x+u*inset,z:e.z+v*inset,d:e.d+inset}
  }else{
    for(const d of [.59,.45,.32,.72]){
      const x=e.x+u*d,z=e.z+v*d
      if(!s.contains(x,z,-.19))continue
      const ground=surfaceY(s,x,z)
      if(ground-p.ground>reach||ground<=p.ground+stepHeight||!space(g,x,z,ground))continue
      to={x,z,ground,yaw};break
    }
    if(!to)return
    ledge=to.ground
  }
  if(midair&&p.y+p.ground>ledge+.18)return
  const from=snapshot(p)
  from.ground+=p.y
  const rise=max(0,ledge-from.ground)
  const duration=(vault?.64+.22*rise:.79+.278*rise)+min(.21,e.d*.111)
  const c={kind:vault?'vault':'climb',target:s,origin:p.support,from,to,phase:0,ledge,
    edgeX:e.x,edgeZ:e.z,yaw,duration,initial:snapshot(p)}
  return pathFree(g,c)?c:null
}

function findClimb(g,yaw,speed,midair=false){
  const p=g.player
  if(g.room||p.swimming||p.pullUp||p.terrace||p.ragdoll||p.dodge||p.swing||p.descent||
    g.aiming||g.photo||g.raid||g.life.yielding||p.ground< -2.36||p.ground>5.3||
    !g.world.layers?.buildings)return false
  const reachXZ=midair?.71:max(p.support?1.66:1.14,min(2.06,1.12+.176*speed))
  const facing={x:sin(yaw),z:-cos(yaw)},options=[]
  const surfaces=climbGeometry(g,p.x,p.z,reachXZ)
  surfaces.push(...nearbyCarTops(g,p.x,p.z,reachXZ))
  for(const s of surfaces){
    if(p.ground<-.04&&(!s.embankment||!walkableBank(g.world,p.x,p.z)))continue
    if(s===p.support||s.car&&s.car===p.support?.car||s.contains(p.x,p.z))continue
    const e=s.edge(p.x,p.z)
    if(e.d<.08||e.d>reachXZ)continue
    const agreement=dot(facing,{x:(e.x-p.x)/e.d,z:(e.z-p.z)/e.d})
    if(agreement<.59)continue
    options.push({s,e,score:e.d+.77*(1-agreement)})
  }
  options.sort((a,b)=>a.score-b.score)
  for(const {s,e} of options){
    const c=route(g,s,e,midair)
    if(c)return c
  }
  return null
}

// A hint is never permission to use a stale route. Recheck the obstacle,
// the parked vehicle and the landing when the jump is actually requested.
export function climbHint(g){
  const p=g.player
  if(p.car||p.scooter||p.passenger||p.boat||p.rail||p.ride||p.wheelPass||
    g.dialogue||g.combat||p.blocking||g.enemies?.length||g.aiming||p.y||p.climb||
    g.room||p.swimming||p.pullUp||p.terrace||p.ragdoll||p.descent)return ''
  if(g.t>=p.nextClimbHint||p.nextClimbHint==null||g.t+.25<p.nextClimbHint){
    const c=findClimb(g,p.speed>.1?p.yaw:g.cameraYaw,p.speed||0)
    p.climbHint=c?.kind==='vault'?'vault':c?.target?.kind||''
    p.nextClimbHint=g.t+.157
  }
  return p.climbHint
}

export function beginClimb(g,yaw,speed,midair=false){
  const p=g.player,c=findClimb(g,yaw,speed,midair)
  if(!c)return false
  if(!midair)playJump(g,p.vy)
  if(!p.support)p.safeBelow=c.initial
  p.climb=c
  g.cover=g.aiming=g.lockAim=false
  p.crouch=0;p.blocking=false
  poseClimb(p,c)
  return true
}

export function resetParkour(p){
  p.climb=p.support=p.descent=p.safeBelow=null
}

function retreat(g){
  const p=g.player
  let q=p.safeBelow||p
  if(!clearBelow(g,q.x,q.z,q.ground,p.climb?.target.embankment)){
    for(let ring=.49;ring<=5;ring+=.37){
      let found=false
      for(let j=0;j<20;j++){
        const x=q.x+sin(j*.31416)*ring,z=q.z-cos(j*.31416)*ring
        const ground=g.world.floor?.(x,z,q.ground)||0
        if(clearBelow(g,x,z,ground)){q={x,z,ground};found=true;break}
      }
      if(found)break
    }
  }
  resetParkour(p)
  Object.assign(p,{x:q.x,z:q.z,ground:q.ground,y:0,vy:0,speed:0})
}

export function tickClimb(g,dt){
  const p=g.player,c=p.climb
  if(!steady(g,c.target)||!steady(g,c.origin)){
    if(c.origin&&steady(g,c.origin)||!c.origin&&clearBelow(g,c.initial.x,c.initial.z,c.initial.ground)){
      p.climb=null
      Object.assign(p,c.initial,{speed:0,y:0,vy:0})
      if(!c.origin)p.safeBelow=null
    }else retreat(g)
    return
  }
  const before=c.phase
  c.phase=min(1,c.phase+dt/c.duration)
  poseClimb(p,c)
  if(c.kind==='vault'&&before<.9&&c.phase>=.9){
    if(!clearBelow(g,c.to.x,c.to.z,c.to.ground,c.target.embankment))return retreat(g)
    playJump(g,-4.1)
  }
  if(c.phase<1)return
  p.climb=null
  Object.assign(p,c.to)
  if(c.kind==='climb'){
    p.support=c.target
    playJump(g,-2.62)
  }else resetParkour(p)
}

// A step over an edge must clear the character's radius, not merely the
// centre of their feet. Find a real neighbouring support or street below.
function stepOff(g,p,x,z,ux,uz){
  const old=p.support,high=p.ground,span=high+(p.y||0)
  const cars=nearbyCarTops(g,x,z,1)
  for(let i=0;i<8;i++){
    const a=x+ux*i*.092,b=z+uz*i*.092
    if(old.contains(a,b))continue
    let dest=roofAt(g,a,b,0,high+stepHeight)
    if(dest&&dest.top>high+stepHeight)return false
    for(const s of cars){
      if(s.car===old.car||!s.contains(a,b))continue
      if(!dest||s.height(a,b)>dest.top)dest=s
    }
    const y=dest?surfaceY(dest,a,b):g.world.floor(a,b,0)||0
    if(y>high+stepHeight||y<-.04)return false
    if(dest){
      if(!dest.contains(a,b,-.074)||!space(g,a,b,y))continue
    }else if(!clearBelow(g,a,b,y))continue
    // Do not skip a railing, overhang or wall in search of a safe drop.
    for(let k=0;k<=i;k++){
      const tx=x+ux*k*.092,tz=z+uz*k*.092
      if(g.world.solid(tx,span+.27,tz)||g.world.solid(tx,span+1.6,tz))return false
      if(!dest&&g.fixtures.at(tx,tz,.05))return false
    }
    if(!dest&&y<high-.48){
      for(let h=y+.25;h<high;h+=.21)if(g.world.solid(a,h,b))return false
    }
    const distance=hypot(a-p.x,b-p.z)
    const duration=min(.173,distance/3.5)
    p.descent={from:snapshot(p),x:a,z:b,y,elapsed:0,duration,dest}
    p.support=null
    p.ground=y
    p.y=max(0,span-y)
    return true
  }
  return false
}

function crossEdge(p,dt){
  const d=p.descent
  d.elapsed+=dt
  const u=clamp(d.elapsed/d.duration)
  p.x=mix(d.from.x,d.x,u)
  p.z=mix(d.from.z,d.z,u)
  if(u===1){
    p.support=d.dest
    p.descent=null
    if(!d.dest)p.safeBelow=null
  }
}

export function walkAbove(g,dt,dx,dz){
  const p=g.player,s=p.support
  if(p.descent)return crossEdge(p,dt)
  if(!steady(g,s))return retreat(g)
  const length=hypot(dx,dz)
  if(length<.00001)return
  const move=(x,z)=>{
    if(!s.contains(x,z))return stepOff(g,p,x,z,(x-p.x)/length,(z-p.z)/length)
    const y=surfaceY(s,x,z)
    if(!space(g,x,z,y+p.y,.226))return false
    if(p.y>0)p.y=max(.001,p.y+p.ground-y)
    p.x=x;p.z=z;p.ground=y
    return true
  }
  if(!move(p.x+dx,p.z+dz)){
    // Slide along a higher wall while looking for an accessible lip.
    if(abs(dx)>.001&&abs(dz)>.001){
      if(s.contains(p.x+dx,p.z)&&move(p.x+dx,p.z))return
      if(s.contains(p.x,p.z+dz))move(p.x,p.z+dz)
    }
  }
  if(p.descent)crossEdge(p,dt)
}

// No mesh, NPC or physics references go into a save. Only persistent
// vehicles are restored. An ambient car may be gone in a new session.
export function parkourSave(g){
  const p=g.player
  if(!p.support&&!p.climb&&!p.descent)return
  const s=p.support,location=p.climb?.initial||snapshot(p)
  if(!s||s.car&&s.car!==g.car&&s.car!==g.borrowed)return {location:p.safeBelow||location}
  return {location,high:{id:s.car?(s.car===g.car?'owned':'borrowed'):s.id,below:p.safeBelow}}
}
export function restoreParkour(g,data){
  const {high,location:q}=data,p=g.player
  if(!high||!q||!Number.isFinite(q.x+q.z+q.ground)||p.car||data.swimming||data.terrace||
    data.interior||data.driving||data.rail||data.boat||data.riding||data.wheel||data.transit)return
  const car=high.id==='owned'?g.car:high.id==='borrowed'?g.borrowed:null
  const s=car&&climbableCar(car)?carTop(car):roofAt(g,q.x,q.z,0,q.ground+.04)
  if(!s||!s.car&&s.id!==high.id||!s.contains(q.x,q.z)||abs(surfaceY(s,q.x,q.z)-q.ground)>.087||
    !space(g,q.x,q.z,q.ground,.09))return
  const b=high.below
  p.safeBelow=b&&Number.isFinite(b.x+b.z+b.ground)&&hypot(b.x-q.x,b.z-q.z)<130?b:snapshot(p)
  p.support=s
  Object.assign(p,snapshot(q))
}
