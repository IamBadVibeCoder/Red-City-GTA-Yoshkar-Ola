import {reactTo} from './confrontation.js'
import {checkHandle} from './parking-watch.js'
import {abs,clamp,distance2,gap,insideCar,yawTo} from './math.js'
import {doorPoint,openDoor} from './door-room.js'
import {besideRoad,walk,returnToPath} from './people.js'
import {driverVariant} from './fleet.js'
import {touchesTrain} from './trains.js'
import {outfit} from './response.js'

// Keep the collision circle on the pavement while the render skeleton
// crosses the sill. The right seat is an escape route against a wall.
export function driverDoor(life,car,person=null,displaced=false){
  for(const key of displaced?[0,1]:[0]){
    for(const d of [.72,.49,.93,1.12]){
      const door=doorPoint(car,key,d)
      if(life.world.blocked(door.x,door.z,.355)||life.hooks.fixture?.(door.x,door.z,.335)||
          touchesTrain(life,door.x,door.z,.35)||life.cars.some(c=>insideCar(door,c,.35))||
          life.people.some(n=>n!==person&&n.hp>0&&distance2(door,n)<.74**2))continue
      if(!displaced&&life.player&&!life.player.car&&distance2(door,life.player)<.9**2)continue
      return {key,door}
    }
  }
  return null
}

function start(life,car,n,target,entering,displaced){
  car.pickupDoors??=[0,0,0,0]
  if(entering)car.pickupDoors[target.key]=0
  else openDoor(life,car,target.key)
  const ride={car,driver:true,seat:-1,entering,displaced,...target,start:life.time,
    progress:entering?0:1,x:car.x,z:car.z}
  car.driverTrip=n.ride=ride
  n.seated=entering?0:.47
  n.noRide=life.time+22
  n.nextChat=life.time+14
  n.speed=0
  return ride
}
export function approachCar(life,car,n,target){
  return start(life,car,n,target,true,false)
}

export function exitDriver(life,car,displaced=false){
  const spot=driverDoor(life,car,null,displaced)
  if(!spot)return null
  const {key,door}=spot
  const n=besideRoad(life,door,driverVariant(car),!!car.police)
  if(car.emergency)n.crewVest=true
  Object.assign(n,door,{yaw:car.yaw+(key?1:-1)*Math.PI*.5,ground:life.world.walkSpan?.(door.x,door.z)||0,hp:car.driverHP||100})
  if(car.police){
    n.unit=car.unit||'dps'
    n.rank=life.people.filter(p=>p.police).length
    // Pursuit on foot starts only after both feet are on the pavement.
    n.uncrewed=true
  }
  life.people.push(n)
  car.uncrewed=true
  start(life,car,n,spot,false,displaced)
  return n
}

function finish(life,n,sat=false){
  const r=n.ride,c=r.car
  c.pickupDoors[r.key]=0
  c.driverTrip=null
  n.y=n.seated=n.speed=0
  n.ride=null
  if(r.handleReady)n.glance=0
  r.done=sat?'seated':'walk'
  if(sat){
    c.driverVariant=n.variant
    c.driverHP=n.hp
    c.parked=c.uncrewed=false
    n.embarked=true
    return
  }
  if(n.police){
    n.uncrewed=false
    outfit(life,n)
  }
  n.rejoin=true
  returnToPath(life,n)
  if(!r.displaced||n.police||n.hp<=0)return
  n.yaw=yawTo(n,c)
  // report('theft') selected one witness already. Do not send a second
  // report if somebody else is making the phone call.
  if(n.call>life.time){
    n.call=Math.max(n.call,life.time+1.53)
    n.gesture='call'
  }else if(n.alarm<=life.time||!n.alarm){
    n.rest=life.time+1.21
    n.gesture='wave'
  }
  reactTo(life,n,life.player,'theft')
}

export function abandonDriver(life,n){
  if(n?.ride?.driver)finish(life,n)
}

// Run invokes this before reporting the theft, so a displaced motorist
// can see the offence and make a normal, delayed witness call.
export function takeDriver(life,c){
  if(!c||c.transit||c.chase||c.hp<=0)return false
  if(c.driven||c.owned||c.borrowed)return true
  const riding=c.driverTrip
  if(riding){
    riding.displaced=true
    const n=life.people.find(p=>p.ride===riding)
    if(n&&riding.entering&&riding.progress<=.04)finish(life,n)
    else if(n){
      // A person who is halfway through the door can step out from the
      // current pose instead of jumping to either endpoint.
      riding.from=riding.progress
      riding.near=life.time
      riding.entering=false
    }
  }else if(!c.parked&&!c.uncrewed&&!exitDriver(life,c,true))return false
  if(c.police){
    c.chasing=c.blockade=c.intercept=c.siren=false
    c.track=c.sweep=null
    // Officers already standing on the street keep pursuing on foot.
    // They cannot reclaim the car as soon as the player opens a door.
    for(const n of life.people)if(n.patrol===c){
      if(n.key!=null&&c.pickupDoors)c.pickupDoors[n.key]=0
      n.patrol=null
      n.returning=false
      n.enterAt=n.exitUntil=n.y=0
    }
  }
  if(c.parkingMove)c.parkingMove.taken=true
  c.parkingMove=c.route=c.manoeuvre=null
  c.holdYield=0
  c.turn=0
  return true
}

export function driverStep(life,n,player,dt){
  const r=n.ride,{car:c,door,entering}=r
  const invalid=n.hp<=0||n.ragdoll||c.hp<=0||abs(c.speed)>1.74||distance2(c,r)>.45**2||
    life.time-r.start>19||!life.cars.includes(c)||
    entering&&(c.driven||n.alarm>life.time||n.call>life.time||n.evadeUntil>life.time||(life.wanted&&!n.responder))
  if(invalid){finish(life,n);return false}
  if(r.steppingBack){
    const t=clamp((life.time-r.steppingBack)/r.retreatTime,0,1)
    n.speed=4.82
    n.gesture='walk'
    n.x=r.door.x+(r.retreat.x-r.door.x)*t
    n.z=r.door.z+(r.retreat.z-r.door.z)*t
    n.ground=life.world.walkSpan?.(n.x,n.z)||0
    if(t>=1)finish(life,n)
    return true
  }
  if(r.left){
    const d=gap(n,r.away)
    if(d>.22&&life.time-r.left<3.6&&!r.displaced&&!(n.alarm>life.time||n.call>life.time)){
      n.gesture='walk'
      walk(life,n,player,dt,yawTo(n,r.away),Math.min(d/dt,1.42))
    }else finish(life,n)
    return true
  }
  if(entering&&!r.near){
    const goal=r.approach||door
    const distance=gap(n,goal)
    if(!r.approach&&distance<1.05&&checkHandle(life,n,r,dt))return true
    if(distance>.152){
      n.gesture='walk'
      walk(life,n,player,dt,yawTo(n,goal),Math.min(distance/dt,Math.max(1.38,n.pace)))
      if(!r.approach&&distance<1.01)openDoor(life,c,r.key)
      return true
    }
    if(r.approach){
      r.approach=null
      n.avoidUntil=0
      return true
    }
  }
  r.near??=life.time
  const elapsed=life.time-r.near
  openDoor(life,c,r.key)
  n.yaw=entering?yawTo(n,c):yawTo(c,n)
  n.gesture='idle'
  n.speed=0
  if(entering)r.progress=clamp(elapsed/.946,0,1)
  else if(r.displaced){
    const from=r.from??1,delay=r.from===undefined ? .091 : 0
    r.progress=clamp(from-(elapsed-delay)/.389,0,from)
  }else r.progress=clamp(1-(elapsed-.238)/.681,0,1)
  n.seated=r.progress>.08?.47:0
  if(!entering&&r.displaced&&r.retreat&&!r.progress){
    r.steppingBack=life.time
    r.retreatTime=clamp(gap(r.retreat,r.door)/5.38,.152,.27)
    return true
  }
  if(!entering&&!r.displaced&&r.away&&r.progress<=0){
    // Close the door and walk to the end of the row before choosing a
    // normal pavement. Sidewalk offsets often land inside a parked car.
    c.pickupDoors[r.key]=0
    n.avoidUntil=0
    r.left=life.time
  }else if(entering?r.progress>=1:r.progress<=0)finish(life,n,entering)
  return true
}
