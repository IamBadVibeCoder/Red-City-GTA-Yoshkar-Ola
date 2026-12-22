import {inviteCustomer,endCustomer} from './customer.js'
import {aisleRoute} from './aisle.js'
import {fareAt} from '../fares.js'
import {clamp,abs,gap,distance2,yawTo} from './math.js'
import {openDoor} from './door-room.js'
import {approachPoint,chooseTarget,seatDoors} from './fare-doors.js'
import {closeLeaf,waitAtKerb} from './seat-return.js'
import {besideRoad,returnToPath,walk} from './people.js'
export {doorPoint} from './door-room.js'

function passenger(life,car,seat,target,entering,roster){
  const at=entering?approachPoint(life,car,seat,target):target?.door||car
  if(!at)return
  const {variant,appearance}=fareAt(roster,seat)
  const p=besideRoad(life,at,variant)
  if(appearance)p.appearance=appearance
  Object.assign(p,{x:at.x,z:at.z,ground:life.world.walkSpan?.(at.x,at.z)||0,yaw:entering?yawTo(at,car):yawTo(car,at),nextChat:life.time+12})
  life.people.push(p)
  return p
}

function finish(life,n) {
  const {car,entering}=n.ride
  if (entering) {
    car.pendingSeats&=~(1<<n.ride.seat)
    car.waitingPassengers=Math.max(0,car.waitingPassengers-1)
    if(!car.pendingSeats)car.waitForFares=0
    n.embarked=true
  }else{
    n.gesture='idle'
    returnToPath(life,n)
  }
  closeLeaf(life,n,n.ride)
  n.ride=null
  n.crouch=n.y=n.seated=0
}

// Cancelling a stop while someone is reaching for the door keeps the
// existing actor. A half-completed step is reversible, even in a dialogue.
function previousRiders(life,car){
  let skip=0
  for(const n of life.people){
    const r=n.ride
    if(r?.car!==car||r.driver||r.rescue||!r.entering)continue
    if(r.seat<car.passengers){
      car.waitingPassengers++
      car.pendingSeats|=1<<r.seat
      continue
    }
    skip|=1<<r.seat
    r.entering=false
    if(!r.progress)finish(life,n)
    else Object.assign(r,{start:life.time,near:life.time,startAt:r.progress})
  }
  return skip
}

// Game state changes immediately so a checkpoint in the ensuing dialogue
// records the correct fare. Visual boarding is local to the stopped car.
export function taxiStop(life,car,count,fares,skip=0){
  if (!car || car.transit || !Number.isFinite(count)) return false
  const old=car.fares
  const before=car.passengers||0
  const reserved=!before&&count>0&&life.customer&&!life.customer.car
  const pickup=reserved?inviteCustomer(life,car):null
  if(reserved&&!pickup)return false
  car.passengers=clamp(Math.round(count),0,3)
  car.fares=fares||old?.slice(0,car.passengers)
  car.pickupDoors??=[0,0,0,0]
  car.waitingPassengers=car.pendingSeats=0
  skip|=previousRiders(life,car)
  if(!car.passengers&&life.customer?.car===car)endCustomer(life)
  const entering=car.passengers>before
  const limit=Math.max(before,car.passengers)
  for(let seat=Math.min(before,car.passengers);seat<limit;seat++){
    if(skip&1<<seat)continue
    const client=seat===0?pickup:null
    const target=client?.target||chooseTarget(life,car,seat)
    const n=client?.n||passenger(life,car,seat,target,entering,entering?car.fares:old)
    if(!n)continue
    const r=n.ride={car,entering,...target,start:life.time,seat,progress:entering?0:1}
    if(client)Object.assign(r,{booked:true,path:client.path,limit:client.hold+.8,recheck:life.time+.84})
    if(entering){
      car.waitingPassengers++
      car.pendingSeats|=1<<seat
      if(!target)waitAtKerb(life,n)
    }else{
      n.seated=.47
      if(target)openDoor(life,car,target.key)
      else Object.assign(r,{rescue:true,part:'out',trapped:true,key:seatDoors[seat],
        reason:'change',startAt:1,departed:life.time,danger:{x:car.x,z:car.z}})
    }
  }
  if(before>car.passengers&&!life.wanted&&!car.fire){
    // Give people leaving the first step before accelerating again.
    car.holdExit=Math.max(car.holdExit||0,.845)
    car.speed=0
  }
  car.waitForFares=car.pendingSeats&&!life.wanted&&!car.fire?(pickup?.hold??2):0
  return true
}

export function boardingTaxi(life,n,player,dt) {
  const r=n.ride
  const {car,key,door,entering,start}=r
  // A driver who steps out at the same stop need not interrupt the
  // other doors. If the car leaves early the passenger stays visible.
  const leaving=car!==player.car&&!car.parked||abs(car.speed)>1.65
  const shared=entering&&r.near==null&&(life.driverSeat?.car===car&&life.driverSeat.key===key||
    !player.car&&distance2(player,door)<.77**2)
  if(entering&&n.hp>0&&car.hp>0&&r.progress<.43&&(leaving||shared||life.time-start>(r.limit??3.74))){
    waitAtKerb(life,n)
    return true
  }
  if(leaving||n.hp<=0||car.hp<=0||life.time-start>(r.limit??4.5)){
    finish(life,n)
    return n.embarked
  }
  const d=gap(n,door)
  if(entering&&d>.139&&r.near==null){
    n.gesture='walk'
    let aim=door
    if(r.booked){
      if(life.time>=r.recheck){
        if(r.last!=null&&d>r.last-.31){
          r.path=aisleRoute(life,n,door)
          n.avoidUntil=0
        }
        r.last=d
        r.recheck=life.time+.78
      }
      while(r.path?.length&&gap(n,r.path[0])<.082)r.path.shift()
      aim=r.path?.[0]||door
    }
    const pace=r.rush>life.time?4.16:life.wanted?3.29:r.booked&&d>2.05?3.22:2.144
    walk(life,n,player,dt,yawTo(n,aim),Math.min(pace,gap(n,aim)/dt))
    if(d<1.14)openDoor(life,car,key)
    return true
  }
  r.near??=life.time
  const elapsed=life.time-r.near
  openDoor(life,car,key)
  n.yaw=entering?yawTo(n,car):yawTo(car,n)
  const from=r.startAt??1
  const delay=r.startAt==null?.238:0
  r.progress=entering?clamp(elapsed/.946,0,1):clamp(from-(elapsed-delay)/.681,0,from)
  n.seated=r.progress>.08?.47:0
  n.gesture='idle'
  n.speed=0
  if(entering?r.progress>=1:r.progress<=0)finish(life,n)
  return true
}

// Dialogue freezes traffic, clocks and danger. Give riders a local clock so
// opening a choice while someone walks up to a door cannot freeze that pose.
export function boardingDuringLine(life,p,dt){
  if(!p.car)return
  if(p.car.holdExit>0)p.car.holdExit=Math.max(0,p.car.holdExit-dt)
  for(let i=life.people.length-1;i>=0;i--){
    const n=life.people[i],r=n.ride
    if(r?.rescue){
      life.continueExit(n,p,dt)
      if(n.embarked)life.people.splice(i,1)
      continue
    }
    if(!r||r.driver||r.car!==p.car)continue
    r.start-=dt
    if(r.near!=null)r.near-=dt
    boardingTaxi(life,n,p,dt)
    if(n.embarked)life.people.splice(i,1)
  }
}
