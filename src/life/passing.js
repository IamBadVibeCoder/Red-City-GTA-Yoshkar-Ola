import {abs,min,max,sin,cos,clamp,gap,angle,yawTo,insideCar,streetBodies,distance2,vehicleLength,vehicleWidth} from './math.js'
import {collision,canFit} from './road-space.js'
import {carriageway} from './lanes.js'
import {paved} from './junction.js'

// Local axes of the unobstructed lane. Offsets are measured from the
// driver's initial course, even as the car turns during the lane change.
const along=(s,p)=>(p.x-s.x)*s.u+(p.z-s.z)*s.v
const across=(s,p)=>(p.z-s.z)*s.u-(p.x-s.x)*s.v
const ease=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
function position(s,t){
  const shift=s.shift*ease((t-s.start)/s.rise)*(1-ease((t-s.exit)/s.fall))
  return {x:s.x+t*s.u-shift*s.v,z:s.z+t*s.v+shift*s.u}
}
function safeLine(life,c,s,player){
  const d=min(48,s.exit+s.fall)
  const half=vehicleWidth(c)*.5
  const streets=life.world.near(c.x,c.z,d+6,'segments').filter(q=>q.r?.drive)
  const cars=life.cars.filter(n=>{
    if(n===c||distance2(c,n)>=(d+7)**2)return false
    // A row moving in the same lane will clear its current position
    // before we have pulled over. Keep the full safety check for any
    // stopped, slow or turning vehicle and for every neighbouring lane.
    if(!s.emergency||n.speed<2||abs(across(s,n))>.5||cos(n.yaw-s.yaw)<.98)return true
    const closing=max(0,1-n.speed/max(3.5,c.speed))
    return along(s,n)-d*closing<(vehicleLength(c)+vehicleLength(n))*.5+1
  })
  const people=streetBodies(life).filter(n=>(n.hp>0||n===life.emergency?.person)&&!n.scooter?.ai?.proxy&&distance2(c,n)<(d+4)**2)
  if(!player.car&&!player.passenger&&!player.hidden)people.push(player)
  for(const n of life.people)if(n.scooter?.ai?.proxy)cars.push(n.scooter.ai.proxy)
  for(let t=max(.3,s.start-1);t<=d;t+=.89){
    const p=position(s,t)
    p.yaw=yawTo(p,position(s,t+.2))
    p.variant=c.variant;p.model=c.model;p.bike=c.bike
    if(!paved(streets,p,half)||life.hooks?.fixture?.(p.x,p.z,half*.89)||
       !canFit(life.world,c,p,p.yaw))return false
    for(const n of cars)if(collision(c,p,p.yaw,n))return false
    for(const n of people)if(insideCar(n,p,.52))return false
  }
  return true
}

// Oncoming vehicles can be outside today's gap but would reach the
// passing lane before we clear it. Check the traffic from both ends.
function unsafeGap(life,c,s){
  const from=along(s,c),until=s.exit+s.fall*.55
  const duration=(until-from)/max(3,min(7,c.speed))+.65
  for(const n of life.cars){
    if(n===c||n===s.other||abs(n.speed)<.35)continue
    const front=along(s,n),side=across(s,n)
    // Two rows can pull aside together. A following driver already in
    // this queue does not enter the space being opened for the siren.
    if(s.emergency&&front<=from-.45*(vehicleLength(c)+vehicleLength(n))&&
       abs(side)<.56&&cos(n.yaw-s.yaw)>.98&&n.speed>=0)continue
    const margin=(vehicleWidth(c)+vehicleWidth(n))*.5+.29
    if(abs(side-s.shift)>margin)continue
    const velocity=n.speed*cos(n.yaw-s.yaw)
    const reach=front+velocity*duration
    if(velocity<-.24&&front>from-1&&reach<until+3)return true
    if(velocity>.24&&front<from+1&&reach>until-4.8)return true
  }
  return false
}
function course(life,c,goal){
  const hit=life.world.nearest?.(c.x,c.z,9)
  if(!hit||!hit.s.r.drive||hit.s.r.width<4.26)return
  const {s}=hit
  const sign=s.dx*sin(c.yaw)-s.dz*cos(c.yaw)>0?1:-1
  const u=s.dx*sign,v=s.dz*sign,yaw=Math.atan2(u,-v)
  if(abs(angle(yaw-c.yaw))>.21||abs(angle(yaw-yawTo(c,goal)))>.3)return
  const lane=(c.z-hit.z)*u-(c.x-hit.x)*v
  const bound=s.r.width*.5-vehicleWidth(c)*.5-.14
  return {x:c.x,z:c.z,u,v,yaw,lane,bound,oneway:s.r.oneway,dual:!!carriageway(s)}
}

function obstacle(life,c,goal,player,b){
  const s=course(life,c,goal)
  if(!s)return
  s.other=b
  const diff=b.yaw-s.yaw,a=abs(cos(diff)),k=abs(sin(diff))
  const f=along(s,b),side=across(s,b)
  const reach=(vehicleLength(c)+vehicleLength(b)*a+vehicleWidth(b)*k)*.5+.84
  const width=(vehicleWidth(c)+vehicleWidth(b)*a+vehicleLength(b)*k)*.5+.41
  if(f<reach+3.4||abs(side)>width-.18||goal.turn&&gap(c,goal)<f+2.3)return
  const first=side<-.08?1:-1
  for(const sign of [first,-first]){
    const shift=side+sign*width
    if(abs(s.lane+shift)>s.bound)continue
    const bend=max(7.6,abs(shift)*3.7)
    s.start=max(0,f-reach-bend)
    s.rise=f-reach-s.start
    if(s.rise<max(4.2,abs(shift)*2.34))continue
    s.shift=shift
    s.exit=f+reach
    s.fall=bend
    if(unsafeGap(life,c,s)){
      // Leave space to steer out when the opposing lane clears.
      c.holdLane=max(0,f-reach-bend+1.6)
      continue
    }
    if(!safeLine(life,c,s,player))continue
    return s
  }
}

function escort(life,c,goal,player,b){
  const s=course(life,c,goal)
  if(!s||goal.turn&&gap(c,goal)<12)return
  s.other=b
  s.emergency=true
  // Split a wave of traffic at the approaching unit. Keep clear of the
  // median on a road carrying opposing traffic, even at a narrow pinch.
  const side=across(s,b)
  const sign=(s.oneway||s.dual)&&side>.19?-1:1
  const limit=sign>0||s.oneway?s.bound:-vehicleWidth(c)*.5-.14
  const room=min(2.69,limit-sign*s.lane)
  const need=(vehicleWidth(c)+vehicleWidth(b))*.5+.32-abs(side)
  if(need<=0||room<.19)return
  const target=min(room,max(.42,need+.26)),least=min(room,max(.26,need))
  s.start=.12
  for(let amount=target;;amount=max(least,amount-.15)){
    s.shift=sign*amount
    s.rise=max(4.5,amount*3.1)
    s.exit=s.rise+3
    s.fall=s.rise
    if(!unsafeGap(life,c,s)&&safeLine(life,c,s,player)){
      s.exit=Infinity
      return s
    }
    if(amount<=least)return
  }
}

function request(life,c,goal,player){
  const ux=sin(c.yaw),uz=-cos(c.yaw)
  const half=vehicleWidth(c)*.5
  let nearest,dist=32,priority,priorityDistance=68
  for(const b of life.cars){
    if(b===c||distance2(b,c)>(b.siren?68:42)**2)continue
    const siren=b.siren&&b.hp>0&&b.speed>1
    if(!siren&&!b.parked&&b.hp>0&&!b.fire&&!(b.hazard&&abs(b.speed)<.2))continue
    const x=b.x-c.x,z=b.z-c.z,front=x*ux+z*uz,side=z*ux-x*uz
    if(siren&&front< -3&&abs(side)<3.15&&cos(b.yaw-c.yaw)>.86){
      if(-front>min(priorityDistance,35+max(0,b.speed-c.speed)*1.8))continue
      priorityDistance=-front
      priority=b
      continue
    }
    if(siren||front<=1.5||front>dist||b.transit)continue
    const width=half+(vehicleWidth(b)*abs(cos(b.yaw-c.yaw))+vehicleLength(b)*abs(sin(b.yaw-c.yaw)))*.5+.21
    if(abs(side)>width)continue
    nearest=b
    dist=front
  }
  if(priority){
    const s=escort(life,c,goal,player,priority)
    if(s)return s
  }
  if(!nearest)return
  return obstacle(life,c,goal,player,nearest)
}

export function passing(life,c,goal,player){
  let s=c.weave
  if(s){
    const t=along(s,c),b=s.other
    if(s.emergency&&s.exit===Infinity){
      if(b.speed<.36)s.stoppedAt??=life.time
      else s.stoppedAt=null
      if(!b.siren||b.hp<=0||along(s,b)-t>6.8||distance2(b,c)>70**2||
         s.stoppedAt!=null&&life.time-s.stoppedAt>3.7||
         cos(b.yaw-s.yaw)<.72||abs(across(s,b))>4.5||!life.cars.includes(b)){
        // Keep the corridor open until the last unit of the convoy has
        // passed. A change of course or a silent siren releases it early.
        let next,best=54
        for(const n of life.cars){
          if(n===b||!n.siren||n.hp<=0||n.speed<1||cos(n.yaw-s.yaw)<.86)continue
          const d=t-along(s,n)
          if(d< -6.8||d>best||abs(across(s,n))>3.15)continue
          next=n
          best=d
        }
        if(next){s.other=next;s.stoppedAt=null}
        else s.exit=max(s.rise+1,t+.72)
      }
    }
    if(t>s.exit+s.fall-.45||t< -3||abs(across(s,c))>6||
       goal.turn&&gap(c,goal)<5||c.wait>6&&t<s.start+.21)s=c.weave=null
    else if(!s.emergency&&t<s.start+.16&&(abs(b.speed)>.5||unsafeGap(life,c,s)))s=c.weave=null
  }
  if(!s&&!(life.time<c.checkLane)){
    c.checkLane=life.time+.324
    c.holdLane=Infinity
    s=c.weave=request(life,c,goal,player)
  }
  if(!s)return
  const t=along(s,c)
  const sign=Math.sign(s.shift)
  if(t<s.start+s.rise-.36)c.turn=sign
  else if(t>s.exit+s.fall-.6)c.turn=0
  else c.turn=t>s.exit-max(1.7,c.speed*.7)?-sign:0
  return s
}
export function passHeading(c){
  const s=c.weave
  const look=min(4.1,1.94+c.speed*.17)
  return yawTo(c,position(s,along(s,c)+look))
}
