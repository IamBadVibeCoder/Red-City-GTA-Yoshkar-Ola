import {abs,angle,clamp,sin,cos,distance2,insideCar,vehicleLength} from './math.js'
import {hardObstacle} from './scooter-map.js'
import {reverseAtDoor} from './platform-bikes.js'
import {animate} from './scooter-motion.js'

// A slow rider caught next to a turning bus can paddle to a clear side
// with one foot down. Check the whole short path before committing.
function clearance(life,s,bus,yaw,range,pad=1.05){
  const dx=sin(yaw),dz=-cos(yaw)
  const p={ground:s.ground}
  // A stopped cyclist can be just clear of the front corner. A 15 cm
  // sample may skip the corner entirely and select an impossible first
  // step. Test the first few centimetres as well as the longer arc.
  for(let walk=.012;walk<range+.14;walk+=walk<.14 ? .021 : .15){
    p.x=s.x+dx*walk;p.z=s.z+dz*walk
    if(hardObstacle(life,p.x,p.z,.37,p.ground)||life.cars.some(c=>insideCar(p,c,walk<.14 ? .32 : .33))||
      life.people.some(n=>n!==s.rider&&distance2(p,n)<.76**2))return false
    if(!life.player.hidden&&!life.player.car&&!life.player.passenger&&distance2(p,life.player)<.99**2)return false
  }
  return !insideCar(p,bus,pad)
}
function choose(life,s){
  const exchange=s.ai.exchange
  if(exchange?.doorsOpen&&life.cars.includes(exchange)){
    const back=reverseAtDoor(s,exchange)
    if(back&&clearance(life,s,exchange,back.yaw,back.left,.82))return back
  }
  const asked=s.ai.request
  for(const bus of life.cars){
    const queued=asked?.car===bus&&asked.until>life.time&&abs(bus.speed)<.25
    const waiting=!bus.transit&&!bus.parked&&bus.wait>1.3&&abs(bus.speed)<.15
    if(!queued&&!waiting&&(!bus.transit||bus.stuck<.62||!bus.sweep)||distance2(s,bus)>8.5**2)continue
    const x=s.x-bus.x,z=s.z-bus.z
    const along=x*sin(bus.yaw)-z*cos(bus.yaw)
    const lateral=x*cos(bus.yaw)+z*sin(bus.yaw)
    if(abs(lateral)>1.93||along>vehicleLength(bus)*.5+1.93)continue
    if(waiting&&!queued&&(along<vehicleLength(bus)*.5-.16||along>vehicleLength(bus)*.5+1.15||
      abs(lateral)>1.42))continue
    const cross=sin(s.yaw-bus.yaw)
    const sign=waiting&&abs(cross)>.65?Math.sign(cross):lateral<0?-1:1
    for(const dir of [sign,-sign]){
      const range=2.58-dir*lateral
      for(const bend of [0,.28,-.28,.6,-.6]){
        const yaw=bus.yaw+dir*(Math.PI/2-bend)
        const dist=range/cos(bend)
        if(clearance(life,s,bus,yaw,dist))return {yaw,left:dist}
      }
    }
  }
}

export function giveWay(life,s,dt){
  const ai=s.ai
  // Motorcycles must use their full wheelbase and steering via drive().
  if(ai.proxy)return false
  if(!ai.yield&&s.speed<.15&&!(ai.nextYield>life.time)){
    ai.nextYield=life.time+.36
    ai.yield=choose(life,s)
  }
  const task=ai.yield
  if(!task)return false
  const walk=Math.min(task.left,dt*1.23)
  const q={x:s.x+walk*sin(task.yaw),z:s.z-walk*cos(task.yaw)}
  // Cars can stop 32 cm from a rider. At the outer edge of that
  // clearance a first step may still be inside our 5 mm safety margin.
  // Allow the rider to increase that gap, never to enter the body.
  if(life.cars.some(c=>insideCar(q,c,.325)&&
      (!insideCar(s,c,.325)||insideCar(q,c,.32)||distance2(q,c)<=distance2(s,c)))||
     life.people.some(n=>n!==s.rider&&distance2(q,n)<.73**2)||
     hardObstacle(life,q.x,q.z,.34,s.ground)||(!life.player.hidden&&!life.player.passenger&&!life.player.car&&distance2(q,life.player)<.87**2)){
    ai.yield=null
    return false
  }
  const previous=s.speed
  const rel=angle(task.yaw-s.yaw)
  const yaw=angle(s.yaw+clamp(abs(rel)>1.85?angle(rel+Math.PI):rel,-dt*2,dt*2))
  s.x=q.x;s.z=q.z;s.yaw=yaw
  s.speed=0
  s.walking=true
  s.ground=life.world.floor?.(q.x,q.z,s.ground)||0
  animate(life,s,dt,previous,clamp(rel,-.39,.39))
  if(ai.exchange&&walk>0){
    // Roll the wheel backwards during a short step back. Keep the
    // vehicle speed at zero so passing riders see a stationary bike.
    const step=abs(rel)>1.85?-walk:walk
    s.rider.speed=step/dt
    s.rider.gesture='walk'
    s.roll+=step-previous*.5*dt
  }
  task.left-=walk
  if(task.left<.001){
    ai.yield=null
    ai.nextYield=life.time+1.6
    s.walkUntil=life.time+.58
  }
  return true
}
