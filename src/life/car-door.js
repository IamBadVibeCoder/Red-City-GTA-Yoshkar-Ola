import {openDoor} from './door-room.js'
import {angle,clamp,distance2,gap,insideCar,yawTo} from './math.js'
import {approachDoor,landing,makeRoom} from './car-access.js'

function setDoor(life,r,open){
  const c=r.car
  if(open)openDoor(life,c,r.key)
  else if(c.pickupDoors&&c.driverTrip?.key!==r.key)c.pickupDoors[r.key]=0
}

export function forgetDoor(life){
  const p=life.doorActor,r=life.driverSeat
  if(r?.hero){
    setDoor(life,r,false)
    r.car.heroAtDoor=false
    if(p?.ride===r)p.ride=null
  }
  life.driverSeat=life.doorActor=null
}

function plan(route,from){
  const points=[{x:from.x,z:from.z},...route.points]
  const end=points.at(-1)
  const length=route.length
  const speed=clamp(4.09+.72*length,4.13,6.17)
  return {points,end,length,duration:length<.02?0:Math.max(.127,length/speed)}
}

// The stored position is already the legal destination. A separately
// animated pose follows the validated walking path. A save never needs
// an intermediate clock, skeleton or door angle.
export function carDoor(life,p,car,entering,destination){
  if(car.transit||car.chase||entering&&(car.fire||car.hp<=0))return false
  const previous=p.ride?.hero&&p.ride.car===car?p.ride:null
  const emergency=car.fire||car.hp<=0
  const from=entering?(previous?.pose||p):destination
  if(!from){forgetDoor(life);return !entering}
  const choice=approachDoor(life,car,from,entering)
  if(!choice){
    if(entering)return false
    // Run has already checked a fallback exit behind a blocked cab.
    // Avoid animating through a wall when both front doors are blocked.
    forgetDoor(life)
    return true
  }
  if(entering&&!life.takeDriver(car))return false
  const {key,door}=choice
  const displaced=entering&&car.driverTrip?.displaced
  const outgoing=entering&&life.people.find(n=>n.ride?.rescue&&n.ride.car===car&&
    n.ride.key===key&&n.ride.part==='out'&&!n.ride.trapped)?.ride
  const leaving=displaced?car.driverTrip:outgoing
  const standby=leaving&&makeRoom(life,car,from,choice,leaving)
  const reverse=previous&&previous.entering!==entering&&previous.key===key
  if(!entering){
    Object.assign(destination,door)
    if(previous?.entering&&!previous.progress){
      if(landing(life,previous.pose,.284))Object.assign(destination,{x:previous.pose.x,z:previous.pose.z})
      forgetDoor(life)
      return true
    }
  }
  forgetDoor(life)
  const start=entering?from:door
  const first=plan(standby||choice,start)
  const release=outgoing?.822:standby?.533:.64
  const yieldEnd=leaving?Math.max(first.duration,release):first.duration
  const final=standby?plan({points:[door],length:gap(first.end,door)},first.end):null
  const walkEnd=entering?yieldEnd+(final?.duration||0):0
  const held=leaving||reverse&&previous.progress>0
  const prep=entering?Math.max(held?0:.184,walkEnd):emergency?.088:.192
  const startAt=reverse?previous.progress:entering?0:1
  const span=entering?(leaving?.769:clamp(1.231-prep,.646,.769)):emergency?.434:.673
  const duration=prep+span*(entering?1-startAt:startAt)
  const pose={appearance:'Даня',seatLOD:0,outfit:p.outfit,barber:p.barber,hp:p.hp,x:start.x,z:start.z,
    yaw:entering?from.yaw:car.yaw,speed:0,ground:life.world.walkSpan?.(start.x,start.z)||0,y:0,gesture:'idle',seated:startAt>.08?.47:0}
  const r={hero:true,car,key,door,entering,displaced:!!displaced,driver:true,seat:-1,pose,
    first,final,yieldEnd,walkEnd,prep,span,duration,startAt,
    elapsed:0,fraction:0,progress:startAt,stage:entering?'walk':'door'}
  if(entering&&!Number.isFinite(pose.yaw))pose.yaw=p.yaw
  car.heroAtDoor=true
  car.speed=car.slide=car.yawRate=0
  p.ride=r
  life.doorActor=p
  life.driverSeat=r
  if(!entering||prep<.22||held)setDoor(life,r,true)
  return true
}

function walkPart(life,r,plan,time,dt){
  const {pose:v}=r
  let d=plan.length*clamp(time/plan.duration,0,1)
  for(let i=1;i<plan.points.length;i++){
    const a=plan.points[i-1],b=plan.points[i],len=gap(a,b)
    if(d>len&&i<plan.points.length-1){d-=len;continue}
    const k=len>0?Math.min(1,d/len):1
    const x=a.x+(b.x-a.x)*k,z=a.z+(b.z-a.z)*k
    // Do not walk into passing traffic between the path check and the
    // footfall. A short hold also absorbs a vehicle braking next to us.
    for(const c of life.cars){
      if(c===r.car||c.parked||!insideCar({x,z},c,.215))continue
      if(!insideCar(v,c,.215))return false
    }
    const distance=Math.hypot(x-v.x,z-v.z)
    v.speed=Math.min(6.25,distance/dt)
    const facing=yawTo(v,r.car)
    const forward=distance>.003?yawTo(a,b):facing
    const turn=clamp(1-(plan.duration-time)/.181,0,1)
    const yaw=forward+angle(facing-forward)*turn
    v.yaw+=clamp(angle(yaw-v.yaw),-dt*11,dt*11)
    v.gesture=v.speed>.04?'walk':'idle'
    v.x=x;v.z=z
    return true
  }
  return true
}

export function tickDoor(life,p,dt){
  const r=p.ride
  if(!r?.hero||life.doorActor!==p)return forgetDoor(life)
  const {car:c,pose:v,entering}=r
  if(!life.cars.includes(c)||p.hp<=0||p.ragdoll||entering&&p.car!==c||!entering&&p.car||
     distance2(p,c)>48||distance2(v,c)>58)return forgetDoor(life)
  c.speed=0
  const next=r.elapsed+dt
  const walk=next<r.prep&&r.progress===0
  const part=walk&&(next<r.first.duration?r.first:r.final&&next>=r.yieldEnd?r.final:null)
  if(part){
    r.stage='walk'
    if(!walkPart(life,r,part,part===r.first?next:next-r.yieldEnd,dt)){
      r.hold=(r.hold||0)+dt
      if(r.hold>.72)forgetDoor(life)
      return
    }
  }else if(walk){
    r.stage='yield'
    Object.assign(v,r.first.end)
    v.speed=0
    v.gesture='idle'
    v.yaw+=clamp(angle(yawTo(v,c)-v.yaw),-dt*9,dt*9)
  }else{
    r.stage='door'
    r.groundYaw??=v.yaw
    const step=Math.max(0,next-r.prep)/r.span
    r.progress=clamp(r.startAt+(entering?step:-step),0,1)
    Object.assign(v,r.door)
    v.speed=0
    v.yaw=c.yaw+(r.key?1:-1)*Math.PI*(entering?-.5:.5)
    v.gesture='idle'
    v.seated=r.progress>.08?.47:0
    v.motorist=r.progress>.726
  }
  if(!entering||next>=r.prep-.211)setDoor(life,r,true)
  v.ground=life.world.walkSpan?.(v.x,v.z)||0
  v.hp=p.hp
  r.elapsed=next
  r.fraction=r.duration>0?Math.min(1,next/r.duration):1
  if(next>=r.duration)forgetDoor(life)
}
