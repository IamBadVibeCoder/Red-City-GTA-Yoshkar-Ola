import {routeCrossing,stepCrossing,saveCrossing,resumeCrossing} from './crossings.js'
import {fareAt} from '../fares.js'
import {besideRoad,walk,returnToPath,endChat} from './people.js'
import {angle,clamp,cos,distance2,gap,sin,vehicleWidth,yawTo} from './math.js'
import {aisleRoute} from './aisle.js'
import {openDoor} from './door-room.js'
import {boardingTaxi} from './taxi.js'
import {stepExit} from './passenger-exit.js'

// A named rider sometimes continues directly into a conversation.
// Keep their exact street actor, including any unfinished step out of
// the cab. The scripted role remains outside ordinary traffic and combat.
function release(life){
  const n=life.meeting?.person
  if(!n)return
  life.meeting=null
  n.role=undefined
  n.crossing=null
  n.glance=0
  n.speaking=false
  n.crouch=0
  n.gesture='wave'
  n.speed=0
  n.rest=life.time+1.27
  n.noRide=n.nextChat=life.time+32
  n.rejoin=true
  returnToPath(life,n)
  if(!life.people.includes(n))life.people.push(n)
}

export function saveMeeting(life){
  const n=life.meeting?.person
  if(!n)return
  const {x,z,yaw,role,ride}=n
  const out=ride?{x:ride.car.x,z:ride.car.z,seat:ride.seat,key:ride.key,
    progress:ride.progress,trapped:!!ride.trapped}:undefined
  return {x,z,yaw,role,out,stripe:saveCrossing(n)}
}

function restore(life,actor,saved){
  if(!saved||saved.role!==actor.actor||![saved.x,saved.z,saved.yaw].every(Number.isFinite)||
     distance2(saved,actor)>126**2||life.world.blocked(saved.x,saved.z,.24))return
  const identity=fareAt([saved.role],0)
  if(!identity.appearance)return
  const {x,z,yaw,out}=saved
  const n=besideRoad(life,saved,identity.variant)
  Object.assign(n,identity,{x,z,yaw,ground:life.world.walkSpan?.(x,z)||0})
  if(out&&[out.x,out.z,out.progress].every(Number.isFinite)&&[0,1,2].includes(out.seat)&&
      [0,1,2,3].includes(out.key)&&distance2(out,saved)<6**2){
    const c=life.cars.find(c=>(c.owned||c.borrowed||c.driven)&&distance2(c,out)<1)
    if(c){
      const progress=clamp(out.progress,0,1)
      n.ride={car:c,key:out.key,door:{x,z},entering:false,seat:out.seat,
        start:life.time,near:life.time,progress,startAt:progress}
      if(out.trapped)Object.assign(n.ride,{part:'out',rescue:true,reason:'change',trapped:true,
        departed:life.time,danger:{x,z}})
      else openDoor(life,c,out.key)
      n.seated=progress>.08?.47:0
    }
  }
  return n
}

export function meetPartner(life,actor,saved){
  const previous=life.meeting
  if(previous&&actor&&previous.person.role===actor.actor&&distance2(actor,previous.target)<.1){
    const n=previous.person
    n.speed=n.crouch=0
    n.gesture='idle'
    if(life.player)n.yaw=yawTo(n,life.player)
    return n
  }
  if(previous)release(life)
  if(!actor?.actor)return null
  const index=life.people.findIndex(n=>n.appearance===actor.actor&&n.hp>0&&!n.embarked&&
    !n.ragdoll&&!n.rail&&!n.scooter&&!n.ride?.entering&&distance2(n,actor)<126**2)
  const n=index>=0?life.people.splice(index,1)[0]:restore(life,actor,saved)
  if(!n)return null
  if(n.chat)endChat(life,n)
  Object.assign(n,{role:actor.actor,gesture:'idle',speed:0,rest:0,call:0,alarm:0,
    evadeUntil:0,avoidUntil:0,waitForCar:false,board:null,scooter:null,crossing:null,glance:0})
  if(index<0&&!n.ride)n.crossing=resumeCrossing(life,n,saved?.stripe,actor)||null
  life.meeting={person:n,target:{x:actor.x,z:actor.z},marker:{...actor,x:n.x,z:n.z},checkedRoute:!!n.crossing}
  return n
}

function react(life,m,n,dt){
  const shot=life.shots
  if(shot?.until>life.time&&shot.until!==m.heard&&distance2(shot,n)<27**2){
    m.heard=shot.until
    m.rush=life.time+1.94
    if(!(n.ride?.progress>.32)&&!(m.warned>life.time)){
      life.voice(n,'danger',(n.variant>>1)&1)
      m.warned=life.time+4.8
    }
  }
  const cover=m.rush>life.time+1.37&&!(n.ride?.progress>.31)
  if(cover||n.crouch>0)n.crouch=clamp((n.crouch||0)+dt*(cover?2.77:-3.24),0,.41)
}

function giveWay(life,m,n,player,dt){
  const a=m.dodge
  if(!a||a.until<=life.time||a.car!==player.car)return false
  const c=a.car
  const side=((n.x-c.x)*cos(c.yaw)+(n.z-c.z)*sin(c.yaw))*a.side
  const distance=vehicleWidth(c)*.5+.753-side
  m.check=0
  if(distance>.066){
    n.gesture='walk'
    const pace=Math.min(distance/dt,3.376,n.speed+10.2*dt)
    if(walk(life,n,player,dt,c.yaw+a.side*Math.PI*.5,pace))return true
  }
  n.gesture='idle'
  n.speed=0
  n.yaw+=clamp(angle(yawTo(n,c)-n.yaw),-dt*5.2,dt*5.2)
  return true
}

export function stepMeeting(life,player,dt){
  const m=life.meeting,n=m.person
  react(life,m,n,dt)
  if(!n.ride&&!m.checkedRoute){
    m.checkedRoute=true
    n.crossing=routeCrossing(life,n,m.target)
  }
  if(n.ride){
    if(n.ride.rescue)stepExit(life,n,player,dt)
    else boardingTaxi(life,n,player,dt)
  }else if(n.crossing){
    stepCrossing(life,n,player,dt,walk)
  }else if(!giveWay(life,m,n,player,dt)){
    const d=gap(n,m.target)
    if(d>.32){
      if(!m.path||life.time>=m.check){
        m.path=aisleRoute(life,n,m.target)||[]
        m.check=life.time+1.26
      }
      while(m.path.length&&gap(n,m.path[0])<.144)m.path.shift()
      const aim=m.path[0]||m.target
      const pace=m.rush>life.time?3.395:1.42+.32*n.pace
      const speed=Math.min(gap(n,aim)/dt,pace,d*.96+.512,n.speed+5.7*dt)
      n.gesture='walk'
      if(!walk(life,n,player,dt,yawTo(n,aim),speed))n.gesture='idle'
    }else{
      n.gesture='idle'
      n.speed=0
      n.yaw+=clamp(angle(yawTo(n,player)-n.yaw),-dt*4.48,dt*4.48)
    }
  }
  m.marker.x=n.x
  m.marker.z=n.z
}
