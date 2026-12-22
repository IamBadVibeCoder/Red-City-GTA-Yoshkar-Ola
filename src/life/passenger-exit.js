import {fareAt} from '../fares.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {driverVariant} from './fleet.js'
import {abs,clamp,cos,distance2,sin,yawTo} from './math.js'
import {doorPoint,openDoor} from './door-room.js'
import {landing} from './car-access.js'
import {closeLeaf,offscreenReturn,outsideSeat,resetFares} from './seat-return.js'
import {besideRoad,returnToPath} from './people.js'

import {seatDoors} from './fare-doors.js'
function busyLane(life,c,at){
  for(const o of life.cars){
    if(c===o||o.parked||o.speed<2.1||distance2(o,at)>26*26)continue
    const dx=at.x-o.x,dz=at.z-o.z
    const along=sin(o.yaw)*dx-cos(o.yaw)*dz
    if(along>0&&along<o.speed*1.14+3.3&&abs(cos(o.yaw)*dx+sin(o.yaw)*dz)<1.61)return true
  }
  return false
}

function escapeDoor(life,c,seat,n){
  const main=seat<0?0:seatDoors[seat]
  for(const key of heavyFor(c)?[main,main^1]:[main,main^2,main^1,main^3]){
    if(life.driverSeat?.car===c&&life.driverSeat.key===key)continue
    if(c.driverTrip?.key===key)continue
    if(life.people.some(o=>o!==n&&o.ride?.car===c&&o.ride.key===key&&o.ride.progress>0&&!o.ride.trapped))continue
    for(const reach of [.717,.48,1.012]){
      const door=doorPoint(c,key,reach)
      const p=life.driverSeat?.pose||life.player
      if(p&&!p.car&&distance2(door,p)<.73**2||!landing(life,door,.319,n)||busyLane(life,c,door))continue
      return {key,door}
    }
  }
}

function passenger(life,c,spot,seat){
  const identity=seat<0?{variant:driverVariant(c)}:fareAt(c.fares,seat)
  const n=besideRoad(life,c,identity.variant)
  Object.assign(n,identity,spot,{ground:life.world.walkSpan?.(spot.x,spot.z)||0,nextChat:life.time+13,noRide:life.time+20})
  life.people.push(n)
  return n
}

// A blocked occupant waits inside. All feasible doors are reconsidered
// as traffic goes past or another passenger clears an opening.
function leave(life,c,seat,reason,carry){
  const existing=life.people.find(n=>n.ride?.car===c&&n.ride.seat===seat&&n.ride.entering)
  const key=seat<0?0:seatDoors[seat]
  const target=escapeDoor(life,c,seat,existing)
  const n=existing||passenger(life,c,target?.door||c,seat)
  if(!n)return
  const startAt=n.ride?.progress??1
  if(n.ride)closeLeaf(life,n,n.ride)
  c.pickupDoors??=[0,0,0,0]
  n.ride={car:c,seat,key:target?.key??key,door:target?.door,entering:false,
    progress:startAt,startAt,departed:life.time,reason,part:'out',rescue:true,
    danger:{x:c.x,z:c.z},driver:seat<0,trapped:!target}
  if(target&&startAt){
    Object.assign(n,target.door)
    openDoor(life,c,target.key)
  }
  if(carry)carry.people[seat]=n
  n.speed=0
  n.gesture='idle'
  n.seated=startAt>.08?.47:0
  n.yaw=yawTo(c,n)
  return n
}

export function emptySeats(life,c,reason,driver=false){
  const count=Math.min(heavyFor(c)?1:3,c.passengers||0)
  const carry=count&&!c.civilianSeats&&reason!=='theft'
  if(!count&&!driver)return
  let group
  if(carry){
    // A replacement can itself be hit before the transfer ends.
    group=life.fareWalk
    if(group)resetFares(life)
    group=life.fareWalk={origin:c,people:group?.people||[],reason}
  }
  if(driver){
    leave(life,c,-1,reason)
    c.parked=c.uncrewed=true
    c.route=c.manoeuvre=null
    c.speed=c.turn=0
    c.hazard=1
  }
  let alert
  for(let i=0;i<count;i++){
    const waiting=group?.people[i]
    if(waiting?.ride){
      const r=waiting.ride
      if(r.part==='return'&&r.progress>0){
        r.part='out'
        r.entering=false
        r.departed=life.time
        r.startAt=r.progress
        r.danger={x:c.x,z:c.z}
        r.reason=reason
      }
      continue
    }
    const n=leave(life,c,i,reason,group)
    alert??=n
  }
  c.pendingSeats=c.waitingPassengers=c.passengers=0
  c.fares=[]
  c.civilianSeats=false
  if(carry&&reason!=='change')life.hooks.evacuate?.(c)
  if(group&&!group.people.some(Boolean))resetFares(life)
  if(alert&&reason!=='change'){
    const event=reason==='theft'?'rideThreat':'getOut'
    life.voice(alert,event,(alert.variant>>1)&1)
  }
}

export function transferFrom(life,next){
  if(life.fareWalk)return
  const old=life.cars.find(c=>c!==next&&(c.owned||c.borrowed)&&c.passengers&&!c.civilianSeats&&!c.transit)
  if(old)emptySeats(life,old,'change')
}

export function stepExit(life,n,player,dt){
  const r=n.ride,c=r.car
  if(n.hp<=0||n.ragdoll){
    closeLeaf(life,n,r)
    n.ride=null;n.seated=0
    if(life.fareWalk?.people[r.seat]===n)life.fareWalk.people[r.seat]=null
    return false
  }
  if(r.part!=='out'){
    outsideSeat(life,n,player,dt)
    return true
  }
  if(r.trapped&&r.progress>0){
    // If the car moves before a door clears the rider stays seated
    // until the next stop. Keep the stream position with the car.
    n.x=c.x;n.z=c.z;n.yaw=c.yaw
    if(offscreenReturn(life,n,player))return true
    if(abs(c.speed)>1.05||r.retry>life.time)return true
    const target=escapeDoor(life,c,r.seat,n)
    if(!target){r.retry=life.time+.32;return true}
    Object.assign(r,target,{trapped:false,departed:life.time})
    Object.assign(n,r.door)
    n.yaw=yawTo(c,n)
  }
  const calm=r.reason==='change'
  if(r.progress>0){
    openDoor(life,c,r.key)
    const elapsed=life.time-r.departed-(calm?.194:.109)-Math.max(0,r.seat)*.07
    r.progress=clamp(r.startAt-elapsed/(calm?.64:.499),0,r.startAt)
    if(abs(c.speed)>1.89)r.progress=0
    n.seated=r.progress>.08?.47:0
    if(r.progress>0)return true
  }
  closeLeaf(life,n,r)
  n.seated=n.speed=0
  r.part='safe'
  if(life.fareWalk?.people[r.seat]===n){
    r.safeUntil=life.time+(calm?0:1.04+r.seat*.117)
    r.waitUntil=r.safeUntil+1.39
  }else{
    n.ride=null
    n.rejoin=true
    if(n.call>life.time)n.gesture='call'
    else if(!calm){
      n.gesture='flee'
      n.alarm=life.time+2.9
      n.threat=r.danger
    }
    returnToPath(life,n)
  }
  return true
}
