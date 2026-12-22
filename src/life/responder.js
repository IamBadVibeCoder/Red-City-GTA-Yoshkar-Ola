import {sin,cos,min,max,clamp,abs,distance2,point,gap,angle,yawTo,insideCar,streetBodies,reserved}from './math.js'
import {carriageway}from './lanes.js'
import {drive,driveable,linkCar,makeCar}from './traffic.js'
import {makeView,canEnter}from './streaming.js'
import {canFit,collision,fixedPost}from './road-space.js'
import {doorPoint}from './door-room.js'
import {approachCar,driverDoor,exitDriver}from './motorists.js'
import {landing}from './car-access.js'
import {walk}from './people.js'
import {aisleRoute}from './aisle.js'
import {trainImpact}from './trains.js'

const crewColor=0xe6eade
const van={variant:2}
const road=s=>driveable(s)&&s.r.width>=5.85&&!s.r.bridge&&!s.r.passage&&!s.r.river&&
  !s.barrier&&!s.r.frontage
const busy=life=>life.hooks.busy?.()||life.pursuit||life.player.hidden||life.wanted>2||
  life.shots?.until>life.time
const personal=c=>reserved(c)||c.borrowed||c.heroAtDoor
const rightOf=(s,kerb)=>kerb?s.r.width*.5-1.26:
  carriageway(s)?.right??(s.r.oneway?0:min(2.07,s.r.width*.25))

function safeDoor(life,p,n){
  // driverDoor reserves 35 cm. A stricter second test can deadlock
  // the worker and a car that has already stopped at that exact gap.
  if(!landing(life,p,.35,n))return false
  if(!life.player.car&&!life.player.passenger&&distance2(life.player,p)<.96**2)return false
  // Check traffic approaching the opening door, including the other
  // direction on a two-lane road. Never ask a pedestrian to jump aside.
  for(const c of life.cars){
    if(abs(c.speed)<.61||distance2(c,p)>30**2)continue
    const x=p.x-c.x,z=p.z-c.z,u=sin(c.yaw),v=-cos(c.yaw)
    const along=(x*u+z*v)*Math.sign(c.speed)
    if(along> -3&&along<3.6+1.6*abs(c.speed)&&abs(z*u-x*v)<1.86)return false
  }
  return true
}

function clearSite(life,at,person){
  if(!canFit(life.world,van,at,at.yaw)||fixedPost(life,van,at,1)||fixedPost(life,van,at,-1)||
    trainImpact(life,van,at,at.yaw))return false
  for(const c of life.cars){
    if(c===at)continue
    if(c.transit&&distance2(c,at)<20**2)return false
    if(abs(c.speed)<.6&&collision(van,at,at.yaw,c,.35))return false
  }
  if(insideCar(person,at,.94))return false
  for(const layer of ['crossings','stops','lights']){
    if(life.world.near(at.x,at.z,7,layer).some(p=>distance2(p,at)<6.8**2))return false
  }
  return true
}

// Follow an actual connected upstream path, stopping before a sharp
// turn or a narrow yard. The last part of the trip can be made on foot.
function entryRoute(life,place,view){
  let {s,t,dir,stop}=place
  let length=0,offset=rightOf(s,true)
  const points=[{...stop,limit:0}]
  for(let i=0;i<20&&length<138;i++){
    const run=dir>0?t:s.len-t
    let dist=0
    const yaw=Math.atan2(s.dx*dir,-s.dz*dir)
    while(dist<run-.001&&length<138){
      const step=min(4.5,run-dist)
      length+=step
      dist+=step
      const lane=rightOf(s,false)
      offset+=clamp(lane-offset,-step*.136,step*.136)
      const pos=point(s,t-dir*dist,dir*offset)
      const p={...pos,variant:2,yaw}
      if(!canFit(life.world,van,p,yaw)||fixedPost(life,van,p,1)||fixedPost(life,van,p,-1))return null
      if(length>46&&step>2&&canEnter(view,p,false,1)&&
          !life.cars.some(c=>distance2(c,p)<9.6**2)&&
          !streetBodies(life).some(n=>distance2(n,p)<4.2**2)&&
          !trainImpact(life,van,p,yaw)){
        return {s,dir,t:t-dir*dist,p,points:points.reverse()}
      }
      if(step>2)points.push({...pos,limit:length<14?6.7:13.6})
    }
    const node=dir>0?s.a:s.b
    let best=.907,next,sign
    for(const a of node.links){
      if(a===s||!road(a))continue
      const d=a.b===node?1:-1
      if(d<0&&a.r.oneway)continue
      const score=(a.dx*s.dx+a.dz*s.dz)*d*dir
      if(score>best){best=score;next=a;sign=d}
    }
    if(!next)return null
    s=next
    dir=sign
    t=dir>0?s.len:0
  }
  return null
}

export function approachSite(life,person){
  const choices=[]
  const view=makeView(life,life.player,false)
  for(const s of life.world.near(person.x,person.z,22,'segments')){
    if(!road(s)||s.len<13)continue
    const x=person.x-s.a.x,z=person.z-s.a.z
    const v=x*s.dx+z*s.dz,lateral=z*s.dx-x*s.dz
    for(const dir of s.r.oneway?[1]:[1,-1]){
      if(!s.r.oneway&&dir*lateral< -1.2)continue
      const dx=abs(lateral)>s.r.width*.5+1?2.45:7.54
      const t=clamp(v-dir*dx,5,s.len-5)
      const stop={...point(s,t,dir*rightOf(s,true)),variant:2,yaw:Math.atan2(s.dx*dir,-s.dz*dir)}
      const distance=gap(stop,person)
      if(distance>24||distance<3.46||!clearSite(life,stop,person))continue
      const score=distance+(s.r.type==='service'?5:0)+max(0,7.3-s.r.width)*1.6
      choices.push({s,t,dir,stop,score})
    }
  }
  choices.sort((a,b)=>a.score-b.score)
  for(let i=0;i<min(choices.length,7);i++){
    const q=choices[i]
    const path=entryRoute(life,q,view)
    if(!path)continue
    const door=doorPoint(q.stop,0,.72)
    if(life.world.blocked(door.x,door.z,.386)||!aisleRoute(life,door,person))continue
    return {path,stop:q.stop}
  }
  return null
}

function dispatch(life,person,place){
  const {path,stop}=place
  const car=makeCar(life,path.s,path.t,path.dir,2)
  Object.assign(car,path.p,{emergency:true,pullOff:true,siren:true,color:crewColor,
    style:1.04,driverVariant:18,speed:9.6,priority:.39})
  Object.assign(car.route,{cap:14.8,end:true,points:path.points})
  person.assessed=person.hitUntil
  life.emergency={person,car,stop,begin:life.time,phase:'drive'}
  life.cars.push(car)
}

function startWalk(life,e,n,at,phase){
  const route=aisleRoute(life,n,at)
  if(!route&&gap(n,at)>.46)return false
  e.phase=phase
  e.foot=[...(route||[]),at]
  e.progressAt=life.time
  e.best=Infinity
  return true
}

function attend(life,e){
  const {actor:n,person:p}=e
  let heading=yawTo(p,n)
  const chest=p.ragdoll?.points.chest
  const side=chest&&gap(p,chest)>.18
  if(side){
    const offset=yawTo(p,chest)+Math.PI/2
    heading=cos(heading-offset)>0?offset:offset+Math.PI
  }
  // Stay beside the torso. Do not stand on the casualty or kneel in
  // front of a moving car when there is room on the other side.
  const base=side?{x:(p.x+chest.x)/2,z:(p.z+chest.z)/2}:p
  for(const delta of [0,.33,-.33,Math.PI,2.76,-2.76,.86,-.86]){
    const q={x:base.x+.835*sin(heading+delta),z:base.z-.835*cos(heading+delta)}
    if(!landing(life,q,.32,n)||!safeDoor(life,q,n))continue
    if(startWalk(life,e,n,q,'approach'))return true
  }
  return false
}

function follow(life,e,n,dt){
  const q=e.foot[0],d=gap(n,q)
  if(d<.164){
    e.foot.shift()
    e.best=Infinity
    n.speed=0
    return e.foot.length?'moving':'there'
  }
  if(d<e.best-.15){e.best=d;e.progressAt=life.time}
  if(life.time-e.progressAt>2.7)return 'blocked'
  n.gesture='walk'
  const speed=min(d/dt,d<1?1.44:e.phase==='return'?1.68:2.61)
  walk(life,n,life.player,dt,yawTo(n,q),speed)
  return 'moving'
}

function end(life,e){
  const {car:c,actor:n}=e
  c.siren=c.beacons=c.pullOff=false
  if(n&&!n.embarked){
    n.roadRole=false
    n.rejoin=true
    n.responder=false
    n.crouch=n.headPitch=n.treating=0
  }
  if(!personal(c)&&life.cars.includes(c)){
    const road=life.world.nearest(c.x,c.z,9,driveable)
    const forward=road&&(sin(c.yaw)*road.s.dx-cos(c.yaw)*road.s.dz)
    if(c.hp>0&&!c.uncrewed&&road&&(!road.s.r.oneway||forward>0)){
      linkCar(life,c,road.s,forward>0?1:-1)
      c.noParkingUntil=life.time+70
    }else{
      c.speed=0
      c.parked=true
    }
  }
  life.emergency=null
  life.nextAid=life.time+43
}

function returning(life,e){
  const {car:c,actor:n}=e
  n.treating=n.crouch=n.headPitch=0
  const door=driverDoor(life,c,n)
  if(!door||!startWalk(life,e,n,door.door,'return')){
    n.speed=0
    e.phase='retry'
    e.retry=life.time+.84
    return
  }
  e.door=door
}

function arrive(life,e){
  const {car:c}=e
  c.speed=0
  c.parked=false
  c.beacons=true
  c.siren=false
  c.hazard=1
  c.brake=true
  c.turn=0
  e.phase='door'
  e.at=life.time
  e.next=life.time+.37
}

function service(life,e,dt){
  const {actor:n,person:p,car:c}=e
  if(!n||n.ride)return
  if(e.phase==='seat'){
    if(n.embarked)return end(life,e)
    return returning(life,e)
  }
  if(!life.people.includes(n)||n.hp<=0||n.down>life.time||n.ragdoll||
    n.alarm>life.time||n.call>life.time)return end(life,e)
  // The footstep controller evades an approaching bus or a reversing
  // car. Give it exclusive control until clear, then find a fresh path.
  if(n.evadeUntil>life.time){
    n.treating=n.crouch=n.headPitch=0
    e.yieldAt??=life.time
    return
  }
  if(e.yieldAt){
    const leave=e.phase==='return'||e.phase==='retry'||e.spoken||life.time-e.yieldAt>3.1
    e.yieldAt=null
    if(leave)return returning(life,e)
    e.phase='unload'
    e.walking=life.time
    e.next=life.time+.09
    n.speed=0
  }
  if(e.phase==='retry'){
    if(life.time>=e.retry)return returning(life,e)
    return
  }
  if(p.hp>0&&life.time-e.begin>23&&(e.phase==='approach'||e.phase==='unload'))return returning(life,e)
  if(e.phase==='unload'){
    e.walking??=life.time
    if(life.time<e.next)return
    e.next=life.time+.24
    if(!attend(life,e)&&life.time-e.walking>3.7)return returning(life,e)
    return
  }
  if(e.phase==='assess'){
    const t=life.time-e.assess
    const a=clamp(min(t,4.76-t)*2.1,0,1)
    n.treating=a
    n.crouch=.94*a
    n.headPitch=-.31*a
    n.speed=0
    n.gesture='idle'
    const aim=p.ragdoll?.points.chest||p
    n.yaw+=clamp(angle(yawTo(n,aim)-n.yaw),-dt*4,dt*4)
    if(!e.spoken&&t>.68){
      const index=p.hp>0?1:2
      e.spoken=life.voice(n,'responder',index)
    }
    if(t>4.76)return returning(life,e)
    return
  }
  if(e.phase==='approach'&&!e.called&&gap(n,p)>3.4)
    e.called=life.voice(n,'responder',0)
  const outcome=follow(life,e,n,dt)
  if(outcome==='moving')return
  if(e.phase==='return'){
    if(outcome==='blocked'||!safeDoor(life,e.door.door,n)){
      e.phase='retry'
      e.retry=life.time+.73
      return
    }
    e.phase='seat'
    approachCar(life,c,n,e.door)
    return
  }
  if(outcome==='there'&&gap(n,p)<1.42){
    e.phase='assess'
    e.assess=life.time
    return
  }
  if(++e.replans>2||!attend(life,e))return returning(life,e)
}

export function tickResponse(life,dt){
  const e=life.emergency
  if(!e){
    if(life.nextAid>life.time)return
    life.nextAid=life.time+.32
    if(busy(life)||life.roadEvent||life.player.passenger)return
    for(const n of life.people){
      if(!(n.hitUntil>life.time&&n.down>life.time+.58)||n.hp>45||n.assessed===n.hitUntil||
        n.police||n.roadRole||n.ride||n.friend||n.scooter||n.board||n.ragdoll?.recovering||
        abs(n.ground||0)>.38||distance2(n,life.player)>94**2)continue
      const place=approachSite(life,n)
      if(place)return dispatch(life,n,place)
    }
    return
  }
  const {car:c,actor:n,person:p}=e
  if(personal(c)||c.driverTrip?.displaced||e.phase==='drive'&&c.uncrewed||!life.cars.includes(c)||c.hp<28||c.fire||busy(life)||
      life.time-e.begin>54||distance2(c,life.player)>205**2||
      !life.people.includes(p))return end(life,e)
  // Let the casualty get up only if still alive. This only postpones
  // the existing ragdoll recovery. Neither health nor wanted is edited.
  if(p.hp>0&&life.time-e.begin<23&&
     (['drive','door','unload','approach'].includes(e.phase)||e.phase==='assess'&&life.time-e.assess<3))
    p.down=max(p.down||0,life.time+1.14)
  if(e.phase==='drive'){
    drive(life,c,life.player,dt)
    // Another driver may already have stopped to shield the casualty.
    // Use the nearest safe position in that queue, leaving the door
    // and crossing checks in force, instead of pushing through it.
    const queued=c.wait>1.17&&c.speed<.18&&gap(c,e.stop)<7.8&&gap(c,p)<17&&clearSite(life,c,p)
    if(c.parked||queued||gap(c,e.stop)<2.4&&c.speed<1.6){
      if(gap(c,p)>26)return end(life,e)
      return arrive(life,e)
    }
    if(life.time-e.begin>21||c.wait>6.2)return end(life,e)
    return
  }
  c.hazard=1
  if(e.phase==='door'){
    if(life.time-e.at>5)return end(life,e)
    if(life.time<e.next)return
    e.next=life.time+.29
    const spot=driverDoor(life,c)
    if(!spot||!safeDoor(life,spot.door,null))return
    const actor=exitDriver(life,c)
    if(!actor)return
    c.parked=true
    e.phase='unload'
    e.replans=0
    e.actor=actor
    actor.roadRole=actor.responder=true
    if(p.hp>0)life.voice(actor,'responder',2)
    return
  }
  if(n?.embarked)return end(life,e)
  service(life,e,dt)
}
