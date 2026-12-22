// Civilian conflict belongs to a specific person. No hostile flag, mission
// team or police targeting group is created by a street argument.
import {abs,angle,clamp,distance2,gap,min,max,yawTo} from './math.js'
import {doorPoint} from './door-room.js'
import {obstruction} from './perception.js'
import {reachFor} from '../strike-reach.js'

const gun=(life,p,n)=>p.armed&&!p.car&&!p.passenger&&!p.hidden||
  life.shots?.until>life.time&&distance2(life.shots,n)<27**2||
  life.firedAt!=null&&life.time-life.firedAt<3.2
const capable=n=>n.hp>45&&(n.variant??0)<28&&!n.shopping
const canArgue=(life,n,p)=>capable(n)&&!gun(life,p,n)&&!life.hooks.urgent?.()&&
  !life.yielding&&!life.inspection&&life.wanted<2&&!p.hidden&&!p.passenger&&!p.swimming&&!p.boat
const turn=(n,yaw,dt)=>n.yaw+=clamp(angle(yaw-n.yaw),-dt*7.7,dt*7.7)

function cancelSwing(n){
  n.punch=0;n.blocking=false
  if(n.confront)n.confront.contact=0
}
function finish(life,n,retreat){
  cancelSwing(n)
  n.handsUp=0
  n.confront=null
  n.rejoin=true
  if(retreat)n.frightUntil=life.time+18
  n.alarm=retreat?life.time+2.9:0
  n.rest=0
  if(n.hp>0&&!n.ragdoll)n.gesture='idle'
  return false
}

// A persistent disposition derived from the actor's routine. No random
// draws in the frame loop and no change to junction or traffic choices.
function temperament(n){
  if(Number.isFinite(n.driverTemper))return n.driverTemper
  if(Number.isFinite(n.temper))return n.temper
  const hash=n.routine??((Math.imul(Math.round(n.x*8),0x51b9ae17)^
    Math.imul(Math.round(n.z*8),0x1b873593)^Math.imul(n.variant||0,0x119de1f3))>>>0)
  return n.temper=(Math.imul(hash^hash>>>13,0x27d4eb2d)>>>0)/4294967296
}

export function reactTo(life,n,p,reason){
  if(!p||n.hp<=0||n.police||n.hostile||n.rail||n.interview||n.responder||n.roadRole||
    n.customer||n.embarked||n.ride||n.evacuating||n.hidden||n.appearance||n===life.meeting?.person)return false
  const t=life.time,temper=temperament(n)
  const threshold=reason==='punch'?.54:reason==='impact'?.67:reason==='driver'&&n.angryCollision?.hits>1?.43:.60
  const stand=reason!=='shot'&&reason!=='weapon'&&temper>=threshold&&canArgue(life,n,p)&&
    !life.people.some(other=>other!==n&&other.hp>0&&other.confront?.fight)
  const after=max(t,n.down||0)
  const protest=!stand&&temper>=.38&&n.hp>=39&&reason!=='punch'&&reason!=='shot'&&reason!=='weapon'&&!gun(life,p,n)
  const fear=!stand&&!protest&&n.hp>=27&&temper>.21
  cancelSwing(n)
  n.threat={x:p.x,z:p.z}
  n.nextChat=t+16
  n.noRide=t+12
  n.rest=0
  n.rejoin=true
  n.alarm=after+(stand?7.2:4.7)
  n.handsUp=0
  n.confront=stand||fear||protest?{fight:stand,fear,reason,temper,
    ready:after+.43+(1-temper)*.55,until:after+(stand?7:protest?3.7:3.1),
    swings:0,limit:temper>.83?3:2}:null
  return !!stand
}

export function confrontDriver(life,n,player=life.player){
  return reactTo(life,n,player,'driver')
}

function hit(life,n,p,q){
  q.contact=0
  if(p.dodge||p.ragdoll||p.hp<=0||p.y>.37||abs((p.ground||0)-(n.ground||0))>.41||
    abs(angle(yawTo(n,p)-n.yaw))>.78||gap(n,p)>reachFor(n,p)+.074||
    obstruction(life,n,p)||life.hooks.fixture?.((n.x+p.x)*.5,(n.z+p.z)*.5,.19))return
  if(p.blocking&&abs(angle(yawTo(p,n)-p.yaw))<1.59){
    life.hooks.streetStrike?.(n,'block')
    q.ready+=.63
  }else{
    life.hooks.streetStrike?.(n,'punch')
    p.hitReaction=.23
    life.hooks.damage?.(n.strike==='jab'?5:7)
  }
}

// Uses the same collision-aware walk as the rest of the crowd. An actor
// can approach a stopped car, but will never punch someone through glass.
export function stepConfrontation(life,n,p,dt,walk){
  const q=n.confront,t=life.time
  if(!q)return false
  if(n.hp<=0||n.ragdoll||p.hidden||p.passenger||p.boat||p.swimming||p.rail||p.hp<=0||
    p.ragdoll||life.yielding||distance2(n,p)>14**2||abs((n.ground||0)-(p.ground||0))>1.3)return finish(life,n,false)
  if(q.fight&&!canArgue(life,n,p)||!q.fear&&gun(life,p,n)){
    n.threat={x:p.x,z:p.z}
    return finish(life,n,true)
  }
  if(t>q.until)return finish(life,n,q.fear)
  if(n.call>t||n.evadeUntil>t){
    cancelSwing(n)
    return false
  }
  if(n.hitReaction>.04){
    n.speed=0
    return true
  }
  n.speed=0
  n.gesture='idle'
  const yaw=yawTo(n,p)
  const vehicle=p.car||p.scooter
  if(vehicle&&abs(vehicle.speed)>1.65){
    n.threat={x:p.x,z:p.z}
    return finish(life,n,true)
  }
  if(q.fear){
    turn(n,yaw,dt)
    n.handsUp=min(1,n.handsUp+dt*4.9)
    q.flustered=(q.flustered||0)+dt
    if(q.flustered>.64+q.temper*.67)return finish(life,n,true)
    return true
  }
  if(!q.warned){
    q.warned=true
    if(q.reason==='impact'||q.reason==='driver')life.voice?.(n,'traffic',0)
    else if(!(life.objectionUntil>t)&&(q.reason==='punch'||q.reason==='theft')){
      const event=q.reason==='theft'?'riverRide':'rideThreat'
      if(life.voice?.(n,event,1))life.objectionUntil=t+13
    }
  }
  if(!q.fight||vehicle||p.ride){
    cancelSwing(n)
    const car=p.car
    if(q.fight&&car&&!car.transit&&!p.ride&&!car.fire&&abs(car.speed)<.48){
      const door=doorPoint(car,0,.83)
      const d=gap(n,door)
      if(d>.53&&d<10&&t<q.until-1.6){
        n.gesture='walk'
        walk(life,n,p,dt,yawTo(n,door),min(2.44,(d-.36)/dt))
        return true
      }
    }
    turn(n,yaw,dt)
    n.gesture='wave'
    return true
  }
  const d=gap(n,p)
  if(d>8.5||obstruction(life,n,p))return finish(life,n,false)
  turn(n,yaw,dt)
  n.punch=max(0,n.punch-dt)
  if(q.contact&&q.contact<=t)hit(life,n,p,q)
  if(n.punch>0)return true
  if(q.swings>=q.limit)return finish(life,n,true)
  if(!q.strike)q.strike=q.swings%2?'cross':'jab'
  n.strike=q.strike
  n.blocking=t<q.ready-.19&&d<2.12&&q.temper>.71
  const reach=reachFor(n,p)
  if(d>reach+.024){
    n.gesture='walk'
    walk(life,n,p,dt,yaw,min(3.35,(d-reach+.008)/dt))
  }else if(t>=q.ready&&abs(angle(yaw-n.yaw))<.32){
    n.punch=q.strike==='jab'?.29:.34
    n.blocking=false
    q.contact=t+n.punch*.43
    q.swings++
    q.strike=null
    q.ready=t+1.24+(1-q.temper)*.82
    life.hooks.streetStrike?.(n,'swing')
  }
  return true
}
