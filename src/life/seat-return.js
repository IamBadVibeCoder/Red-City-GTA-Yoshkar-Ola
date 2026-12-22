import {openDoor} from './door-room.js'
import {aisleRoute} from './aisle.js'
import {abs,angle,clamp,distance2,gap,yawTo} from './math.js'
import {walk,returnToPath} from './people.js'
import {chooseTarget} from './fare-doors.js'
import {canEnter} from './streaming.js'

// A passenger retains an actor while transferring or waiting for the
// driver to replace a damaged car. The mission owns the fare roster.
// pendingSeats prevents a seated copy of a person still on the street.
function pending(car,i,held){
  if(!car)return
  const bit=1<<i
  if(held&&!(car.pendingSeats&bit)){
    car.pendingSeats|=bit
    car.waitingPassengers=(car.waitingPassengers||0)+1
  }else if(!held&&car.pendingSeats&bit){
    car.pendingSeats&=~bit
    car.waitingPassengers=Math.max(0,(car.waitingPassengers||0)-1)
  }
}

export function closeLeaf(life,n,r){
  const c=r.car
  if(!c.pickupDoors||r.trapped)return
  if(life.driverSeat?.car===c&&life.driverSeat.key===r.key)return
  if(life.people.some(o=>o!==n&&o.ride?.car===c&&o.ride.key===r.key&&o.ride.progress>0))return
  c.pickupDoors[r.key]=0
}

export function resetFares(life){
  const g=life.fareWalk
  if(g?.target){
    g.target.waitForFares=0
    for(let i=0;i<g.people.length;i++)if(g.people[i])pending(g.target,i,false)
  }
  life.fareWalk=null
}

function finished(life,n,inside){
  const r=n.ride,g=life.fareWalk
  closeLeaf(life,n,r)
  n.ride=null
  n.speed=n.seated=n.crouch=0
  n.gesture='idle'
  if(inside)n.embarked=true
  else{
    n.rejoin=true
    n.noRide=life.time+18
    returnToPath(life,n)
  }
  if(g?.people[r.seat]===n){
    pending(g.target,r.seat,false)
    g.people[r.seat]=null
    if(!g.people.some(Boolean))resetFares(life)
  }
}

// Keep the pending seat while the passenger is still on the street.
// This also covers a start during a chase before the owner can wait.
export function waitAtKerb(life,n){
  const r=n.ride,c=r.car
  if(r.key!=null)closeLeaf(life,n,r)
  const g=life.fareWalk??={origin:c,target:c,people:[],reason:'pickup'}
  g.people[r.seat]=n
  g.target=c
  Object.assign(r,{entering:false,progress:0,rescue:true,part:'safe',waitUntil:life.time+1.12})
  n.gesture='wave'
  n.seated=n.speed=0
}

// A rider dropped off at a completed stop is an ordinary person. Only
// a passenger whose place is still reserved can interrupt the job.
export function reservedFare(life,n){
  const r=n.ride
  if(!r||r.driver)return false
  return r.rescue?life.fareWalk?.people[r.seat]===n:
    r.entering&&!r.car.civilianSeats&&r.seat<r.car.passengers
}

// A companion hears the shot, ducks briefly and hurries to safety.
// The crime report, if any, belongs to an independent witness.
export function injuredFare(life,n,dt){
  if(!reservedFare(life,n))return false
  const r=n.ride
  if(n.hp<=0){
    closeLeaf(life,n,r)
    n.seated=r.progress=0
    if(life.hooks.lostFare&&life.hooks.busy?.()){
      if(!life.fareLost){
        life.fareLost=true
        life.hooks.lostFare(r.seat,'Погиб пассажир')
      }
    }else if(r.rescue)finished(life,n,false)
    else n.ride=null
    return true
  }
  if(n.ragdoll||n.down>life.time){
    closeLeaf(life,n,r)
    n.seated=r.progress=0
    r.near=null
    r.injured=true
    r.start=life.time
    return true
  }
  if(r.injured){
    n.gesture='idle'
    r.injured=false
    if(r.rescue)r.part='safe'
  }
  const shot=life.shots
  if(shot&&shot.until>life.time&&r.heard!==shot.until&&distance2(shot,n)<27**2){
    r.heard=shot.until
    r.rush=life.time+1.74
    if(!r.car.callFor&&!(r.warned>life.time)&&r.progress<.3){
      life.voice(n,'danger',(n.variant>>1)&1)
      r.warned=life.time+4.8
    }
    if(!life.fareWalk?.target&&r.part==='safe'){
      r.danger=shot
      r.safeUntil=life.time+.84
    }
  }
  const cover=r.rush>life.time+1.26&&r.progress<.28
  if(cover||n.crouch>0)n.crouch=clamp((n.crouch||0)+dt*(cover?2.77:-3.24),0,.41)
  return false
}

// A stop can be confirmed in the same frame as the emergency. Never
// create a second person to step out of a seat that already emptied.
export function unseatFares(life,c,count){
  const g=life.fareWalk
  if(!g||c&&g.target!==c&&g.origin!==c)return 0
  let mask=0
  for(const [i,n] of g.people.entries()){
    if(!n||i<count)continue
    mask|=1<<i
    g.people[i]=null
    pending(g.target,i,false)
    const r=n.ride
    if(!r)continue
    // Let a half-completed step off the running board finish.
    if(r.part==='return'&&r.progress>0){
      r.part='out'
      r.entering=false
      r.departed=life.time
      r.startAt=r.progress
    }
    if(r.part!=='out')finished(life,n,false)
  }
  if(!g.people.some(Boolean))resetFares(life)
  return mask
}

export function seatFares(life,car){
  if(!car)return unseatFares(life,null,0)
  car.civilianSeats=false
  const g=life.fareWalk
  if(!g)return
  unseatFares(life,null,car.passengers||0)
  if(!life.fareWalk)return
  if(g.target&&g.target!==car)g.target.waitForFares=0
  g.target=car
  g.hold=2
  g.invited=life.time
  for(const [i,n] of g.people.entries()){
    if(!n)continue
    pending(car,i,true)
    if(n.ride?.part==='return'&&n.ride.car!==car){
      closeLeaf(life,n,n.ride)
      n.ride.part='safe'
      n.ride.progress=n.seated=0
    }
  }
}

export function waitForFares(life,p,dt){
  const g=life.fareWalk,c=g?.target
  if(!c||!g.hold){
    const cab=p.car
    if(cab?.waitForFares>0&&!p.ride?.hero){
      const safe=cab.pendingSeats&&!cab.fire&&!life.wanted&&abs(cab.speed)<=1.65
      cab.waitForFares=safe?Math.max(0,cab.waitForFares-dt):0
    }
    return
  }
  if(p.car!==c||abs(c.speed)>1.65||life.wanted||c.fire){
    g.hold=c.waitForFares=0
    return
  }
  if(p.ride?.hero)return
  const near=g.people.some(n=>n&&distance2(n,c)<10.3**2)
  if(near){
    g.hold=Math.max(0,g.hold-dt)
    c.waitForFares=g.hold
  }else if(life.time-g.invited>2.91)g.hold=c.waitForFares=0
}

// Keep a visible person on the pavement even if the driver leaves.
// The logical fare can take over once out of the street camera's reach.
export function offscreenReturn(life,n,player){
  const group=life.fareWalk
  if(!group||group.people[n.ride.seat]!==n)return false
  if(group.target){
    if(gap(group.target,n)<=31||!life.view||life.view.initial||!canEnter(life.view,n,true))return false
  }else if(gap(player,n)<=Math.max(145,life.peopleRange||0)+8)return false
  finished(life,n,true)
  return true
}

export function outsideSeat(life,n,player,dt){
  const r=n.ride,g=life.fareWalk
  const active=g?.people[r.seat]===n
  if(!active)return finished(life,n,false)
  if(offscreenReturn(life,n,player))return
  const c=g.target
  const awaiting=c?.parked&&!c.fire&&c.hp>0&&(c.owned||c.borrowed)&&!player.car
  const shifted=c&&r.part==='return'&&r.anchor&&
    (distance2(c,r.anchor)>.37**2||abs(angle(c.yaw-r.anchor.yaw))>.184)
  if(shifted){
    closeLeaf(life,n,r)
    r.part='safe'
    r.progress=n.seated=0
  }
  if(!c||abs(c.speed)>1.65||c!==player.car&&!awaiting){
    if(c&&c===player.car&&r.part==='return'&&r.progress>.4)return finished(life,n,true)
    if(r.part==='return'){
      closeLeaf(life,n,r)
      r.part='safe'
      r.progress=n.seated=0
    }
    if(r.safeUntil>life.time){
      const yaw=yawTo(r.danger,n)
      n.gesture='flee'
      walk(life,n,player,dt,yaw,3.54)
    }else{
      n.gesture=life.time<r.waitUntil?'wave':'idle'
      n.speed=0
      n.yaw+=clamp(angle(yawTo(n,player)-n.yaw),-dt*4,dt*4)
    }
    return
  }
  if(r.part!=='return'){
    if(r.retry>life.time)return
    const target=chooseTarget(life,c,r.seat,n)
    if(!target){r.retry=life.time+.36;return}
    Object.assign(r,target,{part:'return',car:c,entering:true,progress:0,start:life.time,near:null,trapped:false})
    r.anchor={x:c.x,z:c.z,yaw:c.yaw}
    n.avoidUntil=n.alarm=n.call=n.evadeUntil=0
    r.path=aisleRoute(life,n,r.door)
    r.check=life.time+.84
    r.distance=gap(n,r.door)
    c.pickupDoors??=[0,0,0,0]
  }
  const d=gap(n,r.door)
  if(d>.14&&!r.near){
    n.gesture='walk'
    if(life.time>=r.check){
      if(d>r.distance-.32){
        r.path=aisleRoute(life,n,r.door)
        n.avoidUntil=0
      }
      r.distance=d
      r.check=life.time+.818
    }
    while(r.path?.length&&gap(n,r.path[0])<.096)r.path.shift()
    const aim=r.path?.[0]||r.door
    walk(life,n,player,dt,yawTo(n,aim),Math.min(gap(n,aim)/dt,d>1.3?5.03:2.86))
    if(d<1.17)openDoor(life,c,r.key)
    if(life.time-r.start>5.47){
      // An obstruction has appeared in the aisle. Try another opening.
      closeLeaf(life,n,r)
      r.part='safe';r.retry=life.time+.19
    }
    return
  }
  n.speed=0
  n.gesture='idle'
  n.yaw=yawTo(n,c)
  r.near??=life.time
  openDoor(life,c,r.key)
  r.progress=clamp((life.time-r.near)/.773,0,1)
  n.seated=r.progress>.08?.47:0
  if(r.progress===1)finished(life,n,true)
}
