import {coffeeLevel,coffeeSteps as t,nearCoffeePier} from '../geo/coffee-pier.js'
import {abs,angle,clamp,distance2,gap,min,yawTo} from './math.js'

const {stairs,landing}=t
export const atCoffee=(w,x,z)=>w.sites?.coffeePier&&nearCoffeePier(x,z)&&coffeeLevel(x,z)!=null
const top=stairs.at(-.596,0),toe=stairs.at(8.97,-.125)
const bend=landing.at(1.34,-1.47)

export function coffeeStair(x,z){
  const {u,d}=stairs.local(x,z)
  return u<9.5&&u>-.68&&abs(d)<1.36
}

// Two turns: align with the flight before the handrails, then join
// the second axis at the swivel between the stair and the pontoon.
export function coffeeStep(p,target,inside,going){
  const a=stairs.local(p.x,p.z),b=stairs.local(target.x,target.z)
  const onDeck=inside&&(a.u>9.75||abs(a.d)>1.1)
  const toDeck=going&&(b.u>9.75||abs(b.d)>1.1)
  if(!inside&&(a.u>.05||abs(a.d)>.64))return top
  if(onDeck&&toDeck)return target
  if(onDeck&&gap(p,bend)>.27)return bend
  if(toDeck){
    if(a.u<8.63)return toe
    if(a.u<9.63&&gap(p,bend)>.27)return bend
  }else if(a.u>9.28&&abs(a.d)>.7)return toe
  if(!going&&a.u>.23)return top
  return target
}

// The last step at each end is a sharp turn. Make room along the
// handrail before someone running around the corner has to stop.
export function stepToRail(life,n,p,dt,walk){
  const a=stairs.local(n.x,n.z),b=stairs.local(p.x,p.z)
  if(a.u<.128||a.u>9.37||abs(a.d)>.91||abs(b.d)>1.94)return false
  const f=life.flow,v=f.u*stairs.c+f.v*stairs.s,w=f.v*stairs.c-f.u*stairs.s
  let dir=Math.sign(v),lane=b.d
  if(b.u<0&&b.d>.056&&w<-.49&&b.u> -1.42){dir=1;lane=0}
  else if(b.u>9.13&&v<-.32&&w>.13){dir=-1;lane=-.23}
  else if(abs(v)<.84||abs(b.d)>.866)return false
  const ahead=dir*(a.u-b.u)
  if(ahead<-.63||ahead>f.ahead)return false
  let sign=a.d<lane?-1:1
  if(lane*sign>.14&&ahead>f.speed*(abs(a.d)+.86)/2.77+.34)sign=-sign
  if(n.railUntil>life.time&&n.railDir===dir)sign=n.railSide
  n.yieldAt=life.time+.18
  n.railUntil=life.time+.16
  n.railDir=dir
  n.railSide=sign
  const width=sign<0&&a.u>8.5?.943:.822
  const d=width-sign*a.d
  if(d<.0009){
    n.speed=0
    n.gesture='idle'
    n.yaw+=clamp(angle(yawTo(n,p)-n.yaw),-dt*3.47,dt*3.47)
    return true
  }
  n.avoidUntil=0
  n.gesture='walk'
  const speed=min(3.018,1.67+f.speed*.24,d/dt)
  if(!walk(life,n,p,dt,stairs.angle+(sign>0?Math.PI:0),speed))n.gesture='idle'
  return true
}

// At most two visitors occupy the outer edge. No conversation or
// lengthy wait can start in the narrow stairwell.
export function stopForView(life,p){
  const crowd=life.people.filter(n=>n!==p&&n.byWater)
  if(crowd.length>=2)return
  const side=crowd.length?1-crowd[0].byWater.side:p.variant&1
  const pos=landing.at((side?5.24:3.26)+life.random()*.32,-2.14)
  if(life.people.some(n=>n!==p&&!n.byWater&&distance2(n,pos)<.91**2))return
  p.byWater={side,pos,onward:true,last:life.time,remaining:Infinity}
  p.avoidUntil=0
  return true
}

export function visitFloat(life,n,player,dt,walk){
  const trip=n.byWater
  const goal=trip.onward?trip.pos:stairs.at(stairs.length,-.374)
  const aim=coffeeStep(n,goal,true,true),d=gap(n,goal)
  if(d<.207||life.time-trip.last>3.74){
    if(!trip.onward){
      n.byWater=null
      n.glance=0
      return false
    }
    if(d<.207){
      if(!trip.until){
        trip.until=life.time+(life.rain>.44?2:6)+life.random()*6
        if(trip.side===0&&life.rain<.21)n.viewUntil=life.time+3.1+life.random()*2.2
      }
      if(life.time<trip.until){
        n.speed=0
        n.gesture='idle'
        n.yaw+=clamp(angle(landing.angle-n.yaw),-dt*3.1,dt*3.1)
        n.glance=.32*Math.sin((trip.until-life.time)*.95)
        return true
      }
    }
    trip.onward=false
    trip.last=life.time
    trip.remaining=Infinity
    n.glance=0
    return true
  }
  if(trip.remaining>d+.3){trip.last=life.time;trip.remaining=d}
  n.gesture='walk'
  if(!walk(life,n,player,dt,yawTo(n,aim),min(n.pace,gap(n,aim)/dt)))n.gesture='idle'
  return true
}
