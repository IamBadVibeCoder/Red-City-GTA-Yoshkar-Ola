import {heavyFor} from '../vehicles/heavy-spec.js'
import {openDoor} from './door-room.js'
import { sin, cos, abs, clamp, gap, yawTo, vehicleLength, vehicleWidth, insideCar } from './math.js'
import { active, inService } from './perception.js'
import { walk, returnToPath } from './people.js'
import { driveable, linkCar } from './traffic.js'
import {riverStep} from './river-pursuit.js'
import { stationAim } from './overpass.js'

function local(c,side,along){
  return {
    x:c.x+side*cos(c.yaw)+along*sin(c.yaw),
    z:c.z+side*sin(c.yaw)-along*cos(c.yaw)
  }
}

export function patrolDoor(car,sign){
  const heavy=heavyFor(car)
  const front=heavy?-heavy.eye[2]-.364:car.variant===2?.94:-.18
  return {...local(car,(heavy?heavy.width*.5+.73:1.66)*sign,front),key:sign<0?0:1}
}

function swing(life,p,open){
  const car=p.patrol
  if(!car||p.key==null)return
  if(open)openDoor(life,car,p.key)
  else if(car.pickupDoors)car.pickupDoors[p.key]=0
}

export function dismount(life,p,key){
  p.key=key
  p.exitUntil=life.time+.51
  // A single inspector can leave a partner in the parked car. Both
  // dismounts of a two-person search may occur in the same time step.
  const car=p.patrol
  if(car.pair&&!(life.people||[]).some(n=>n!==p&&n.patrol===car&&active(n)))car.policeAboard=3
  car.policeAboard=(car.policeAboard||0)&~(1<<key)
  swing(life,p,true)
}

export function exiting(life,p){
  if(!p.exitUntil)return false
  if(life.time>=p.exitUntil||!active(p)||!inService(p.patrol)){
    swing(life,p,false)
    p.exitUntil=p.y=0
    return false
  }
  p.y=-.21*clamp((p.exitUntil-life.time-.14)/.37,0,1)
  p.speed=0
  p.gesture='idle'
  return true
}

function abandon(p,life){
  swing(life,p,false)
  p.enterAt=p.y=0
  p.patrol=null
  p.returning=false
  returnToPath(life,p)
  return false
}

function aroundChassis(life,p,car,side,along,sign,door){
  let target=stationAim(life.world,p,riverStep(life.world,p,door))
  // A scooter rider can leave just enough room along a parked car.
  // Turning back towards the bumper at an arbitrary 1.36 m threshold
  // would trap the returning officer between them.
  const limit=life.wanted?1.36:vehicleWidth(car)*.5+.334
  if(target===door&&side*sign<limit){
    const tip=vehicleLength(car)*.5+.54
    const across=side*sign<0&&abs(along)<tip-.18?-1:1
    target=local(car,across*sign*1.72,along<0?-tip:tip)
  }
  return target
}

export function approachDriver(life,n,car,wait=false){
  const dx=n.x-car.x,dz=n.z-car.z
  const side=dx*cos(car.yaw)+dz*sin(car.yaw)
  const along=dx*sin(car.yaw)-dz*cos(car.yaw)
  const first=abs(side)>.22?Math.sign(side):(n.rank||0)%2?1:-1
  for(const sign of [first,-first]){
    const door=patrolDoor(car,sign)
    if(life.world.blocked(door.x,door.z,.34)||
       life.cars.some(c=>c!==car&&(!wait||abs(c.speed)<.5)&&insideCar(door,c,.36)))continue
    return aroundChassis(life,n,car,side,along,sign,door)
  }
  return null
}

export function atDriver(p,car){
  return gap(p,patrolDoor(car,-1))<1.26||gap(p,patrolDoor(car,1))<1.26
}

// Return by the same opening in the guardrail. A direct approach to
// the door can otherwise leave an inspector on the wrong side of a fence.
// Re-check all obstacles on every step, then abandon the remembered path
// if a vehicle has moved, a chase has started or the way is no longer open.
function retrace(life,p,player,dt){
  const q=p.doorSteps
  if(life.wanted||life.time>=q.expires||gap(q.points[0],p.patrol)>2.17)return false
  while(q.points.length>1&&gap(q.points.at(-1),p)<.062){
    q.points.pop()
    q.stuck=0
  }
  const aim=q.points.at(-1),d=gap(p,aim)
  if(q.points.length===1&&d<.35||d>1.3)return false
  p.gesture='walk'
  if(q.stuck<.113)p.avoidUntil=0
  walk(life,p,player,dt,yawTo(p,aim),Math.min(1.62,d/dt))
  q.stuck+=dt
  return q.stuck<.96
}

// Respect both ends of a parked vehicle. Reaching the bumper or walking
// directly above the roof on the station footbridge is not boarding.
export function returnOfficer(life,p,player,dt){
  const car=p.patrol
  if(!car||!life.cars.includes(car)||car.hp<=0||!inService(car)||!car.uncrewed)return abandon(p,life)
  if(p.doorSteps){
    if(retrace(life,p,player,dt))return true
    p.doorSteps=null
  }
  const dx=p.x-car.x,dz=p.z-car.z
  const side=dx*cos(car.yaw)+dz*sin(car.yaw)
  const along=dx*sin(car.yaw)-dz*cos(car.yaw)
  if(!p.enterAt){
    const preferred=abs(side)>1.24?Math.sign(side):p.key===1?1:-1
    for(const sign of [preferred,-preferred]){
      const target=patrolDoor(car,sign)
      if((car.policeAboard&(1<<target.key))||life.world.blocked(target.x,target.z,.37)||
          life.cars.some(c=>c!==car&&insideCar(target,c,.4))||
          life.people.some(n=>n!==p&&(
            n.patrol===car&&active(n)&&n.key===target.key&&gap(n,car)<6||
            !life.wanted&&n.scooter&&abs(n.speed)<.42&&gap(n,target)<.92)))continue
      if(target.key!==p.key)swing(life,p,false)
      p.key=target.key
      break
    }
  }
  const sign=p.key===1?1:-1
  const door=patrolDoor(car,sign)
  if(car.policeAboard&(1<<door.key)){
    swing(life,p,false)
    p.enterAt=p.speed=0
    p.gesture='idle'
    return true
  }
  const target=aroundChassis(life,p,car,side,along,sign,door)
  const d=gap(p,door)
  if(target!==door||d>.46||abs((p.ground||0)-(car.ground||0))>.48){
    swing(life,p,target===door&&d<1.22)
    p.gesture='walk'
    walk(life,p,player,dt,yawTo(p,target),life.wanted?3.9:1.62)
    return true
  }
  swing(life,p,true)
  p.gesture='idle'
  p.speed=0
  p.yaw=yawTo(p,car)
  p.enterAt||=life.time
  const time=life.time-p.enterAt
  p.y=-.24*clamp((time-.18)/.27,0,1)
  if(time<.49)return true
  swing(life,p,false)
  p.boarded=true
  car.policeAboard=(car.policeAboard||0)|1<<p.key
  if(life.people.some(n=>n!==p&&n.patrol===car&&active(n)&&gap(n,car)<14))return true
  car.uncrewed=car.parked=false
  car.pair=car.policeAboard===3
  car.policeAboard=0
  car.track=null
  if(!life.wanted){
    const link=life.world.nearest(car.x,car.z,7,driveable)
    if(link){
      const s=link.s,same=s.dx*sin(car.yaw)-s.dz*cos(car.yaw)>0
      if(same||!s.r.oneway)linkCar(life,car,s,same?1:-1)
      else car.parked=true
    }else car.parked=true
  }
  return true
}
