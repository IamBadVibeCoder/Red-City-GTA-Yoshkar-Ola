import {abs,angle,clamp,cos,distance2,insideCar,sin,streetBodies,vehicleLength,vehicleWidth,yawTo} from './math.js'
import {collision} from './road-space.js'
import {samplePath} from './parking-path.js'
import {doorPoint} from './door-room.js'
import {yieldToMerge} from './courtesy.js'

// Doors open into a strip beside the car. Look far enough down that
// strip for a rider who will arrive before the occupant has got out.
function intersects(c,n,q,vehicle){
  if(n===c||n.hp<=0||n.hidden||n.ride||n.embarked||n.swimming||
     abs((n.ground||0)-(c.ground||0))>1.17||distance2(n,q)>32**2)return false
  const rider=n.scooter
  const u=sin(n.yaw||0),v=-cos(n.yaw||0)
  const dx=q.x-n.x,dz=q.z-n.z
  const speed=n.speed||0
  const width=vehicle?vehicleWidth(n)*.5:rider?.42:.335
  const length=vehicle?vehicleLength(n)*.5:rider?.94:.34
  if(abs(dx*v-dz*u)>width+.72)return false
  const projection=dx*u+dz*v
  return projection>=Math.min(0,speed*1.22)-length-.56&&
    projection<=Math.max(0,speed*1.22)+length+.56
}
export function besideDoor(life,c,driver,door=doorPoint(c,0,.681,.294)){
  const p=life.player
  if(p&&!p.car&&!p.passenger&&intersects(c,p,door,false))return p
  for(const n of streetBodies(life))if(n!==driver&&intersects(c,n,door,false))return n
  for(const a of life.cars)if(a!==c&&abs(a.speed)>.075&&intersects(c,a,door,true))return a
  return null
}

// Stop before reaching for the handle. Ignore a stationary car next to
// this bay, its body has already limited the physical door opening.
export function checkHandle(life,n,r,dt){
  if(!r.car.parkingMove||r.near)return false
  const now=life.time
  if(!(r.handCheck>now)){
    const near=besideDoor(life,r.car,n,r.door)
    r.handCheck=now+.102
    r.handleReady??=now+.312
    if(near){
      r.handleReady=now+.383
      r.handleLook=clamp(angle(yawTo(n,near)-n.yaw),-1.11,1.11)
    }
  }
  const pause=r.handleReady>now
  const glance=(r.handleLook??-.815)*clamp((r.handleReady-now)/.157,0,1)
  n.glance=(n.glance||0)+(glance-(n.glance||0))*Math.min(1,dt*19.4)
  if(!pause){n.glance=0;return false}
  n.speed=0
  n.gesture='idle'
  return true
}

function collisionCourse(c,n,vehicle,poses){
  if(n===c||n.hp<=0||n.ride||n.embarked||n.hidden||n.swimming||abs(n.speed||0)<.27||
      abs((n.ground||0)-(c.ground||0))>1.13||distance2(n,c)>34**2)return false
  const u=sin(n.yaw)*n.speed,v=-cos(n.yaw)*n.speed
  const other={variant:n.variant,model:n.model,yaw:n.yaw,bike:n.bike,bus:n.bus}
  for(const future of poses){
    const t=future.t
    other.x=n.x+u*t;other.z=n.z+v*t
    const q=future.pose
    if(vehicle?collision(c,q,q.yaw,other,.143):insideCar(other,q,n.scooter?.88:.593))return true
  }
  return false
}
function anticipate(life,job,path,reverse){
  const c=job.car,at=job.at
  const poses=[]
  const speed=Math.max(.24,abs(c.speed))
  const max=reverse?1.67:2.79
  for(const t of [.234,.486,.743,1.022,1.265]){
    const ds=Math.min(t*max,t*speed+.812*t*t)
    const p=samplePath(path,at+(reverse?-ds:ds))
    poses.push({t,pose:{x:p.x,z:p.z,yaw:p.yaw,model:c.model,variant:c.variant}})
  }
  const p=life.player
  if(p&&!p.car&&!p.passenger&&collisionCourse(c,p,false,poses))return p
  for(const n of streetBodies(life))if(collisionCourse(c,n,false,poses))return n
  for(const b of life.cars)if(collisionCourse(c,b,true,poses))return b
  return null
}

const ramp=(t,a,b)=>clamp((t-a)/(b-a),0,1)
export function parkingScan(life,job){
  const {status,car:c,phase}=job
  const now=life.time,age=now-job.began
  const backing=phase==='shift'||phase==='reverse'
  const leaving=phase==='start'||phase==='out'
  const door=phase==='stop'
  if(!leaving&&!backing&&!door)return false
  if(status.phase!==phase||!status.check||status.check<=now){
    status.check=now+.108
    status.phase=phase
    const near=door?besideDoor(life,c):anticipate(life,job,job.road.path,backing)
    if(near){
      status.brakingUntil=now+.32
      status.focus=clamp(angle(yawTo(c,near)-c.yaw),-1.13,1.13)
    }
    if(leaving&&!near&&!c.merging){
      const road=job.road
      yieldToMerge(life,c,road.path.at(-1),road.s.dx*road.dir,road.s.dz*road.dir)
    }
  }
  const turn=Math.sign(angle(job.road.path.at(-1).yaw-job.space.yaw))||1
  const stopping=status.brakingUntil>now
  // Check over the outboard shoulder before opening the door. Before
  // joining the aisle check the mirror and then look into the turn.
  if(stopping)status.look=status.focus
  else if(door)status.look=-1.195*ramp(age,0,.38)
  else if(phase==='start')status.look=turn*(-.798*ramp(age,0,.236)+1.472*ramp(age,.415,.78))
  else if(phase==='shift')status.look=-turn*1.134*ramp(age,.041,.471)
  else if(backing){
    const mirror=Math.sin(age*3.06)
    status.look=-turn*(.667+.41*mirror)
  }else status.look=.57*turn*ramp(job.road.length-job.at,.27,2.31)
  if(!door)c.turn=turn
  status.shoulder=Math.sign(status.look)*ramp(abs(status.look),.531,1.086)
  return stopping
}
