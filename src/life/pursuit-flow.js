import {abs,min,max,clamp,sin,cos,sqrt,angle,distance2,vehicleWidth,vehicleLength}from './math.js'
import {canFit}from './road-space.js'

// A short-lived reservation lets one crew pass on each side. The
// third crew follows. The driver who has already pulled alongside
// keeps that side while the road turns, or drops back if it closes.
export function passSite(life,c,player,forward,lead){
  if(life.wanted<4||!life.seen||life.search||!player.car||player.hidden)return null
  const ux=sin(player.yaw),uz=-cos(player.yaw)
  const left=(c.z-player.z)*ux-(c.x-player.x)*uz
  let side=abs(left)>1.4?Math.sign(left):c.rank%2?-1:1
  const current=c.flankSide&&c.passUntil>life.time
  if(current)side=c.flankSide
  const front=forward>6
  const along=front?lead:clamp(lead+forward*.47,3.8,lead)
  const radius=vehicleWidth(c)*.5
  const yaw=player.yaw
  for(const sign of [side,-side]){
    if(sign!==side&&(current||abs(left)>1.68&&forward> -8))break
    let claimed=false
    for(const n of life.cars){
      if(n===c||!n.siren||n.blockade||n.hp<=0||n.parked||
        n.flankSide!==sign&&!(front&&n.passFront&&n.flankSide)||
        !(n.passUntil>life.time)||distance2(n,player)>47**2)continue
      claimed=true
      break
    }
    if(claimed)continue
    const cross=sign*(front?.36:(vehicleWidth(c)+vehicleWidth(player.car))*.5+1.09)
    const q={x:player.x+ux*along-uz*cross,z:player.z+uz*along+ux*cross}
    // Avoid re-querying the exact same lane on every animation step.
    const reuse=current&&c.passFront===front&&c.passInspect>life.time&&
      abs(angle(yaw-c.passYaw))<.17
    if(!reuse){
      const road=life.world.nearest(q.x,q.z,9)
      if(!road||!road.s.r.drive||road.d+radius>road.s.r.width*.5+.12||
         abs(ux*road.s.dx+uz*road.s.dz)<.83||!canFit(life.world,c,q,yaw))continue
      c.passInspect=life.time+.179
      c.passYaw=yaw
      c.passFront=front
    }
    c.flankSide=sign
    c.passUntil=life.time+.32
    return q
  }
  return null
}

// A group of civilian vehicles has each opened some space to one side.
// Their original street tangent is a steadier reference than the yaw of
// the moving police car. Reconstruct the path between the inner mirrors.
function corridor(life,c){
  let nearest=33,road
  for(const n of life.cars){
    const s=n.weave
    if(!s?.emergency||s.exit!==Infinity||n===c||distance2(n,c)>34**2||
       cos(s.yaw-c.yaw)<.91)continue
    const x=n.x-c.x,z=n.z-c.z,lead=x*s.u+z*s.v
    if(lead< -4||lead>nearest||abs(z*s.u-x*s.v)>4.4)continue
    if(s.other!==c&&distance2(c,s.other)>52**2)continue
    nearest=lead
    road=s
  }
  if(!road)return null
  let low=-Infinity,high=Infinity,pace=17.6
  const {u,v}=road
  for(const n of life.cars){
    const s=n.weave
    if(!s?.emergency||s.exit!==Infinity||cos(s.yaw-road.yaw)<.96)continue
    const x=n.x-c.x,z=n.z-c.z,lead=x*u+z*v,side=z*u-x*v
    if(lead< -5||lead>nearest+9.4||abs(side)>4.4)continue
    const cross=(vehicleWidth(c)+vehicleWidth(n))*.5+.16
    if(s.shift>0)high=min(high,side-cross)
    else low=max(low,side+cross)
    if(low>high)pace=min(pace,max(0,lead-(vehicleLength(c)+vehicleLength(n))*.5-1.6)+n.speed)
  }
  const both=low!==-Infinity&&high!==Infinity
  const center=both?(low+high)*.5:low===-Infinity?min(0,high-.18):max(0,low+.18)
  if(abs(center)>2.47)return null
  const correction=Math.atan2(center,clamp(nearest*.66,4.2,13))
  if(both&&high-low<.26)pace=min(pace,11.4)
  return {diff:angle(road.yaw-c.yaw+correction),pace}
}

// Match a slower vehicle's speed before the bumpers meet. Use the
// largest avoidance correction once, instead of summing several sharp
// steering inputs when a whole row is waiting at the lights.
export function followTraffic(life,c,ignored,diff,pace,ready){
  const u=sin(c.yaw),v=-cos(c.yaw)
  if(c.waitFor&&c.recheck<=life.time)c.waitFor=null
  const open=ready&&abs(diff)<.62?corridor(life,c):null
  c.corridor=!!open
  if(open){
    diff=open.diff
    pace=min(pace,open.pace)
  }
  const front=vehicleLength(c)*.5,half=vehicleWidth(c)*.5
  const stop=max(11,min(43,7.3+c.speed*c.speed/17))
  let adjust=0,weight=0
  for(const n of life.cars){
    if(n===c||n===ignored||distance2(n,c)>(stop+4)**2)continue
    const x=n.x-c.x,z=n.z-c.z,lead=x*u+z*v,side=z*u-x*v
    if(lead<0)continue
    const alignment=cos(n.yaw-c.yaw),cross=abs(sin(n.yaw-c.yaw))
    const breadth=half+.5*(abs(alignment)*vehicleWidth(n)+cross*vehicleLength(n))
    if(abs(side)>breadth+.75)continue
    const length=front+.5*(abs(alignment)*vehicleLength(n)+cross*vehicleWidth(n))
    const peer=n.police&&n.siren&&!n.blockade
    const queue=peer&&alignment>.74&&n.speed>=0
    const room=lead-length-(queue?2.36+Math.min(1.8,c.speed*.15):peer?1.64:.91)
    const margin=breadth+(open ? .09 : peer ? .56 : .35)
    const velocity=max(0,(n.speed||0)*alignment)
    const near=abs(side)<margin||room<.95&&abs(side)<breadth+.12
    if(near){
      // Brake before a bend. Wait a little further back for a crew
      // turning in front of this one, so it has room for its tail.
      const distance=max(0,room)
      const brake=sqrt(velocity*velocity+17.4*distance)
      const capped=min(brake,velocity+distance*1.35)
      // Leave space behind a turning van, but avoid freezing two
      // crews indefinitely if both are facing a stopped vehicle.
      if(queue&&capped<1.17&&abs(c.speed)<1.9&&!(c.recheck>life.time)){
        c.recheck=life.time+3.86
        c.waitFor=n
      }
      const hold=queue&&c.waitFor===n&&c.recheck-life.time>2.42
      pace=min(pace,max(hold?0:1.17,capped))
    }
    if(peer&&alignment<-.66&&lead<12&&near&&!open){
      // A face-to-face encounter can trap both patrols at a bumper.
      // Let the higher-ranked vehicle clear first. The other crew
      // rolls back briefly while there is still steering room.
      if(lead<length+1.54&&abs(c.speed)<3.2&&!(c.shuntUntil>life.time)&&
          life.cars.indexOf(c)>life.cars.indexOf(n)){
        c.reverse=life.time+1.28
        c.shuntUntil=life.time+3.1
      }
      adjust=side>.24?-.84:.84
      weight=Infinity
    }
    if(open||lead>18||!near||weight>1/lead)continue
    const away=side>-.08?-1:1
    const strength=peer&&alignment>.83 ? .49 : 1.04
    adjust=away*(1-abs(side)/(margin+.22))*min(strength,10/lead)
    weight=1/lead
  }
  return {diff:diff+adjust,pace}
}
