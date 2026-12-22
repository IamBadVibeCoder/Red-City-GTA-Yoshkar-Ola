import {openDoor} from './door-room.js'
import {driverVariant} from './fleet.js'
import { sin, cos, abs, clamp, distance2, gap, yawTo, angle, clear, insideCar, vehicleLength, vehicleWidth } from './math.js'
import { makePerson, walk, returnToPath } from './people.js'

const dangerous=(life,p)=>p.hp<=0||p.gesture==='down'||p.alarm>life.time||p.call>life.time||p.evadeUntil>life.time

// A bystander from the same footway walks towards the two cars and
// offers help. Do not recruit anybody from the opposite side of the road.
function helper(life,e){
  const at={x:e.stop.x-e.ux*2-e.uz*2.35,z:e.stop.z-e.uz*2+e.ux*2.35}
  if(life.world.blocked(at.x,at.z,.4))return
  let person=null,best=8.5
  for(const p of life.people){
    if(p.ground>.24||p.scooter||p.police||p.chat||p.friend||p.strolling||p.rail||p.crossing||p.errand||p.ride||
       p.board||p.waiting||p.roadRole||p.rest>life.time||dangerous(life,p)||e.across(p)>-1.42)continue
    const d=gap(p,at)
    if(d<best&&clear(life.world,p,at,.38)){best=d;person=p}
  }
  if(!person)return
  person.roadRole=true
  e.actors.push({person,at})
}

// The collision has occurred in the outside lane. Stay alongside the
// body while checking the bumper so the inner lane can remain open.
function driver(life,e,car,rear){
  const left=vehicleWidth(car)*.5+.48
  const side=forward=>({
    x:car.x-left*cos(car.yaw)+forward*sin(car.yaw),
    z:car.z-left*sin(car.yaw)-forward*cos(car.yaw),
  })
  const door=side(car.variant===2?.86:-.29)
  const at=side((rear?1:-1)*(vehicleLength(car)*.5-.54))
  for(const p of [door,at]){
    if(life.world.blocked(p.x,p.z,.37)||distance2(p,life.player)<1.53**2||
       life.people.some(n=>distance2(n,p)<.96**2)||
       life.cars.some(c=>c!==car&&insideCar(p,c,.58)))return
  }
  if(!clear(life.world,door,at,.37))return
  // Check for a passing vehicle before opening a door into the street.
  for(const c of life.cars){
    if(e.cars.includes(c)||gap(c,car)>23)continue
    const dx=door.x-c.x,dz=door.z-c.z,ux=sin(c.yaw),uz=-cos(c.yaw)
    if(abs(dx*uz-dz*ux)>1.45)continue
    const ahead=dx*ux+dz*uz
    if(ahead>-3&&ahead<c.speed*1.25+3.1)return
  }
  const person=makePerson(life,e.s,0,e.dir,driverVariant(car))
  Object.assign(person,door,{ground:life.world.walkSpan?.(door.x,door.z)||0,yaw:car.yaw-Math.PI*.5,roadRole:true,noRide:life.time+18})
  car.uncrewed=true
  openDoor(life,car,0)
  life.people.push(person)
  e.actors.push({car,person,at,door,rear,began:life.time})
}

function release(life,role){
  const {person:p,car}=role
  if(car){
    if(car.pickupDoors)car.pickupDoors[0]=0
    car.uncrewed=false
    // A hurt driver cannot get back behind the wheel. The damaged car
    // stays at the kerb, unoccupied and available to the player.
    if(!p.embarked&&!car.driven){
      car.parked=car.uncrewed=true
      car.speed=0
    }
  }
  p.roadRole=false
  p.y=0
  if(!p.embarked&&p.hp>0){
    p.nextChat=life.time+6
    returnToPath(life,p)
  }
}

export function releasePeople(life,e){
  for(const role of e.actors)release(life,role)
  e.actors.length=0
}

function action(life,e,r,dt,elapsed){
  const {person:p,car}=r
  if(dangerous(life,p)||!life.people.includes(p))return false
  if(car&&life.time-r.began<.52){
    p.y=-.18*clamp(1-(life.time-r.began)/.39,0,1)
    return true
  }
  if(!car&&e.returning)return false
  const aim=e.returning?r.door:r.at
  const d=gap(p,aim)
  if(car&&e.returning&&d<.82)openDoor(life,car,0)
  else if(car)car.pickupDoors[0]=0
  if(d>(car ? .18 : .61)){
    p.gesture='walk'
    walk(life,p,life.player,dt,yawTo(p,aim),e.returning?2.36:car?1.54:1.88)
    return true
  }
  p.speed=0
  if(e.returning){
    r.enter??=life.time
    p.gesture='idle'
    p.yaw=yawTo(p,car)
    p.y=-.24*clamp((life.time-r.enter-.17)/.32,0,1)
    if(life.time-r.enter>.5){p.embarked=true;return false}
    return true
  }
  const target=car?e.cars[r.rear?0:1]:e.cars[1]
  p.yaw+=clamp(angle(yawTo(p,target)-p.yaw),-dt*5.8,dt*5.8)
  if(!car)p.gesture=elapsed<3.7?'wave':'call'
  else if(r.rear)p.gesture=elapsed<4.2?'idle':'chat'
  else p.gesture=elapsed<4.2?'chat':'wave'
  return true
}

export function roadsidePeople(life,e,dt,elapsed){
  if(!e.returning){
    if(elapsed>.25&&!e.helped){e.helped=true;helper(life,e)}
    if(elapsed>.57&&!e.front){e.front=true;driver(life,e,e.cars[0],false)}
    if(elapsed>1.17&&!e.rear){e.rear=true;driver(life,e,e.cars[1],true)}
    if(!e.shouted&&elapsed<3){
      const actor=e.actors.find(r=>r.car===e.cars[0])?.person
      if(actor)e.shouted=life.voice(actor,'traffic',0)
    }
  }
  for(let i=e.actors.length-1;i>=0;i--){
    const r=e.actors[i]
    if(!action(life,e,r,dt,elapsed)){
      release(life,r)
      e.actors.splice(i,1)
    }
  }
  return !e.actors.length&&(e.returning||elapsed>3.64)
}
