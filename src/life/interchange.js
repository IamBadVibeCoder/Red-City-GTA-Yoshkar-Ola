// A person changing lines is still the person who just stepped down.
// Use existing services only. Never reserve a bus, move the player's
// boarding point or inject a replacement pedestrian at the other kerb.
import {connections} from './connections.js'
import {clearPavement,routeCrossing,stepCrossing} from './crossings.js'
import {distance2,gap,yawTo,insideCar,streetBodies} from './math.js'

function freePoint(life,n,player,q){
  const w=life.world
  if(!player.passenger&&!player.car&&!player.hidden&&distance2(q,player)<1.07**2)return false
  if(w.blocked(q.x,q.z,.39)||life.hooks.fixture?.(q.x,q.z,.38))return false
  if(streetBodies(life).some(p=>p!==n&&p.hp>0&&distance2(q,p)<.96**2))return false
  if(life.cars.some(c=>insideCar(q,c,.71)))return false
  const road=w.nearest(q.x,q.z,13,s=>s.r.drive)
  return !road||road.d>=road.s.r.width*.5+.42
}

function waitPoint(life,n,player,stop,at){
  const {u,v}=stop.axis
  // Leave the centre of the sign clear, including the space where the
  // player usually stands to inspect the timetable.
  const side=n.variant%2?1:-1
  for(const away of [.37,1.3,1.91]){
    for(const delta of [-1.57,1.83,-2.62,3.54]){
      const along=side*delta
      const x=stop.wait.x+along*u-away*v,z=stop.wait.z+along*v+away*u
      const q={x,z}
      if(!freePoint(life,n,player,q))continue
      if(clearPavement(life,at,q))return q
    }
  }
}

function changePath(life,n,player,change){
  const {walk,to}=change
  const origin=n.leaveBus?.target||n
  const direct=walk.distance<7.9
  if(!direct&&(!walk.marked||walk.distance>160||walk.path.length>15))return
  const last=direct?origin:walk.path.at(-2)
  const wait=waitPoint(life,n,player,to,last)
  if(!wait)return
  const points=direct?[origin,wait]:[origin,...walk.path.slice(1,-1),wait]
  if(!direct&&!clearPavement(life,origin,points[1])&&gap(origin,walk.path[0])<9&&
     clearPavement(life,origin,walk.path[0]))points.splice(1,0,walk.path[0])
  let stripes
  for(let i=1;i<points.length-1;i++){
    const a=points[i-1],b=points[i]
    if(clearPavement(life,a,b))continue
    // A transfer can cross a marked road. Signal phases and yielding
    // then follow the same rules as every other pedestrian.
    if(stripes||gap(a,b)>28)return
    const crossing=routeCrossing(life,{...a,pace:n.pace,variant:n.variant},b)
    if(!crossing)return
    stripes={i,crossing}
  }
  if(!direct&&!stripes)return
  return {points,stripes,to,i:1,remaining:Infinity,stamp:life.time,expires:life.time+48+walk.distance}
}

export function offerChange(life,bus,n,player){
  if(!bus.lastPlatform||!bus.line?.stops||!n.leaveBus?.target||life.wanted||life.shots?.until>life.time)return
  const trip=life.journey
  const shared=trip?.plan.transfer&&trip.index<=2&&trip.plan.legs[1].to.stop===bus.lastPlatform
  if(!shared&&(n.variant%3===0||life.hooks.busy?.()))return
  let moving=0
  for(const p of life.people)if(p.connection&&++moving>=(life.quality===0?1:2))return
  const other=shared?null:life.cars.find(c=>c.transit&&c!==bus&&c.line!==bus.line&&
    c.next&&distance2(c.next,bus.lastPlatform)<84**2&&c.hp>0&&!c.fire)
  if(!shared&&!other)return
  const list=connections(life).byLine.get(bus.line)
  const from=list?.find(q=>q?.stop===bus.lastPlatform)
  const next=shared?trip.plan.legs[3].from.stop:other.next
  const change=from?.changes.find(q=>q.to.stop===next)
  if(!change||life.servingStop?.(change.to.platform,next)===false)return
  const job=changePath(life,n,player,change)
  if(!job)return
  n.connection=job
  n.nextChat=n.noRide=job.expires
  return true
}

function end(life,n){
  n.connection=null
  n.noRide=life.time+21
  n.nextChat=life.time+3
  n.rejoin=true
  n.glance=0
  return false
}

export function stepChange(life,n,player,dt,walk){
  const c=n.connection
  if(n.crossing){
    stepCrossing(life,n,player,dt,walk)
    if(!n.crossing){
      if(n.rejoin)return end(life,n)
      c.i++
      c.stamp=life.time
      c.remaining=Infinity
    }
    return true
  }
  if(life.time>c.expires||life.wanted||life.time-c.stamp>5.4)return end(life,n)
  if(n.rejoin)n.rejoin=false
  const stop=c.to
  if(c.stripes?.i===c.i){
    n.crossing=c.stripes.crossing
    n.crossing.stamp=life.time
    return true
  }
  const p=c.points[c.i]
  const d=gap(n,p)
  if(d<c.remaining-.25){c.remaining=d;c.stamp=life.time}
  if(d<.165){
    c.i++
    c.remaining=Infinity
    if(c.i<c.points.length)return true
    if(!freePoint(life,n,player,n)||life.servingStop?.(stop.platform,stop.stop)===false)return end(life,n)
    n.connection=null
    n.rejoin=true
    n.noRide=0
    n.waiting=stop.platform
    n.preferredStop=stop.stop
    n.rest=life.time+47+n.variant%15
    n.facePlace={x:stop.axis.x-stop.axis.u*14,z:stop.axis.z-stop.axis.v*14}
    n.nextChat=n.rest
    n.lastStop=n.rest+41
    n.speed=0
    n.gesture='idle'
    return true
  }
  n.gesture='walk'
  if(n.waitForCar||!walk(life,n,player,dt,yawTo(n,p),Math.min(d/dt,Math.max(n.pace,1.39)),true)){
    n.gesture='idle'
    n.speed=0
  }
  return true
}
