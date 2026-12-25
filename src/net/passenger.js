import {vehicleEntry} from '../garage.js'
import {angle} from '../life/math.js'
import {cancelTrip} from '../life/journey.js'
import {isTransit} from './seats.js'

// A ride is only a local camera/audio anchor. The driver's network actor
// owns the single rendered vehicle and the server owns all seat changes.
function anchor(host,seat){
  const key=host.car
  const shape=vehicleEntry(key==='taxi'?'cab':key)?.shape
  const transit=isTransit(host)
  const police=key==='police'||key==='patrol'||key==='patrolVan'||key==='3'
  const variant=shape?.variant??(transit?4:key==='patrolVan'?2:police?3:/^[0-2]$/.test(key)?Number(key):0)
  return {netRide:true,driverId:host.id,driverName:host.name,seat,key,variant,
    model:shape?.model||(key==='patrolVan'?key:undefined),police,cab:key==='taxi'||key==='cab',
    transit,bus:key==='bus',trolley:transit&&key!=='bus',shortBus:host.shortBus,
    routeNumber:host.routeNumber||'',color:host.paint??shape?.color,hp:100}
}

function align(g,host,dt){
  const p=g.player,c=p.passenger
  p.x=c.x=host.x
  p.z=c.z=host.z
  p.yaw=c.yaw=host.yaw
  p.ground=c.ground=host.y??host.ground??0
  p.speed=c.speed=host.speed||0
  p.y=p.vy=0
  if(g.t-g.lookAt>1.45)g.cameraYaw+=angle(c.yaw-g.cameraYaw)*Math.min(1,dt*2)
}

export function followPassenger(g,elapsed){
  const c=g.player?.passenger
  if(!c?.netRide)return
  const host=g.net.actors.get(c.driverId)
  if(host&&!host.dead)align(g,host,Math.min(elapsed,.2))
}

export function resetPassenger(g,pose){
  const p=g.player
  if(!p?.passenger?.netRide)return false
  g.vehicleView=p.passenger.previousView
  p.passenger=null
  p.speed=p.y=p.vy=0
  if(pose&&Number.isFinite(pose.x)&&Number.isFinite(pose.z)){
    p.x=pose.x;p.z=pose.z
    p.ground=pose.y??pose.ground??0
    if(Number.isFinite(pose.yaw))p.yaw=pose.yaw
    g.cameraYaw=p.yaw;g.pitch=.16;g.lookAt=g.t
    g.plan?.()
    g.sound?.fx?.('enter')
  }
  g.input?.clear?.()
  if(g.phoneOnRide)g.ui?.close?.()
  return true
}

export function syncPassenger(g,me,players){
  const p=g.player
  if(!p)return
  const host=me.ridingWith&&!me.dead&&players.find(q=>q.id===me.ridingWith)
  if(!host||host.dead||!host.car||host.room||host.id===me.id||host.ridingWith){
    resetPassenger(g,me)
    return
  }
  const previous=p.passenger
  if(previous?.netRide&&previous.driverId===host.id&&previous.key===host.car){
    previous.seat=me.seat
    return
  }
  // An admission can cross an action already accepted locally. Never
  // commandeer another vehicle or destroy an unrelated passenger trip.
  if(p.car||p.scooter||p.boat||p.rail||p.ride||p.swimming||p.terrace||p.pullUp||p.wheelPass||
     p.climb||p.support||p.descent||p.ragdoll||previous&&!previous.netRide||g.room||g.hire){
    g.net.leavePassenger()
    return
  }
  if(g.life){
    cancelTrip(g.life)
    g.life.requested=null
  }
  p.passenger=anchor(host,me.seat)
  // Remote models have no local cabin. Terrain tilt and sound also
  // consult vehicleView directly, so restore the preference on exit.
  p.passenger.previousView=previous?.netRide?previous.previousView:g.vehicleView
  g.vehicleView='follow'
  p.swing=null;p.dodge=0;p.blocking=false
  g.weapon=g.reloadUntil=0;g.aiming=g.lockAim=g.cover=false
  g.findOpponent=null
  const actor=g.net.actors.get(host.id)||host
  align(g,actor,0)
  g.pitch=p.passenger.transit?.29:.206;g.cameraYaw=p.yaw;g.lookAt=g.t
  g.input?.clear?.()
  g.sound?.fx?.('enter')
}
