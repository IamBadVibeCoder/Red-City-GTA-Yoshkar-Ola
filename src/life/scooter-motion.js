import {exchange,takeOver} from './rider-change.js'
import {crashReport} from './crime.js'
import {roadWetness} from '../weather.js'
import {tyreLoad} from '../geo/tyre-surface.js'
import {cycleDeck} from './cycle-deck.js'
import {streetBodies, abs, sin, cos, clamp, min, max, angle, distance2, insideCar, clear, vehicleLength, vehicleWidth } from './math.js'
import { hardObstacle, ridingZone, walkingPace } from './scooter-map.js'
import { twoWheel, isMotor } from './two-wheel.js'
import { fall } from '../ragdoll.js'

export const blankScooter = (p,id,model='go') => ({
  kind:twoWheel[model].kind,name:twoWheel[model].name,model,
  x:p.x,z:p.z,yaw:p.yaw||0,ground:p.ground||0,id,
  speed:0,parked:true,rider:null,mount:0,walking:false,side:1,
  turn:0,lean:0,roll:0,crank:0,footDown:1,braking:false,brakeHeld:false,pushing:0,
})

function sync(s,p){
  p.x=s.x;p.z=s.z;p.yaw=s.yaw;p.ground=s.ground;p.speed=s.speed
  p.gesture=s.walking&&s.speed>.16?'walk':'idle'
}

// Only an NPC receives a route and its local traffic rules. Manual
// control always starts mounted, including after a takeover or a load.
export function link(s,p,zone=null){
  s.rider=p
  p.scooter=s
  s.parked=false
  s.rental=false
  s.walking=!!zone?.walking
  s.zone=zone
  s.walkUntil=0
  s.crossing=!!zone?.crossing
  s.limit=zone?.limit??twoWheel[s.model].limit
  s.nextZone=0
  s.mount=s.walking?0:1
  s.lean=s.turn=s.speed=s.rest=s.pushing=0
  s.fallenAt=null
  s.braking=s.brakeHeld=false
  sync(s,p)
}

export function release(life,s,fallen=false){
  const rider=s.rider
  if(rider){
    rider.scooter=null
    rider.speed=0
    if(!rider.ragdoll&&rider.hp>0)rider.gesture='idle'
    if(rider!==life.player)rider.rejoin=true
  }
  s.rider=s.ai=s.zone=s.handover=null
  s.parked=true
  s.braking=s.walking=s.brakeHeld=false
  s.speed=s.pushing=0
  s.footDown=1
  s.mount=0
  s.fallenAt=fallen?life.time:null
  s.rest=life.time+(fallen?1.6:.3)
  s.returned=true
}

function carAt(life,point,r,from){
  for(const c of life.cars){
    if(!insideCar(point,c,r))continue
    if(from&&insideCar(from,c,r)&&distance2(c,point)>distance2(c,from))continue
    return c
  }
  return null
}

function personAt(life,p,r,except){
  for(const n of streetBodies(life)){
    if(n===except||abs((n.ground||0)-p.ground)>1.65||distance2(n,p)>r*r)continue
    if(except&&distance2(n,p)>distance2(n,except))continue
    return n
  }
  return null
}

export function nearScooter(life,p) {
  if(!p||p.car||p.scooter||p.passenger||p.hidden||p.ragdoll||p.down>life.time||p.y>.25)return null
  let best=2.2**2,scooter=null
  for(const s of life.scooters){
    if(!s.parked||s.rider||s.rest>life.time||abs(s.ground-(p.ground||0))>.35)continue
    const d=distance2(p,s)
    if(d>best||!clear(life.world,p,s,.3)||hardObstacle(life,s.x,s.z,.31,s.ground)||
      carAt(life,s,.33)||personAt(life,s,.51))continue
    // A fallen scooter on the far side of a fence or a car cannot be
    // reached just because the two centres happen to be close.
    let open=true
    for(let i=1;i<4;i++){
      const q={x:p.x+(s.x-p.x)*i*.25,z:p.z+(s.z-p.z)*i*.25,ground:s.ground}
      if(carAt(life,q,.27)||hardObstacle(life,q.x,q.z,.23,q.ground)){open=false;break}
    }
    if(!open)continue
    best=d;scooter=s
  }
  return scooter
}
export function takeScooter(life,p,requested){
  if(requested?.rider){
    const shift=exchange(life,p,requested)
    if(!shift)return false
    release(life,requested)
    link(requested,p)
    takeOver(life,p,requested,shift)
    return true
  }
  const s=nearScooter(life,p)
  if(!s||requested&&requested!==s)return false
  link(s,p)
  return true
}

// For player dismounts only test physical room. The automatic stands
// still use parkingSpace and avoid roads, crossings and platforms.
function dropSite(life,s,p){
  const {world}=life
  const ground=p.ground=world.floor?.(p.x,p.z,s.ground)||0
  if(abs(ground-s.ground)>.34||!clear(world,s,p,.25))return false
  const reach=twoWheel[s.model].nose+.09
  for(const d of [0,-reach,reach]){
    const q={x:p.x+d*sin(p.yaw),z:p.z-d*cos(p.yaw),ground}
    if(hardObstacle(life,q.x,q.z,d?.22:.35,ground)||carAt(life,q,d?.26:.42)||
       personAt(life,q,d?.56:.78)||
       life.scooters.some(o=>o!==s&&abs(ground-o.ground)<1.32&&distance2(q,o)<.68**2))return false
  }
  for(const t of [.25,.5,.75]){
    const q={x:s.x+(p.x-s.x)*t,z:s.z+(p.z-s.z)*t,ground:s.ground+(ground-s.ground)*t}
    if(hardObstacle(life,q.x,q.z,.23,q.ground)||carAt(life,q,.27))return false
  }
  return true
}
export function leaveScooter(life,p){
  const s=p?.scooter
  if(!s||s.rider!==p||s.handover)return false
  if(abs(s.speed)>1.3){life.hooks.notify?.('Сначала притормозите');return false}
  for(const radius of [.77,1.05,1.45,1.85]){
    for(const delta of [1.57,-1.57,1.06,-1.06,2.16,-2.16,0,Math.PI]){
      const yaw=s.yaw+s.side*delta
      const position={x:s.x+sin(yaw)*radius,z:s.z-cos(yaw)*radius,yaw:s.yaw,kind:s.kind,model:s.model}
      if(!dropSite(life,s,position))continue
      Object.assign(s,position)
      release(life,s)
      cycleDeck(life.world,s)
      return true
    }
  }
  life.hooks.notify?.('Нет места рядом. Отъедьте чуть дальше')
  return false
}

// Only the currently ridden vehicle persists. Do not copy graph links, render data
// or the reference back to the player into the save.
export function saveScooter(p){
  const s=p?.scooter
  return s&&s.rider===p?{model:s.model,x:s.x,z:s.z,yaw:s.yaw,ground:s.ground,...(s.rental?{rental:true}:{}),...(s.stolen?{stolen:true}:{})}:null
}
export function restoreScooter(life,p,saved){
  if(!saved||!p||p.car||p.passenger||p.scooter||p.ragdoll||
    ![saved.x,saved.z,saved.yaw,saved.ground].every(Number.isFinite)||
    distance2(p,saved)>2.3**2||abs(saved.ground-(p.ground||0))>.36)return false
  if(!Object.hasOwn(twoWheel,saved.model||'go'))return false
  const s=blankScooter(saved,'restored',saved.model||'go')
  if(saved.stolen===true)s.stolen=s.returned=true
  if(hardObstacle(life,s.x,s.z,.31,s.ground)||carAt(life,s,.33)||personAt(life,s,.45))return false
  const parked=life.scooters.find(o=>o.parked&&distance2(s,o)<.52**2)
  if(!parked)life.scooters.push(s)
  link(parked?Object.assign(parked,s):s,p)
  p.scooter.rental=saved.rental===true&&saved.model==='go'&&!saved.stolen
  return true
}

function checkZone(life,s){
  if(s.nextZone>life.time&&abs(angle(s.yaw-s.zoneYaw))<.32)return
  const zone=s.zone=ridingZone(life.world,s)
  s.zoneYaw=s.yaw
  s.nextZone=life.time+.09
  if(zone.walking){
    if(!s.walking){
      s.side=1
      const x=s.x+.49*cos(s.yaw),z=s.z+.49*sin(s.yaw)
      if(hardObstacle(life,x,z,.27,s.ground)||carAt(life,{x,z,ground:s.ground},.26))s.side=-1
    }
    s.walkUntil=life.time+.36
    s.walking=true
  }else if(!(s.walkUntil>life.time))s.walking=false
  s.limit=s.walking?walkingPace:zone.limit
  s.crossing=zone.crossing
}
export function animate(life,s,dt,previous,turn){
  s.turn+=clamp(turn-s.turn,-2.3*dt,2.3*dt)
  s.lean+=clamp(-s.turn*clamp(s.speed*.126,0,isMotor(s)?1.37:.51)-s.lean,-1.87*dt,1.87*dt)
  s.footDown=clamp(s.footDown+(s.speed<.56?3.4:-4.3)*dt,0,1)
  if(s.kind==='bicycle'&&!s.walking&&s.speed>.24&&previous<=s.speed+.017)
    s.crank=(s.crank+min(9.4,s.speed*1.48)*dt)%(Math.PI*2)
  s.mount=clamp(s.mount+dt*(s.walking?-3.35:2.85),0,1)
  if(s.ground||s.grade||s.deckLift||s.rimGrade!=null||s.rider===life.player)cycleDeck(life.world,s)
  s.roll+=(previous+s.speed)*.5*dt
  if(abs(s.speed)<abs(previous)-.042)s.brakeUntil=life.time+.32
  s.braking=s.brakeUntil>life.time
  sync(s,s.rider)
}

// Only closing speed perpendicular to the actual bumper or side can
// unseat the rider. The patrol also needs the rider's own contribution:
// a parked motorbike struck by a patrol car has not rammed the patrol.
function vehicleContact(s,car,at,speed){
  const ux=sin(car.yaw),uz=-cos(car.yaw),dx=at.x-car.x,dz=at.z-car.z
  const a=dx*ux+dz*uz,b=dz*ux-dx*uz
  let front=abs(a)-vehicleLength(car)*.5,side=abs(b)-vehicleWidth(car)*.5
  if(front<=0&&side<=0){
    if(front>side)front=1
    else side=1
  }
  const len=Math.hypot(max(0,front),max(0,side))
  front=max(0,front)/len*(a<0?-1:1)
  side=max(0,side)/len*(b<0?-1:1)
  const nx=ux*front-uz*side,nz=uz*front+ux*side
  const approach=speed*(nz*cos(s.yaw)-nx*sin(s.yaw))
  const closing=max(0,approach+front*(car.speed||0)+side*(car.slide||0))
  return {closing,approach:max(0,approach)}
}

function crash(life,s,impact,car,other,at){
  const contact=car&&vehicleContact(s,car,at,impact)
  const v=contact?contact.closing:abs(impact)
  const p=s.rider,yaw=s.yaw
  const follow=car&&v<3.65?(car.speed||0)*cos(car.yaw-yaw):0
  s.speed=p.speed=clamp(follow*.938,min(0,impact),max(0,impact))
  s.braking=true;s.brakeUntil=life.time+.52
  if(v<3.65){
    sync(s,p)
    return v
  }
  if(car)crashReport(life,car,v,{hitCar:car,hitApproach:contact.approach})
  release(life,s,true)
  if(other&&other!==life.meeting?.person&&!other.ragdoll&&other.hp>0){
    other.hp=max(0,other.hp-v*2.7)
    other.gesture='down';other.down=life.time+1.6
    fall(other,sin(yaw),-cos(yaw),v,'car')
    crashReport(life,other,v,s,true)
  }
  life.hooks.knockdown?.(car||{yaw,x:s.x+.32*sin(yaw),z:s.z-.32*cos(yaw)},max(5.41,v)*(car?.speed<0?-1:1))
  life.hooks.damage?.(clamp(v*2.1,7,isMotor(s)?63:31))
  return v
}

function control(life,p,s,input,dt){
  const gas=clamp(Number(input.gas)||0,-1,1)
  const steer=clamp(Number(input.steer)||0,-1,1)
  const previous=s.speed
  const tuning=twoWheel[s.model],motor=isMotor(s)
  // Holding a brake applied while riding never starts a backwards
  // step. Release and press again, or use the dedicated reverse key.
  const stop=!!(input.handbrake||input.pedalStop)
  s.brakeHeld=gas<-.05&&(stop||previous>.02||s.brakeHeld)
  const brake=stop||s.brakeHeld
  const back=gas<-.05&&!brake
  const wet=roadWetness(life)
  // For a scooter rain affects grip and acceleration. Its motor can
  // still reach full speed on pavement regardless of where it was found.
  const sink=tyreLoad(life.world,s,dt)*(s.model==='trail'?.31:s.model==='enduro'?.45:s.model==='classic'?.83:1)
  const maxSpeed=tuning.limit*(s.kind==='scooter'?1:1-wet*(s.kind==='bicycle'?.072:.118))
  const limit=maxSpeed*(1-sink*((motor?.63:.45)+.105*wet))
  const traction=tuning.power*(1-wet*.15)*(1-.39*sink)*(motor?1-.44*previous/tuning.limit:1)
  const slowing=brake?tuning.brake*(input.handbrake?1.31:1)*(1-wet*.21)*(1-.37*sink):gas>.05?0:tuning.drag*(1+sink)
  const wanted=brake?0:max(0,gas)*limit
  if(back||previous<0){
    // Both feet can push a bike, one foot pushes a kick scooter.
    // Heavier motorcycles take longer to walk out of a tight space.
    const pace=(motor?.94:s.kind==='bicycle'?1.29:1.15)*(1-.27*sink-.1*wet)
    const target=back?gas*pace:0
    const accel=previous>target?(motor?1.64:2.48):brake||gas>.05?4.8:3.28
    s.speed=previous+clamp(target-previous,-accel*dt,accel*dt)
    if(abs(s.speed)<.00001)s.speed=0
  }else if(previous>wanted){
    s.speed=max(wanted,previous-max(slowing,previous>limit?6.7:gas>.05?2.36:0)*dt)
  }else s.speed=min(wanted,previous+traction*dt)
  s.pushing=clamp(s.pushing+(s.speed<0?4:-5)*dt,0,1)
  const rate=s.speed<0?s.speed*(motor?.57:.87):
    tuning.turn/(1+(motor?.147:.24)*s.speed)*(1-wet*.082)*(1-.28*sink)
  s.yaw=angle(s.yaw+dt*rate*steer)
  const step=s.speed*dt,dx=sin(s.yaw),dz=-cos(s.yaw)
  const q={x:s.x+step*dx,z:s.z+step*dz,ground:s.ground}
  const nose=(s.mount>.47?tuning.nose:.05)*(step<0?-1:1)
  const leading={x:q.x+nose*dx,z:q.z+nose*dz,ground:s.ground}
  const center=carAt(life,q,.32,s)
  const car=center||carAt(life,leading,motor?.34:.22,s)
  if(car&&(step!==0||abs(car.speed)>2.2))return crash(life,s,previous,car,null,center?q:leading)
  if(step!==0){
    const other=personAt(life,q,.74,p)||personAt(life,leading,.55,p)
    if(other||hardObstacle(life,q.x,q.z,.33,q.ground)||hardObstacle(life,leading.x,leading.z,.21,q.ground))
      return crash(life,s,previous,null,other)
    s.x=q.x;s.z=q.z;s.ground=life.world.floor?.(q.x,q.z,s.ground)||0
  }
  animate(life,s,dt,previous,steer*.36)
  return 0
}

export function rideScooter(life,p,input={},dt=1/30){
  const s=p?.scooter
  if(!s||s.rider!==p||!Number.isFinite(dt)||dt<=0)return 0
  if(p.ragdoll||p.down>life.time||p.car||p.passenger||p.hidden){
    release(life,s,!!p.ragdoll);return 0
  }
  if(s.handover)return 0
  if(s.walking||s.zone){
    s.walking=s.crossing=false
    s.zone=null;s.limit=twoWheel[s.model].limit
  }
  const steps=Math.max(1,Math.ceil(min(.25,dt)*Math.max(30,abs(s.speed)/.21)))
  let hit=0
  for(let i=0;i<steps&&s.rider&&!hit;i++)hit=control(life,p,s,input,min(.25,dt)/steps)
  return hit
}
export function updateZone(life,s){
  checkZone(life,s)
  return s.zone
}
