import {streetBodies,abs,clamp,cos,distance2,gap,insideCar,sin,vehicleLength,vehicleWidth} from './math.js'
import {touchesTrain} from './trains.js'
import {doorPoint} from './door-room.js'

function local(c,x,z){
  const u=cos(c.yaw),v=sin(c.yaw)
  return {x:c.x+u*x-v*z,z:c.z+v*x+u*z}
}

export function landing(life,q,r=.31,ignore=null){
  const {world,hooks,cars}=life
  const level=world.walkSpan?.(q.x,q.z)||0
  if(world.blocked(q.x,q.z,r,level)||abs((world.floor?.(q.x,q.z,level)||0)-level)>.44||
    hooks.fixture?.(q.x,q.z,r)||touchesTrain(life,q.x,q.z,r,level))return false
  for(const c of cars)if(insideCar(q,c,r))return false
  for(const n of streetBodies(life)){
    if(n===ignore||n.hp<=0||n.embarked||abs((n.ground||0)-level)>1.8)continue
    if(distance2(n,q)<.64**2)return false
  }
  return true
}

// Short routes are tried first. Only inspect the rounded ends of the
// car if the straight line crosses a bumper or a nearby parked vehicle.
export function freeLine(life,a,b,ignore){
  const steps=Math.max(1,Math.ceil(gap(a,b)/.19))
  const dx=(b.x-a.x)/steps,dz=(b.z-a.z)/steps
  const p={x:a.x,z:a.z}
  for(let i=0;i<steps;i++){
    p.x+=dx;p.z+=dz
    const level=life.world.walkSpan?.(p.x,p.z)||0
    if(life.world.blocked(p.x,p.z,.23,level)||abs((life.world.floor?.(p.x,p.z,level)||0)-level)>.44||
       touchesTrain(life,p.x,p.z,.23,level))return false
    const post=life.hooks.fixture?.(p.x,p.z,.221)
    // An actor may already be touching a bench or sign. Allow a step
    // out of that object, but never into a different one.
    if(post&&post!==ignore)return false
    for(const c of life.cars)if(insideCar(p,c,.219))return false
  }
  return true
}

function path(life,c,from,to,key){
  const old=life.hooks.fixture?.(from.x,from.z,.221)
  const clear=(a,b)=>freeLine(life,a,b,old)
  const direct=gap(from,to)
  if(clear(from,to))return {points:[to],length:direct}
  const dx=from.x-c.x,dz=from.z-c.z,u=cos(c.yaw),v=sin(c.yaw)
  const here=dx*u+dz*v,along=dz*u-dx*v
  const side=key===0?-1:1,tip=along<0?-1:1
  const width=vehicleWidth(c)*.5+.393,end=vehicleLength(c)*.5+.397
  let best
  function probe(points){
    let a=from,length=0
    for(const b of points){
      length+=gap(a,b)
      if(length>11.2||length>=(best?.length??Infinity)||!clear(a,b))return
      a=b
    }
    best={points,length}
  }
  // Waypoints are outside the body and its swept foot radius. Test
  // both ends because the closest bumper can face a wall.
  for(const dir of [tip,-tip]){
    const corner=local(c,side*width,dir*end)
    const other=local(c,-side*width,dir*end)
    probe([corner,to])
    if(here*side<0)probe([other,corner,to])
  }
  if(here*side>0){
    // Go around a post in a narrow aisle without circling the car.
    const across=(to.z-c.z)*u-(to.x-c.x)*v
    for(const offset of [1,1.64,.18]){
      const x=side*(width+offset)
      probe([local(c,x,clamp((across+along)*.5,-end,end)),to])
      probe([local(c,x,along),local(c,x,across),to])
    }
  }
  return best
}

export function approachDoor(life,c,from,entering){
  const dx=from.x-c.x,dz=from.z-c.z
  const here=dx*cos(c.yaw)+dz*sin(c.yaw)
  const preferRight=here>.23&&!c.passengers
  const occupant=streetBodies(life).find(n=>n.ride?.car===c&&n.ride.driver)
  let best
  for(const key of preferRight?[1,0]:[0,1]){
    for(const reach of [.689,.474,.91,1.12]){
      const door=doorPoint(c,key,reach)
      if(!landing(life,door,.302,occupant))continue
      const extra=(key===1?(c.passengers?.98:.205):0)+abs(reach-.689)*1.28
      if(gap(from,door)+extra>=(best?.cost??Infinity))continue
      const route=entering?path(life,c,from,door,key):{length:gap(from,door),points:[]}
      if(!route)continue
      const cost=route.length+extra
      if(!best||cost<best.cost)best={key,door,cost,...route}
      if(cost<1.22)return best
    }
  }
  return best
}

// At an occupied door, reserve a space behind the opening for the
// arriving driver while the person leaving steps out of the way.
export function makeRoom(life,c,from,doorway,leaving){
  const {key,door}=doorway
  const n=streetBodies(life).find(p=>p.ride===leaving)
  if(!n||leaving.key!==key)return
  for(const [across,forward] of [[1.521,.216],[1.41,-.561],[.72,-1.03],[.468,-.911],[.46,-1.268],[1.66,0],[.45,.938]]){
    const toward=doorPoint(c,key,across,forward)
    const distance=gap(toward,leaving.door)
    if(distance>1.34||distance<.645||!landing(life,toward,.297,n)||
       !freeLine(life,leaving.door,toward))continue
    leaving.retreat=toward
    break
  }
  const away=leaving.retreat||leaving.door
  const rear=(away.z-door.z)*cos(c.yaw)-(away.x-door.x)*sin(c.yaw)
  for(const [width,forward] of [[.598,rear>.57?.873:-.884],[1.48,-.97],[.48,-1.23]]){
    const at=doorPoint(c,key,width,forward)
    if(!landing(life,at,.28,n)||gap(at,away)<.687||!freeLine(life,at,door))continue
    const move=path(life,c,from,at,key)
    if(!move||move.length>doorway.length+1.68)continue
    return move
  }
}
