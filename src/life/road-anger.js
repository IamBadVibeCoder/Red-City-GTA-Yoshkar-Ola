import {abs,clamp,clear,cos,distance2,reserved,sin,vehicleLength,vehicleWidth} from './math.js'
import {driverDoor,exitDriver,approachCar} from './motorists.js'
import {driverVariant} from './fleet.js'
import {confrontDriver} from './confrontation.js'

// The temperament belongs to the existing driver. Never advance the
// simulation's random stream just to select a reaction to a collision.
function temperament(c){
  const pace=clamp(((c.style??.97)-.84)/.27,0,1)
  return .8*(c.priority??.5)+.2*pace
}
const urgent=life=>life.hooks.urgent?.()??life.hooks.busy?.()
const protectedScene=life=>urgent(life)||life.emergency||life.wanted||life.pursuit||
  life.inspection||life.pending||life.player.hidden||life.player.passenger

function danger(life,c){
  const p=life.player,shot=life.shots
  return c.fire||c.evacuate||c.panicStop||c.hp<38||
    life.firedAt!=null&&life.time-life.firedAt<3.2||
    shot?.until>life.time&&distance2(shot,c)<28**2||
    p.armed&&!p.car&&!p.hidden&&distance2(p,c)<17**2&&clear(life.world,c,p)
}

function leave(life,c){
  // The driver only accelerates into available space. Lane following,
  // pedestrian avoidance, lights and speed limits still run as usual.
  c.escapeUntil=life.time+5.7
  c.nextLook=0
}

function complain(life,c,state){
  const id=driverVariant(c)
  const speaker={voiceCar:c,x:c.x,z:c.z,gender:id%2?'f':'m'}
  if(life.voice(speaker,'traffic',state.temper>.56?1:0)){
    c.cabinCall=-1
    c.callClip=speaker.speechClip
    c.callFor=1.48
  }else if(life.hooks.roadHorn&&distance2(c,life.player)<16**2)life.hooks.roadHorn()
}

export function driverReaction(life,c,impact,approach){
  if(!(impact>=3.65&&approach>=3.1&&approach>=impact*.32)||!life.player?.car||
      c===life.player.car||!c.route||reserved(c)||c.borrowed||c.parked||c.uncrewed||
      c.hired||c.police||c.transit||c.production||c.chase||c.emergency||c.bike||
      c.driverTrip||c.parkingMove||c.slot!=null||c.manoeuvre||c.fire||c.hp<=0)return
  const now=life.time
  const memory=life.roadReactions??={contacts:new WeakMap(),soundAt:0,doorAt:0}
  const last=memory.contacts.get(c)
  // Ignore contact solver chatter and one prolonged push. Only a
  // separate blow from the same vehicle escalates an argument.
  if(last&&now-last.touch<.85){last.touch=now;return}
  const hits=last&&last.car===life.player.car&&now-last.at<16?last.hits+1:1
  const temper=temperament(c)
  const event={at:now,touch:now,hits,impact,temper,car:life.player.car}
  memory.contacts.set(c,event)
  c.flinch=Math.max(c.flinch||0,Math.min(1,impact*.072))
  const threat=danger(life,c)
  const scared=threat||impact>=16.5||temper<.18
  if(!scared&&now>=memory.soundAt&&(!last||now-last.sound>=9)){
    complain(life,c,event)
    memory.soundAt=now+4.8
    event.sound=now
  }else event.sound=last?.sound??-Infinity
  if(protectedScene(life)||c.route.freight||c.hp<=52)return {mode:'continue'}
  // Preserve the existing low-speed, non-criminal settlement. A second
  // ram can change the motorist's mind before the first hold expires.
  if(!threat&&hits===1&&impact>=4.5&&impact<8.5&&!life.hooks.busy?.()&&
     (impact<5.6||temper>=.36&&temper<.62))return {mode:'settle'}
  if(!c.passengers&&!scared&&!life.roadDriver&&now>=memory.doorAt&&
     (hits>1&&temper>=.43||impact>=5.6&&temper>=.62))return {...event,mode:'argue'}
  if(scared||impact>8&&temper<.36){
    if(impact<14&&hits===1&&!threat)return {mode:'freeze'}
    leave(life,c)
  }else if(impact>=5.6||hits>1)leave(life,c)
  return {mode:'continue'}
}

// Check the driver's side both now and when the driver would be stepping
// into the next lane. Include a vehicle reversing into the same space.
function safeDoor(life,c,n){
  const target=driverDoor(life,c,n)
  if(!target)return
  const {door}=target
  if(life.world.wet?.(door.x,door.z)||life.world.rail?.(door.x,door.z,.7))return
  for(const other of life.cars){
    if(other===c||Math.abs((other.ground||0)-(c.ground||0))>2.65)continue
    const ux=sin(other.yaw),uz=-cos(other.yaw)
    const x=door.x-other.x,z=door.z-other.z
    if(abs(x*uz-z*ux)>vehicleWidth(other)*.5+.68)continue
    const ahead=x*ux+z*uz,travel=(other.speed||0)*1.78
    if(abs(ahead-clamp(ahead,Math.min(0,travel),Math.max(0,travel)))<vehicleLength(other)*.5+.81)return
  }
  return target
}

export function holdCollision(life,e,dt){
  const c=e.cars[0],p=life.player
  if(danger(life,c)){
    leave(life,c)
    return false
  }
  if(protectedScene(life)||distance2(c,p)>18**2)return false
  if(e.mode==='freeze'){
    if(life.time-e.at<1.6)return true
    leave(life,c)
    return false
  }
  if(life.time-e.at>3.7||c.passengers||Math.abs(c.ground||0)>.3)return false
  if(abs(c.speed)>.12||abs(p.speed||0)>1.65){e.settled=0;return true}
  e.settled+=dt
  if(e.settled<.56)return true
  const road=life.world.nearest(c.x,c.z,6)?.s.r
  if(!road||road.bridge||road.passage||life.world.rail?.(c.x,c.z,3))return false
  if(!safeDoor(life,c))return true
  c.speed=0
  const n=exitDriver(life,c)
  if(!n)return true
  c.parked=true
  n.driverTemper=e.temper
  n.angryCollision={hits:e.hits,impact:e.impact}
  life.roadDriver={c,n,until:life.time+23}
  life.roadReactions.doorAt=life.time+18
  return false
}

// Reuse the normal door, seat and walk animations. After a peaceful
// encounter the same person can return to the same car and route.
export function tickMotorist(life){
  const {c,n,until,ready,returning}=life.roadDriver
  if(returning&&!n.ride&&!c.uncrewed)c.hazard=0
  if(reserved(c)||c.borrowed||c.hp<=0||c.fire||!life.cars.includes(c)||
      !life.people.includes(n)||n.hp<=0||life.time>until&&!n.ride){
    if(!reserved(c)&&!c.borrowed&&c.uncrewed)c.route=null
    life.roadDriver=null
    return
  }
  if(n.ride)return
  if(returning){
    if(c.uncrewed)c.route=null
    life.roadDriver=null
    return
  }
  if(!ready){
    life.roadDriver.ready=true
    if(!protectedScene(life)&&!danger(life,c)&&distance2(n,life.player)<14**2){
      confrontDriver(life,n,life.player)
      return
    }
  }
  if(n.confront||n.alarm>life.time||n.evadeUntil>life.time||n.call>life.time||
     n.down>life.time||n.ragdoll||danger(life,c)||life.wanted||distance2(n,c)>9**2)return
  const spot=safeDoor(life,c,n)
  if(!spot||!clear(life.world,n,spot.door,.37))return
  approachCar(life,c,n,spot)
  life.roadDriver.returning=true
}
