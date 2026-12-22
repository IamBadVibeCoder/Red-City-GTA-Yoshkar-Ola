import {platformPace,atWheel,leaveStop} from './platform-bikes.js'
import {roadWetness} from '../weather.js'
import {footOffset} from './pavement.js'
import {standAt,dedicatedCycleway} from './cycle-space.js'
import {giveWay} from './yield.js'
import { followRoad } from './motorcycles.js'
import {streetBodies, abs, sin, cos, clamp, min, max, angle, distance2, gap, insideCar, point, yawTo } from './math.js'
import { along, hardObstacle, pathType, rideable, scooterLane, walkingPace } from './scooter-map.js'
import {waitForTrain} from './railway-alert.js'
import { animate, release, updateZone } from './scooter-motion.js'
import { signalAt } from './signals.js'
import { fall } from '../ragdoll.js'

function nextTurn(life,s,r) {
  const w=r.walk,prev=w.segment
  const end=w.dir>0?prev.b:prev.a
  const ux=prev.dx*w.dir,uz=prev.dz*w.dir
  let next,best=-Infinity
  for(const a of end.links){
    if(a===prev||!rideable(a))continue
    const dir=a.a===end?1:-1
    if(dir<0&&dedicatedCycleway(a))continue
    const dot=dir*(ux*a.dx+uz*a.dz)
    if(dot<-.52)continue
    const priority=dot+(a.r.type==='cycleway'?.86:pathType(a)?.26:0)+(a.r===prev.r?.17:0)+life.riderRandom()*.32
    if(priority<=best)continue
    const lane=scooterLane(life.world,a,dir>0?0:a.len,dir)
    const dest=point(a,lane.t,footOffset(a,lane.t,lane.offset))
    if(hardObstacle(life,dest.x,dest.z,.34))continue
    // Do not change sides of a two-way street just to stay on the
    // shortest path when only a road centreline has been mapped.
    if(gap(dest,s)>(lane.edge||w.edge?3.75:5)&&!pathType(a)&&!pathType(prev))continue
    best=priority;next=lane
  }
  if(next){
    r.walk=next
    s.ai.reversing=false
    return
  }
  // At a dead end turn back on the same footpath, walking the U-turn.
  w.dir*=-1
  if(pathType(prev))w.offset*=-1
  if(w.edge){
    w.offset=Math.sign(w.offset)*(prev.r.width*.5+.98)
    w.edge=false
  }
  s.ai.reversing=true
  s.walkUntil=life.time+.96
  s.walking=true
}

// A hairpin or a dead end is already visible to the cyclist several
// metres before the turn. Approach it at a pace suitable for dismounting.
function cornerSpeed(w){
  const s=w.segment
  if(!dedicatedCycleway(s))return Infinity
  if(w.dir<0)return walkingPace
  const left=s.len-w.t
  if(left>6.36)return Infinity
  let best=-1
  for(const a of s.b.links){
    if(a===s||!rideable(a)||dedicatedCycleway(a)&&a.b===s.b)continue
    const direction=a.a===s.b?1:-1
    best=max(best,(a.dx*s.dx+a.dz*s.dz)*direction)
  }
  if(best>.89)return Infinity
  const speed=best<-.52?1.32:2.28+1.79*best
  return Math.sqrt(speed**2+6.84*max(0,left-.83))
}
function destination(life,s,r){
  let w=r.walk
  for(let i=0;i<5;i++){
    const a=w.segment
    const t=clamp(along(a,s),0,a.len)
    const end=w.dir>0?a.len:0
    const final=point(a,end,footOffset(a,end,w.offset))
    const left=abs(t-end)
    if(left<.72 && (distance2(final,s)<1.17**2||left<.12&&distance2(final,s)<2.6**2)){
      nextTurn(life,s,r);w=r.walk
      continue
    }
    w.t=t
    const pass=s.ai.pastStop
    if(pass){
      if(pass.segment!==a||pass.dir!==w.dir||life.time>pass.until||(t-pass.end)*w.dir>0)s.ai.pastStop=null
      else return point(a,clamp(t+1.12*w.dir,0,a.len),pass.offset)
    }
    const projection=clamp(t+w.dir*(1.21+min(2.7,s.speed*.51)),0,a.len)
    return point(a,projection,footOffset(a,projection,w.offset))
  }
  return null
}

function ahead(life,s,yaw,range,dx,dz) {
  const ai=s.ai
  let front=range,side=0,pedestrian=false,limit=Infinity
  const previous=ai.exchange
  ai.exchange=null
  function person(n){
    if(n===s.rider||n.hidden||n.car||n.passenger||abs((n.ground||0)-s.ground)>1.65)return
    const x=n.x-s.x,z=n.z-s.z
    if(x*x+z*z>(range+3)**2)return
    const forward=x*dx+z*dz,across=z*dx-x*dz
    if(forward<0||forward>=front)return
    const turn=(n.yaw||0)-yaw,t=min(.72,forward/max(1.7,s.speed))
    const offset=across+sin(turn)*(n.speed||0)*t
    if(abs(offset)>1.13&&abs(across)>1.01)return
    pedestrian=true
    side=(abs(offset)<.24?-1:Math.sign(offset))*-1
    front=forward
  }
  person(life.player)
  for(const n of streetBodies(life))person(n)
  for(const c of life.cars){
    if(distance2(c,s)>(range+(c.variant===4?8:4)+abs(c.speed)*1.76)**2)continue
    if(c.transit&&c.doorsOpen){
      const pace=platformPace(life,c,s,dx,dz)
      if(pace<limit){ai.exchange=c;limit=pace}
    }
    for(const d of [.8,1.58,2.4,3.55,5.1,7]){
      if(d>front)break
      const t=min(1.25,d/max(1.58,s.speed))
      const q={x:s.x+dx*d,z:s.z+dz*d,ground:s.ground}
      const predicted={x:q.x-sin(c.yaw)*t*c.speed,z:q.z+cos(c.yaw)*t*c.speed,ground:s.ground}
      if(!insideCar(q,c,.55)&&!insideCar(predicted,c,.64))continue
      front=d;side=0;pedestrian=false;break
    }
  }
  // Retain a selected side long enough to finish the pass, even when
  // a pedestrian passes the front wheel and leaves the forward cone.
  if(ai.laneUntil>life.time&&side&&ai.side)side=ai.side
  const ox=-dz,oz=dx
  const sideProbe=(d,sign)=>{
    const x=s.x+dx*d+ox*sign,z=s.z+dz*d+oz*sign
    if(hardObstacle(life,x,z,.38,s.ground))return false
    const q={x,z,ground:s.ground}
    if(standAt(life,q,s,.476))return false
    for(const c of life.cars)if(insideCar(q,c,.55))return false
    if(sign!==0){
      for(const p of streetBodies(life))if(p!==s.rider&&distance2(q,p)<.89**2)return false
      if(!life.player.hidden&&distance2(q,life.player)<.92**2)return false
      const road=life.world.nearest(x,z,9,a=>a.r.drive)
      if(road&&road.d<road.s.r.width*.5-.12)return false
    }
    return true
  }
  for(const d of [.7,1.55,2.6,3.65,5.25]){
    if(d>=front)break
    if(!sideProbe(d,0)){
      front=d;side=0;pedestrian=false;break
    }
  }
  let speed=s.zone.limit
  // A bike lane is narrow. Brake before a crossing pedestrian instead
  // of riding onto the footway. A stationary obstacle can be passed
  // slowly after yielding.
  if(front<range&&pedestrian&&dedicatedCycleway(s.rider.walk.segment)&&
      (ai.stopped||0)<.87){
    ai.cut=0
    ai.side=0
    ai.laneUntil=0
    speed=clamp((front-1.42)*.94,0,speed)
  }else if(front<range){
    const pass= min(3.68,max(1.05,front))
    const open=sign=>sideProbe(pass,sign*1.16)&&sideProbe(pass*.57,sign*.67)
    if(!side)side=ai.side||1
    if(!open(side))side=open(-side)?-side:0
    if(side&&front>.64){
      ai.side=side
      ai.laneUntil=life.time+.45
      ai.cut=side*clamp(Math.atan2(1.34,pass),.28,.97)
      speed=min(speed,pedestrian?2.16:max(1.25,front*.67))
    }else{
      ai.cut=0
      speed=clamp((front-(pedestrian?1.18:1.04))*.93,0,speed)
    }
  }else if(!(ai.laneUntil>life.time))ai.cut=ai.side=0
  if(ai.exchange)ai.checkDoors=life.time+5.25
  if(previous&&!ai.exchange)ai.pastStop=leaveStop(life,s,previous)
  if(ai.exchange||ai.pastStop&&!pedestrian){
    ai.cut=0
    ai.side=0
    ai.laneUntil=0
  }
  ai.safe=min(speed,limit,ai.pastStop?2.36:Infinity)
}

function incoming(life,s,yaw) {
  const zone=s.zone
  if(!zone.crossing||zone.road)return false
  if(zone.light&&signalAt(life.time,zone.light,yaw)!=='green')return true
  const dx=sin(yaw),dz=-cos(yaw)
  for(const c of life.cars){
    if(distance2(c,s)>35**2||abs(c.speed)<.28)continue
    const x=c.x-s.x,z=c.z-s.z
    const cross=dx*z-dz*x,along=x*dx+z*dz
    const lateral=sin(c.yaw-yaw)*c.speed
    if(abs(lateral)<.42)continue
    const t=-cross/lateral
    if(t<-.28||t>2.65)continue
    const at=along+cos(c.yaw-yaw)*c.speed*t
    if(at>-.52&&at<8.5)return true
  }
  return false
}

function collision(life,s,car){
  const n=s.rider
  release(life,s,true)
  const speed=abs(car.speed)
  n.hp=max(0,n.hp-min(95,4.7*speed))
  n.down=life.time+2.35
  n.hitUntil=life.time+4
  n.gesture='down'
  const dir=car.speed<0?-1:1
  fall(n,sin(car.yaw)*dir,-cos(car.yaw)*dir,speed,'car')
}

function obstructed(life,s,q){
  if(standAt(life,q,s,.384)||hardObstacle(life,q.x,q.z,.34,q.ground))return true
  const p=life.player
  if(!p.car&&!p.hidden&&!p.passenger&&distance2(p,q)<.84**2&&distance2(p,q)<distance2(s,p))return true
  for(const n of streetBodies(life)){
    if(n===s.rider)continue
    const d=distance2(n,q)
    if(d>1.21**2)continue
    if(d<.82**2&&d<distance2(s,n))return true
    if((n.leaveBus||n.board||n.fromDoor)&&atWheel(s,n,q)&&(!atWheel(s,n)||d<distance2(s,n)))return true
  }
  for(const c of life.cars)if(insideCar(q,c,.34)&&
    (!insideCar(s,c,.34)||distance2(c,q)<=distance2(c,s)))return true
  return false
}

export function followPath(life,s,dt){
  const n=s.rider,ai=s.ai
  if(giveWay(life,s,dt))return
  if(ai.proxy)return followRoad(life,s,dt)
  if(n.alarm>life.time||n.call>life.time||n.evadeUntil>life.time||n.interview){
    release(life,s,s.speed>2.1);return
  }
  for(const c of life.cars){
    if(c===life.player.car||!insideCar(n,c,.32)||abs(c.speed)<2.65)continue
    collision(life,s,c);return
  }
  const dest=destination(life,s,n)
  if(!dest){release(life,s);return}
  const heading=yawTo(s,dest)
  const prev=s.speed
  const zone=updateZone(life,s)
  if(n.walk.dir<0&&dedicatedCycleway(n.walk.segment)){
    s.walkUntil=life.time+.33
    s.walking=true
  }
  if(!(ai.scanAt>life.time)){
    ai.scanAt=life.time+(distance2(s,life.player)<53**2?.095:.162)
    ahead(life,s,heading,3.96+s.speed*.68,sin(heading),-cos(heading))
    ai.wait=waitForTrain(life,s,heading,.55+s.speed*s.speed/11.2)||incoming(life,s,heading)
  }
  const turn=angle(heading+(ai.cut||0)-s.yaw)
  const curve=clamp(1.11-abs(turn)*.59,0,1)
  const speed=ai.wait?0:min(zone.limit,ai.safe,cornerSpeed(n.walk),ai.cruise*(1-.18*roadWetness(life)))*curve
  s.speed=clamp(speed,prev-(speed<.1?6.3:4.7)*dt,prev+(s.walking?2.51:1.94)*dt)
  if(s.walking&&s.mount<.18)s.speed=min(s.speed,1.53)
  const spin=dt*(s.walking?3.46:2.72)/(1+.18*s.speed)
  const yaw=angle(s.yaw+clamp(turn,-spin,spin))
  // The wheel can swing into a passenger even at zero forward speed.
  if(!(ai.checkDoors>life.time)||!life.people.some(o=>(o.fromDoor||o.board||o.leaveBus)&&distance2(s,o)<1.21**2&&
    atWheel(s,o,s,yaw)&&!atWheel(s,o)))s.yaw=yaw
  const q={x:s.x+dt*s.speed*sin(s.yaw),z:s.z-dt*s.speed*cos(s.yaw),ground:s.ground}
  if(s.speed>.005&&obstructed(life,s,q))s.speed=0
  else{
    s.x=q.x;s.z=q.z;s.ground=life.world.floor?.(q.x,q.z,s.ground)||0
  }
  if(s.speed<.14&&!ai.wait&&!ai.exchange)ai.stopped=(ai.stopped||0)+dt
  else ai.stopped=0
  if(ai.stopped>3.61||zone.block&&ai.stopped>1.8){
    ai.stopped=0
    n.walk.dir*=-1
    s.walking=true;s.walkUntil=life.time+1.12
    ai.cut=0;ai.side=0
  }
  animate(life,s,dt,prev,clamp(turn*.7,-.48,.48))
  if(ai.exchange||s.lookDoor){
    const aim=ai.exchange&&s.speed<.56?clamp(angle(s.yaw-yawTo(s,ai.exchange)),-.64,.64):0
    const look=s.lookDoor||0
    s.lookDoor=look+clamp(aim-look,-dt*2,dt*2)
  }
}
