import {markTrail} from './river-path.js'
import {endSwim,restoreWater} from '../swimming.js'
import {navigable,surfaceY} from '../geo/water.js'
import {tourHost,speakTour,answerTour,cruiseCrew,cruisePoint,passengerCourse,boatClear,otherVessel,toStern,fromStern} from '../river-life.js'

const {min,max,abs,cos,sin,atan2,hypot}=Math
const wrap=a=>atan2(sin(a),cos(a))
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
const length=(a,b)=>hypot(a.x-b.x,a.z-b.z)
function global(b,x,z){
  const u=sin(b.yaw),v=cos(b.yaw)
  return {x:b.x+x*v-z*u,z:b.z+x*u+z*v}
}
function local(b,p){
  const x=p.x-b.x,z=p.z-b.z,u=sin(b.yaw),v=cos(b.yaw)
  return {x:x*v+z*u,z:z*v-x*u}
}

// Only one person aboard leaves a passenger seat. Taking the helm
// is a separate, explicit action, even when both seats are occupied.
export function tourTarget(g,driver=false){
  const p=g.player
  if(!p||g.room||g.dialogue||g.photo||g.enemies?.length||g.remaining>0||g.passengers||
    g.chase?.active||g.life?.yielding||p.car||p.passenger||p.scooter||p.ragdoll||p.hp<=0)return null
  let chosen=null
  if(p.boat){
    if(!driver||!p.boat.tour||!p.boat.guest||p.boat.change)return null
    chosen=p.boat
  }else if(p.swimming&&g.boats){
    let best=3.83
    for(const b of g.boats){
      if(!b.active||b.tour||b.returnSeat||b.cooldown>0||!driver&&b.crew.length!==1)continue
      const d=length(b,p)
      if(d<best){best=d;chosen=b}
    }
  }
  return chosen?{kind:'tour',vehicle:chosen,car:chosen,
    label:driver?'Забрать катамаран':'Сесть к туристу'}:null
}

function pathFree(g,b,points){
  let d=0
  points[0].d=0
  for(let i=1;i<points.length;i++){
    const a=points[i-1],z=points[i],span=length(a,z)
    const steps=Math.ceil(span/.21)
    for(let k=1;k<=steps;k++){
      const f=k/steps,x=a.x+(z.x-a.x)*f,y=a.z+(z.z-a.z)*f
      const q=global(b,x,y)
      if(abs(x)<1.164&&abs(y)<1.969||!navigable(g.world,q.x,q.z,.235,.77)||
        otherVessel(g.boats,q.x,q.z,true,b))return false
    }
    d+=span
    z.d=d
  }
  return true
}

// Swimmers on the wrong side must go round the stern or the bow.
// Keep a small, arc-length parameterised path in boat coordinates.
function swimPath(g,b,from,side){
  const grip={x:side*1.234,z:.112}
  const straight=[from,grip]
  if(pathFree(g,b,straight))return straight
  const a=atan2(from.x,from.z),arc=wrap(atan2(grip.x,grip.z)-a)
  for(const angle of [arc,arc+(arc>0?-2:2)*Math.PI]){
    const count=Math.ceil(abs(angle)/.265)
    const points=[from]
    for(let j=0;j<=count;j++){
      const k=a+angle*j/(count||1)
      points.push({x:2.368*sin(k),z:2.368*cos(k)})
    }
    points.push(grip)
    if(pathFree(g,b,points))return points
  }
  return null
}

function change(b,mode,points,camera,pitch){
  const swap=mode==='swap',leave=mode==='leave'
  const dist=points?.at(-1)?.d||0
  const swim=swap?0:max(mode==='seize'?toStern+.048:.328,dist/2.95)
  const climb=swap?1.557:leave?1.105:1.291
  b.change={mode,points,swim,climb,duration:swim+climb,age:0,
    camera:wrap(camera-b.yaw),pitch,side:b.guest?1:-1}
  b.inside=false
  b.speed=b.helm=b.yawSpeed=0
}

export function tourHeading(b){
  const o=b.change,u=unit(o.age/o.duration)
  if(o.mode==='swap')return b.yaw+o.camera*(1-ease(u))
  const side=-1.24*o.side
  const settle=o.mode==='leave'?side:0
  const first=o.camera+wrap(side-o.camera)*ease(u/.51)
  return b.yaw+first+wrap(settle-first)*ease((u-.61)/.39)
}
const unit=t=>min(1,max(0,t))

// Shared by the camera, physical player and skeletal animation. The
// climber's hip and elbow offsets are applied by the renderer only.
export function tourPose(b){
  const o=b.change
  if(!o)return null
  const swap=o.mode==='swap',leave=o.mode==='leave'
  const t=leave?max(0,o.duration-o.age):min(o.duration,o.age)
  const step=min(1,max(0,(t-o.swim)/o.climb)),f=ease(step)
  if(swap)return {x:0,z:0,dx:0,dz:0,step,blend:f,swap,leave}
  const row=o.points
  const d=min(1,t/o.swim)*row.at(-1).d
  let j=1
  while(j+1<row.length&&row[j].d<d)j++
  const a=row[j-1],v=row[j]
  const u=(d-a.d)/max(.001,v.d-a.d)
  const x=a.x+(v.x-a.x)*u,z=a.z+(v.z-a.z)*u
  return {x:x*(1-f),z:z*(1-f),dx:v.x-a.x,dz:v.z-a.z,
    step,blend:f,swap,leave}
}

function syncPlayer(g,b){
  const p=g.player,q=tourPose(b)
  const at=q?global(b,q.x,q.z):b
  p.x=at.x;p.z=at.z;p.ground=surfaceY;p.speed=b.speed;p.yaw=b.yaw
  tourHost(b)
}

function report(g,b){
  if(g.life.report('theft',g.player,1)&&g.life.pending?.event==='theft')
    b.call=max(0,g.life.pending.at-g.life.time)
}

export function boardTour(g,driver=false){
  const option=tourTarget(g,driver)
  if(!option)return false
  const b=option.vehicle,p=g.player,swap=p.boat===b
  const points=swap?null:swimPath(g,b,local(b,p),driver?-1:1)
  if(!swap&&!points){
    g.hint('Подплывите к свободному борту')
    return false
  }
  endSwim(p)
  g.cover=g.aiming=g.lockAim=false
  g.weapon=g.searching=g.reloadUntil=0
  Object.assign(p,{boat:b,handrail:true,speed:0,vy:0,y:0,crouch:0,swing:null,focus:false,armed:false,hidden:false})
  Object.assign(b,{tour:b.i+1,guest:!driver,launch:1,played:true,active:true,alert:0,wait:0,
    returning:false,confirm:0,glance:0,call:0,side:0,drift:null})
  change(b,swap?'swap':driver?'seize':'guest',points,g.cameraYaw,g.pitch)
  syncPlayer(g,b)
  g.lookAt=g.t;g.route=[]
  g.input?.clear()
  g.sound.fx(swap?'enter':'splash')
  if(driver){
    markTrail(b)
    b.guide=null
    b.offTrack=true
    speakTour(g,b,1)
    report(g,b)
  }else speakTour(g,b,0)
  g.save()
  return true
}

export function leaveTour(g,b){
  if(b.change)return false
  const side=b.guest?1:-1
  for(const [x,z] of [[2.531,.208],[2.114,-1.412],[2.128,1.601],[1.247,2.142],[1.247,-2.135],[.132,2.658],[.172,-2.628],[-2.556,.239]]){
    const q={x:x*side,z}
    const path=swimPath(g,b,q,side)
    if(!path)continue
    const a=global(b,q.x,z)
    if(!navigable(g.world,a.x,a.z)||otherVessel(g.boats,a.x,a.z,true,b))continue
    if(b.guest)speakTour(g,b,2)
    change(b,'leave',path,g.cameraYaw,g.pitch)
    g.input?.clear()
    g.save()
    return true
  }
  g.hint('У борта тесно. Отойдите от берега')
  return false
}

function releaseTour(g,b){
  const p=g.player,o=b.change,where=o.points[0]
  const a=global(b,where.x,where.z)
  // Let go facing the rail. Turning the swimmer around here spins
  // the shoulders through half a turn in the first few stroke frames.
  const yaw=atan2(b.x-a.x,a.z-b.z)
  if(!navigable(g.world,a.x,a.z)||otherVessel(g.boats,a.x,a.z,true,b)){
    b.change=null
    syncPlayer(g,b)
    return leaveTour(g,b)
  }
  const guest=b.guest
  p.boat=null;p.handrail=false;p.hidden=false;p.speed=0
  restoreWater(g,{swimming:true,location:{...a,yaw}})
  b.change=null
  b.tour=0;b.guest=false
  b.returnSeat=guest?0:fromStern
  b.cooldown=2.3
  b.meet=0;b.passAt=g.t+19
  b.alert=2.8
  if(!guest)b.rejoin=true
  g.cameraYaw=b.yaw-1.24*o.side;g.lookAt=g.t
  g.sound.fx('splash')
  g.plan();g.save()
}

export function stepTour(g,b,dt,keys,steer){
  answerTour(g,b)
  if(b.resumeCall){
    b.resumeCall=false
    if(!g.life.wanted&&!g.life.pending)
      g.life.pending={event:'theft',x:b.x,z:b.z,ground:surfaceY,swimming:true,stars:1,at:g.life.time+b.call}
  }
  if(b.call)b.call=max(0,b.call-dt)
  const o=b.change
  if(o){
    o.age+=dt
    g.cameraYaw=tourHeading(b)
    if(o.age>=o.duration){
      if(o.mode==='leave')return releaseTour(g,b)
      b.change=null
      g.cameraYaw=b.yaw;g.pitch=.215
      g.lookAt=g.t;g.sound.fx('enter')
    }
  }else if(b.guest)passengerCourse(g,b,dt)
  else{
    steer(g.world,b,dt,keys,g.boats)
    markTrail(b)
  }
  syncPlayer(g,b)
}

export function restoreTour(g,b){
  const i=b.tour-1,crew=cruiseCrew(i,b.crew?.length===1)
  if(!crew||!Number.isInteger(i)||b.i!==i||!Number.isFinite(b.s)||
    b.guest&&crew.length!==1||!boatClear(g.world,b.x,b.z,b.yaw))return false
  const track=cruisePoint(i,0).length
  if(!Number.isFinite(b.length)||Math.abs(b.length-track)>.005||
     b.call!=null&&(!Number.isFinite(b.call)||b.call<0||b.call>3.11)||
     b.side!=null&&!Number.isFinite(b.side)||
     b.trail&&(!Array.isArray(b.trail)||b.trail.length>256||
       b.trail.some(a=>![a?.x,a?.z,a?.yaw].every(Number.isFinite))))return false
  const o=b.change
  if(o){
    const swap=o.mode==='swap'
    if(!['leave','guest','seize','swap'].includes(o.mode)||o.duration<1||o.duration>10||
       ![o.age,o.duration,o.swim,o.climb,o.camera,o.pitch].every(Number.isFinite)||
       o.climb<1||o.age<0||o.age>o.duration||abs(o.duration-o.climb-o.swim)>.001||
       o.side!==(b.guest?1:-1)||o.mode!=='leave'&&(o.mode==='guest')!==!!b.guest||
       (swap?o.swim!==0:o.swim<=0||!Array.isArray(o.points)||o.points.length<2||o.points.length>31||
         o.points.some(a=>![a?.x,a?.z,a?.d].every(Number.isFinite)||abs(a.x)>4||abs(a.z)>4||a.d<0||a.d>17)))return false
  }
  Object.assign(b,{active:true,crew,length:track,side:max(-6.28,min(6.28,b.side||0)),guest:!!b.guest,inside:!!b.inside,
    guide:null,drift:null,returnSeat:0,rejoin:!!b.rejoin&&b.guest,
    launch:1,confirm:0,returning:false,speed:0,helm:0,yawSpeed:0,alert:0,wait:0,glance:0,
    transfer:null,approach:null,race:null,played:true,resumeCall:b.call>0})
  g.player.boat=b;g.player.handrail=true;g.player.hidden=false
  g.weapon=0;g.pitch=b.inside?.116:.212
  syncPlayer(g,b)
  return true
}
