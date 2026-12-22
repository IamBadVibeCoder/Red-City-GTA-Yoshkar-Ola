import { abs, sin, cos, clamp, min, max, distance2, gap, point, angle, vehicleLength, reserved } from './math.js'
import { moveCar, canFit } from './traffic.js'
import { hurtCar } from '../vehicles/damage.js'
import { inspectDamage } from './inspection.js'
import { roadsidePeople, releasePeople } from './roadside.js'
import {driverReaction,holdCollision} from './road-anger.js'

// All participants are cars that are already moving in the simulation.
// Missions, the train and trolleybus, parked cars, pursuit units and the
// player's vehicles take precedence over this optional street interaction.
const civilian = c => !c.emergency && !c.police && !c.transit && !c.chase && !c.hired && !c.production && !reserved(c) && c.slot==null &&
  c.route && !c.route.freight && !c.parked && !c.manoeuvre && !c.uncrewed && c.variant<3 && c.hp>52
const blocked = life => life.emergency || life.wanted || life.pursuit || life.player?.hidden ||
  life.player?.passenger || life.hooks.busy?.()
const busy = life => life.pending || blocked(life)

export function resetRoads(life){
  if(life.roadEvent)finish(life,life.roadEvent)
  life.roadEvent=null
  life.nextRoad=life.time+33+(life.seed>>>4)%29
}

function finish(life,e){
  releasePeople(life,e)
  for(const c of e.cars){
    c.pullOff=false
    c.nextLook=c.wait=0
    if(!reserved(c)){c.brake=false;c.turn=0;c.hazard=life.roadDriver?.c===c?1:0}
  }
  life.roadEvent=null
  life.nextRoad=life.time+(e.at?146+((life.seed>>>4)%92):10)
}

function shoulder(life,a,b){
  const lane=life.world.nearest(a.x,a.z,7)
  if(!lane)return null
  const {s,t}=lane,r=s.r
  if(r.width<10.9||r.bridge||r.passage||
    !['primary','secondary','tertiary','residential'].includes(r.type))return null
  const dir=s.dx*sin(a.yaw)-s.dz*cos(a.yaw)>0?1:-1
  const ux=dir*s.dx,uz=dir*s.dz,yaw=Math.atan2(ux,-uz)
  if(abs(angle(yaw-a.yaw))>.115||abs(angle(yaw-b.yaw))>.14)return null
  const room=17+a.speed*.46
  // Leave the entire manoeuvre on this single link, clear of driveways.
  if((dir>0?t:s.len-t)<gap(a,b)+2.4||(dir>0?s.len-t:t)<room+12)return null
  const right=min(5.52,r.width/2-1.11)
  const stop=point(s,t+room*dir,right*dir)
  const depth=gap(stop,life.player)
  if(depth<11||depth>81)return null
  const along=q=>(stop.x-q.x)*ux+(stop.z-q.z)*uz
  const across=q=>(q.x-stop.x)*uz-(q.z-stop.z)*ux // distance to the left
  if(along(life.player)>-5&&along(life.player)<along(b)+7&&abs(across(life.player))<right+.3)return null
  for(const field of ['stops','lights','crossings']){
    for(const q of life.world.near(stop.x,stop.z,21,field)){
      if(distance2(q,stop)<19**2)return null
    }
  }
  for(const c of life.cars){
    if(c===a||c===b)continue
    if(c.transit&&distance2(c,stop)<54**2)return null
    const d=along(c),side=across(c)
    if(d>-6&&d<along(b)+5&&side>-2.25&&side<right+1)return null
  }
  for(const n of life.people)if(along(n)>-3&&along(n)<along(b)+4&&abs(across(n)-2)<3.22)return null
  for(let f=-10;f<=3;f+=2){
    const p={x:stop.x+f*ux,z:stop.z+f*uz}
    if(!canFit(life.world,a,p,yaw)||life.world.blocked(p.x+uz*1.65,p.z-ux*1.65,.43))return null
  }
  return {s,dir,stop,yaw,right,ux,uz,along,across}
}

// Only in close flowing traffic. The first driver brakes and pulls over.
// A following driver reacts too late and catches the bumper at low speed.
function findPair(life){
  const list=life.cars.filter(c=>civilian(c)&&c.speed>4.1&&c.speed<14.8&&distance2(c,life.player)<96**2)
  for(const a of list)for(const b of list){
    if(a===b||distance2(a,b)>24**2||abs(angle(a.yaw-b.yaw))>.14)continue
    const dx=a.x-b.x,dz=a.z-b.z
    if(dx*sin(a.yaw)-dz*cos(a.yaw)<7.8||abs(dx*cos(a.yaw)+dz*sin(a.yaw))>1.16)continue
    const e=shoulder(life,a,b)
    if(!e)continue
    a.pullOff=b.pullOff=true
    const contact=(vehicleLength(a)+vehicleLength(b))*.5
    life.roadEvent={...e,cars:[a,b],begin:life.time,contact,actors:[]}
    return
  }
}

function rollAside(life,e,c,dt,back){
  const remain=e.along(c)-(back?e.contact:0)
  const v=back?2.45:0
  const goal=Math.sqrt(v*v+2*max(0,remain)*(back?3.48:4.83))
  const speed=clamp(min(11.5,goal),max(0,c.speed-7.5*dt),c.speed+dt*2.08)
  const ahead=clamp(remain*.42,2.52,10)
  const heading=e.yaw+clamp(Math.atan2(e.across(c),ahead),-.42,.42)
  const yawRate=clamp(angle(heading-c.yaw)*6,-.62,.62)
  c.turn=1
  if(!back&&remain<.14){
    c.speed=0
    c.brake=true
    return true
  }
  // Permit contact only when the lead car is nearly stationary and
  // aligned. A pedestrian or another vehicle can interrupt the approach.
  if(back&&e.along(c)-e.along(e.cars[0])-e.contact<max(.18,dt*speed+.09)){
    if(e.cars[0].speed>1.1||speed>4.8||abs(e.across(c))>.38)return false
    const a=e.cars[0]
    hurtCar(a,c.x,c.z,3.8,'crash')
    hurtCar(c,a.x,a.z,5.2,'crash')
    for(const car of e.cars){
      car.speed=car.turn=0
      car.hazard=1
      car.brake=true
    }
    e.at=life.time
    if(distance2(c,life.player)<28**2)life.hooks.roadNoise?.(a,c)
    return true
  }
  return moveCar(life,c,life.player,dt,speed,yawRate)
}

export function tickRoads(life,dt){
  const e=life.roadEvent
  if(!e){
    if(life.time<life.nextRoad)return
    life.nextRoad=life.time+1.52
    if(!busy(life))findPair(life)
    return
  }
  if(e.user)return response(life,e,dt)
  if(e.cars.some(c=>reserved(c)||c.hp<32||!life.cars.includes(c)) ||
     distance2(e.stop,life.player)>123**2)return finish(life,e)
  const abort=busy(life)||life.cars.some(c=>c.transit&&distance2(c,e.stop)<32**2)
  if(!e.at){
    if(abort||life.time-e.begin>9.2||!rollAside(life,e,e.cars[0],dt,false)||
       !rollAside(life,e,e.cars[1],dt,true))finish(life,e)
    return
  }
  const elapsed=life.time-e.at
  if(abort||elapsed>7.7)e.returning=true
  if(roadsidePeople(life,e,dt,elapsed)||elapsed>12.7)finish(life,e)
}

// Called by the player's physical contact solver. Incoming traffic cannot
// start a hit-and-run report against a car that was barely moving.
export function struck(life,car,closing,approach){
  const prior=life.roadEvent
  if(prior&&(!prior.user||prior.cars[0]!==car))return
  const reply=driverReaction(life,car,closing,approach)
  if(!reply)return
  if(prior)finish(life,prior)
  if(reply.mode==='continue')return
  life.roadEvent={...reply,cars:[car],at:life.time,user:true,check:reply.mode==='settle',actors:[],
    stop:{x:car.x,z:car.z},settled:0}
  car.pullOff=true
  car.hazard=1
}

function response(life,e,dt){
  const [c]=e.cars,p=life.player
  if(!civilian(c)||!life.cars.includes(c))return finish(life,e)
  const release=!c.pullOff||life.cars.some(q=>q.transit&&distance2(q,c)<19**2)
  if(e.mode!=='settle'){
    if(release||!holdCollision(life,e,dt))return finish(life,e)
    if(c.speed>0)moveCar(life,c,p,dt,max(0,c.speed-dt*7.2),0)
    c.brake=true
    return
  }
  if(blocked(life)||e.check&&life.pending)return finish(life,e)
  const elapsed=life.time-e.at
  if(e.check){
    const d=gap(e.stop,p)
    if(d<15&&abs(p.speed||0)<1.9)e.settled+=dt
    else e.settled=0
    if(e.settled>1.17){
      if(!(life.time-life.warnedAt<105)&&!inspectDamage(life,c,'minor'))life.hooks.notify?.('Водители договорились · Можно ехать')
      e.check=false
    }else if(d>22||elapsed>5.2){
      finish(life,e)
      return
    }
  }
  // Keep the hold short and release the lane if a trolleybus approaches.
  if(release||elapsed>1.75&&!e.check||elapsed>2.8){
    c.pullOff=false
    c.nextLook=0
    if(!e.check)finish(life,e)
    return
  }
  if(c.speed>0)moveCar(life,c,p,dt,max(0,c.speed-dt*7.2),0)
  c.brake=true
}
