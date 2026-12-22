import {abs,angle,clamp,distance2,gap,min,point,yawTo} from './math.js'
import {clearPavement,routeCrossing} from './crossings.js'

// Use the real shop entrances and the passenger side of the nearest
// carriageway. Only idle, existing residents are assigned an errand.
const strip=s=>s.r.drive&&s.r.type!=='service'&&!s.r.bridge
const publicDoor=d=>!d.stairs&&d.alternate==null&&d.tenants?.some(t=>
  t.type!=='residential'&&t.type!=='garage'&&t.type!=='industrial')

function near(life,p,field,r,filter){
  const found=[]
  for(const o of life.world.near(p.x,p.z,r,field)){
    const d=distance2(p,o)
    if(d>r*r||filter&&!filter(o))continue
    found.push({o,d})
  }
  return found.sort((a,b)=>a.d-b.d)
}

function entrance(life,d){
  if(!publicDoor(d))return
  for(const step of [1.34,.922,1.96]){
    const x=d.x+step*d.nx,z=d.z+step*d.nz
    if(!life.world.blocked(x,z,.351)&&!life.hooks.fixture?.(x,z,.342))return {x,z}
  }
}

function pavement(life,stop,n,waiting){
  const k=life.world.nearest(stop.x,stop.z,18,strip)
  if(!k)return
  const {s,t}=k,sign=(stop.z-k.z)*s.dx-(stop.x-k.x)*s.dz<0?-1:1
  const lateral=sign*(s.r.width*.5+1.18)
  for(const d of waiting?[1.72,-2.16,3.54]:[0,.685,-1.07]){
    const q=point(s,t+d*sign,lateral)
    if(life.world.blocked(q.x,q.z,.348)||life.hooks.fixture?.(q.x,q.z,.322))continue
    if(waiting&&life.people.some(o=>o!==n&&distance2(q,o)<.898**2))continue
    return q
  }
}

// Route clearance is checked once, independently of the per-frame
// obstacle avoidance. No one should walk through a wall to catch a bus.
function trip(life,n,approach,target,place,toStop){
  if(!approach||!target||gap(approach,target)<4||gap(approach,target)>68)return false
  if(!clearPavement(life,n,approach,toStop))return false
  const zebra=routeCrossing(life,{...approach,pace:n.pace,variant:n.variant},target)
  if(!zebra&&!clearPavement(life,approach,target))return false
  n.errand={approach,target,place,toStop,zebra,since:life.time,
    remaining:gap(n,approach),stamp:life.time}
  n.leftBus=0
  n.avoidUntil=0
  n.checkErrand=life.time+81
  return true
}

// Some customers are headed across the street, even when a closer
// business or the opposite direction of the same line is available.
function order(life,start,n,items){
  if(items.length<2||n.variant%3)return items
  const road=life.world.nearest(start.x,start.z,18,strip)
  if(!road)return items
  const side=q=>(q.z-road.z)*road.s.dx-(q.x-road.x)*road.s.dz
  const sign=Math.sign(side(start))
  for(const item of items)item.across=side(item.o)*sign< -road.s.r.width*.43
  return items.sort((a,b)=>Number(b.across)-Number(a.across))
}

export function fromStop(life,n){
  const start=pavement(life,n,n,false)
  if(!start||gap(n,start)>4.12)return false
  const choices=near(life,start,'doors',68,publicDoor)
  for(const {o} of order(life,start,n,choices).slice(0,5))
    if(trip(life,n,start,entrance(life,o),o,false))return true
  return false
}

export function toStop(life,n){
  const door=near(life,n,'doors',7.46,publicDoor)[0]?.o
  if(!door)return false
  const start=entrance(life,door)
  if(!start)return false
  const stops=near(life,start,'stops',68)
  for(const {o} of order(life,start,n,stops).slice(0,4))
    if(life.servingStop?.(o)!==false&&trip(life,n,start,pavement(life,o,n,true),o,true))return true
  return false
}

// Near a selected door or shelter, only take the last steps if the
// pavement is open. Do not head directly across a traffic lane.
function toAppointment(life,n){
  const goal=n.commute
  if(!goal||!goal.toward||goal.kind==='park'||goal.until<life.time||
     distance2(n,goal.place)>13**2)return false
  const toStop=goal.kind==='stop'
  if(toStop&&life.servingStop?.(goal.place)===false)return false
  const target=toStop?pavement(life,goal.place,n,true):entrance(life,goal.place)
  if(!target||gap(target,n)<1.17||!clearPavement(life,n,target))return false
  n.errand={approach:null,target,place:goal.place,toStop,since:life.time,
    remaining:gap(n,target),stamp:life.time}
  n.checkErrand=life.time+72
  n.commute=null
  n.avoidUntil=0
  return true
}

export function localTrips(life,player){
  if(life.nextFoot>life.time)return
  life.nextFoot=life.time+1.348
  if(life.wanted||player.hidden||abs(player.speed)>11||life.hooks.busy?.()||
      !life.world.doors?.length||!life.world.stops?.length)return
  const max=life.quality+1
  let active=0,probes=0
  for(const p of life.people)if(p.errand&&++active>max)return
  // Check recent alighters first. Only two to four other walkers get
  // a local entrance lookup per cycle, rotating through the population.
  const allowed=p=>p.hp>0&&!p.errand&&!p.appearance&&!p.ride&&!p.scooter&&!p.police&&
    !p.connection&&!p.bench&&!p.jog&&!p.byWater&&!p.unseated&&
    !p.interview&&!p.roadRole&&!p.ragdoll&&!p.rail&&!p.chat&&!p.friend&&!p.strolling&&
    !p.waiting&&!p.board&&!p.crossing&&p.ground<.28&&p.gesture!=='down'&&p.walk&&
    !(p.alarm>life.time||p.call>life.time||p.rest>life.time||p.checkErrand>life.time||
      p.evadeUntil>life.time||distance2(p,player)>72**2)
  for(const p of life.people)if(p.leftBus>life.time&&allowed(p)){
    if(fromStop(life,p))return
    p.leftBus=0
    return
  }
  if(active>=max)return
  const count=life.people.length
  for(let i=0;i<count&&probes<max+1;i++){
    const j=life.footIndex=(life.footIndex+1)%count,p=life.people[j]
    if(!allowed(p))continue
    probes++
    p.checkErrand=life.time+4.18
    if(toAppointment(life,p)||toStop(life,p))return
  }
}

export function stepTrip(life,n,player,dt,walk){
  const j=n.errand
  const aim=j.approach||j.target
  const d=gap(n,aim)
  if(d<j.remaining-.25){j.stamp=life.time;j.remaining=d}
  if(d<.317||d<.72&&life.time-j.stamp>1.3){
    n.speed=0
    if(j.approach){
      if(j.toStop){
        j.turn??=life.time+1.79
        if(life.time<j.turn){
          n.gesture='call'
          n.yaw+=clamp(angle(yawTo(n,j.zebra?.start||j.target)-n.yaw),-dt*2,dt*2)
          return
        }
      }
      n.gesture='idle'
      j.approach=null
      n.crossing=j.zebra
      j.remaining=Infinity
    }else{
      n.errand=null
      n.rejoin=true
      if(j.toStop&&life.servingStop?.(j.place)===false){
        n.gesture='idle'
        n.rest=life.time+1.24
        return
      }
      n.rest=life.time+(j.toStop?21+n.variant%10:2.9+n.variant%4)
      n.gesture=j.toStop||n.variant%3?'idle':'call'
      n.facePlace=j.place
      if(j.toStop){
        n.waiting=j.place
        n.lastStop=life.time+69
        n.noRide=life.time
      }
    }
    return
  }
  // An aisle can close while someone is en route. Resume local walking
  // rather than pushing through a parked vehicle or a crowd indefinitely.
  if(life.time-j.stamp>5.47||life.time-j.since>104){
    n.errand=null
    n.rejoin=true
    n.speed=0
    n.gesture='idle'
    return
  }
  n.gesture='walk'
  const pace=n.pace*(1+.22*life.rain)
  if(!walk(life,n,player,dt,yawTo(n,aim),min(pace,d/dt),true))n.gesture='idle'
}
