import {abs,min,max,gap,distance2,angle,yawTo,clamp,sin,cos,vehicleWidth} from './math.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {active,inService,sees,inReach} from './perception.js'
import {walk,returnToPath} from './people.js'
import {moveCar} from './traffic.js'
import {approachDriver,patrolDoor} from './patrol-doors.js'
import {stationAim} from './overpass.js'
import {riverStep} from './river-pursuit.js'

// Only damage to street furniture and a settled, low-speed car bump
// qualify. No automatic tickets based on speed, lanes or traffic lights.
const reasons={
  glass:'Разбита витрина',stop:'Повреждена остановка',light:'Сбит светофор',
  bin:'Сбита урна',bench:'Повреждена скамья',sign:'Сбит знак',barrier:'Сломан шлагбаум',
  standard:'Повреждена опора',lamp:'Сбит фонарь',fence:'Повреждена ограда',
  picket:'Сломан забор',chain:'Повреждена ограда',minor:'Мелкое ДТП',
}
export const streetDamage=kind=>Object.hasOwn(reasons,kind)
const voice=(life,n,event)=>life.voice(n,event,Math.floor(life.random()*3),true)

function free(life,p){
  return p&&!p.hidden&&!p.swimming&&!p.armed&&!p.ragdoll&&!(p.hp<=0)&&!p.passenger&&!p.scooter&&
    !p.boat&&!p.wheelPass&&!p.terrace&&
    !p.car?.fire&&!(p.car?.hp<=0)&&!life.wanted&&!life.pending&&!life.pursuit&&!life.alarm&&
    !(life.shots?.until>life.time)&&!life.hooks.busy?.()
}

function witness(life,where,p){
  let nearest=null,dist=24**2
  for(const list of [life.people,life.cars]){
    for(const n of list){
      if(!active(n)||n.exitUntil||n.enterAt||n.returning||n.ride||n.manoeuvre||n.ragdoll||
          n.fire||n.blockade||n.siren||list===life.cars&&n.parked)continue
      const d=distance2(n,p)
      if(d<dist&&sees(life,n,where)&&sees(life,n,p)){
        nearest=n
        dist=d
      }
    }
  }
  return nearest
}

export function inspectDamage(life,where,kind){
  const p=life.player
  if(!Object.hasOwn(reasons,kind)||!free(life,p)||p.ride||distance2(where,p)>15**2)return false
  // Several adjacent panels knocked over by one bumper are one incident.
  if(life.inspection)return life.time-life.inspection.since<2.1
  const n=witness(life,where,p)
  if(!n)return false
  const serious=kind==='glass'||kind==='stop'||kind==='light'
  if(!serious){
    if(life.time-life.warnedAt<2.1)return true
    if(!(life.time-life.warnedAt<105)){
      life.warnedAt=life.time
      voice(life,n,'caution')
      life.hooks.notify?.('Патруль · Предупреждение')
      return true
    }
  }
  const car=life.cars.includes(n)
  life.inspection={phase:'stop',amount:80,reason:reasons[kind],left:9,
    officer:car?null:n,car:car?n:n.patrol||null,since:life.time,x:p.x,z:p.z,
    distance:0,away:0,doorAt:0,still:0,until:life.time+47}
  if(!car){n.speed=0;n.gesture='stop'}
  voice(life,n,'papers')
  return true
}

export function endInspection(life){
  const q=life.inspection
  life.inspection=null
  if(!q)return
  const {officer:n,car:c}=q
  if(q.window)q.window.inspectorSide=q.window.passingCard=0
  if(c&&inService(c)){
    c.nextLook=c.hazard=0
    c.brake=false
  }
  if(n){
    n.reading=false
    n.papers=false
    n.headPitch=n.glance=n.atWindow=n.checkLean=n.lowRoof=0
    if(active(n)){
      n.speed=0
      n.gesture='idle'
      if(!n.patrol)returnToPath(life,n)
      else if(q.steps?.length>2&&life.hooks.fixture&&q.steps.some(pt=>life.hooks.fixture(pt.x,pt.z,.64)))
        n.doorSteps={points:q.steps,expires:life.time+39,stuck:0}
    }
  }
}

function present(life,q){
  const n=q.officer,c=q.car
  return (!n||active(n)&&!n.ragdoll&&life.people.includes(n))&&
    (!c||inService(c)&&c.hp>0&&!c.fire&&life.cars.includes(c)&&(n||!c.uncrewed))
}
function beside(life,n,p){
  if(p.ride||abs(p.speed||0)>.83||distance2(n,p)>(p.car?.variant===2?3.92:2.7)**2)return false
  if(p.car&&distance2(n,patrolDoor(p.car,-1))>.82**2&&distance2(n,patrolDoor(p.car,1))>.82**2)return false
  return inReach(life,n,p)
}

// The front seats on a cab-over truck are well ahead of its centre.
function faceDriver(n,p){
  const c=p.car
  if(!c)return yawTo(n,p)
  const a=cos(c.yaw),b=sin(c.yaw)
  const heavy=heavyFor(c)
  const offset=(n.x-c.x)*a+(n.z-c.z)*b<0?-1:1
  const side=offset*(heavy?-heavy.eye[0]:c.variant===2?.42:.37)
  const front=heavy?-heavy.eye[2]+.042:c.variant===2?1.305:.142
  return Math.atan2(c.x+side*a+front*b-n.x,n.z-c.z-side*b+front*a)
}

// Close the last metre only if there is safe space for the hand-off.
// A second vehicle, kerb, or crowd can leave a conversational gap. The
// inspector can still finish with the handheld terminal in that case.
function meet(life,q,n,p,dt){
  let to=p,reach=1.154
  if(p.car){
    const c=p.car,u=cos(c.yaw),v=sin(c.yaw)
    const side=(n.x-c.x)*u+(n.z-c.z)*v<0?-1:1
    const width=side*(vehicleWidth(c)*.5+(c.model==='lorry'?.44:c.model==='tipper'?1.046:.525))
    const front=c.variant===2?-(heavyFor(c)?.eye?.[2]??-1.305)+.126:.301
    to={x:c.x+width*u+front*v,z:c.z+width*v-front*u}
    reach=.086
  }
  const d=gap(n,to)
  if(d<=reach||q.left<1.48)return false
  q.nearTime=(q.nearTime||0)+dt
  if(q.nearTime>1.36)return false
  n.gesture='walk'
  walk(life,n,p,dt,yawTo(n,to),min(n.pace+.36,(d-reach*.88)/dt))
  if(q.steps&&distance2(q.steps.at(-1),n)>.185**2)q.steps.push({x:n.x,z:n.z})
  return true
}

export function answerInspection(life,p){
  const q=life.inspection
  if(q?.phase!=='offer'||!free(life,p)||!present(life,q)||!beside(life,q.officer,p))return false
  q.phase='check'
  q.officer.atWindow=0
  q.left=2.4
  q.until=max(q.until,life.time+2.6)
  return true
}

function stopPatrol(life,q,p,dt,officerAt){
  const c=q.car
  if(!q.officer){
    if(abs(c.speed)>.001){
      const speed=Math.sign(c.speed)*max(0,abs(c.speed)-dt*6.7)
      moveCar(life,c,p,dt,speed,0)
    }
    c.hazard=1
    c.brake=true
    if(abs(c.speed)>.001||q.still<.38||life.time<q.doorAt||gap(c,p)>26)return
    q.doorAt=life.time+.4
    const a=patrolDoor(c,-1),b=patrolDoor(c,1)
    // Prefer the nearer door. A blocked door or pavement cannot move
    // the inspector to the other side of a wall or onto the player.
    for(const pos of distance2(a,p)<distance2(b,p)?[a,b]:[b,a]){
      if(!inReach(life,{...c,...pos,car:c},p))continue
      const n=officerAt(life,pos,p,c)
      if(!n)continue
      q.officer=n
      // The inspector returns through this gap. Do not let a queue
      // settle across it during a long conversation at the kerb.
      life.inspectionDoor={x:n.x,z:n.z,officer:n,car:c,until:life.time+54}
      q.steps=[{x:n.x,z:n.z}]
      c.uncrewed=c.parked=true
      break
    }
  }
  if(q.officer&&q.still>=.38){
    q.phase='approach'
    q.left=p.car?.variant===2?21:17
  }
}

// The driver may brake, pull over, step out and return. A warning only
// escalates on sustained, visible movement away from the stop after a
// reaction period. Neither timeout nor a physics displacement qualifies.
function leaving(life,q,p,dt){
  const d=gap(q,p)
  const speed=abs(p.speed||0)
  const moving=!p.ride&&speed>(p.car?2.45:2.05)&&d>q.distance+dt*1.14&&
    d<q.distance+dt*(speed+3)+.09
  q.distance=d
  q.away=moving?q.away+dt:0
  if(!moving||q.away<1.15||d<20||life.time-q.since<3.12)return false
  const n=q.officer||q.car
  return sees(life,n,p)
}

export function stepInspection(life,p,dt,officerAt){
  const q=life.inspection
  if(!q)return
  if(!free(life,p)||!present(life,q))return endInspection(life)
  if(leaving(life,q,p,dt)){
    endInspection(life)
    return true
  }
  q.left-=dt
  if(q.phase!=='check'&&(q.left<=0||life.time>=q.until))return endInspection(life)
  q.still=!p.ride&&abs(p.speed||0)<.83?q.still+dt:0
  if(q.phase==='stop')stopPatrol(life,q,p,dt,officerAt)
  const n=q.officer
  if(!n||n.exitUntil)return
  const space=life.inspectionDoor
  if(space?.officer===n&&p.car?.variant===2&&q.phase==='approach'){
    const c=p.car,u=cos(c.yaw),v=sin(c.yaw)
    const side=(n.x-c.x)*u+(n.z-c.z)*v<0?-1:1
    const width=side*(vehicleWidth(c)*.5+.592)
    // Keep a gap beside a long cargo box. A rider stopping against its
    // flank can otherwise sandwich the inspector far behind the cab.
    const box=space.box??={}
    box.x=c.x+width*u-v*.73
    box.z=c.z+width*v+u*.73
  }else if(space?.box)space.box=null
  const close=beside(life,n,p)
  if(close||q.phase==='stop'||!q.still){
    n.yaw+=clamp(angle(faceDriver(n,p)-n.yaw),-dt*5.2,dt*5.2)
    n.speed=0
  }
  if(close&&q.phase==='approach'){
    if(!q.offerDeadline&&meet(life,q,n,p,dt))return
    q.phase='offer'
    if(q.offerDeadline==null){
      q.offered=life.time
      q.left=25
      q.offerDeadline=life.time+q.left
    }else q.left=min(25,q.offerDeadline-life.time)
    q.until=q.offerDeadline
    if(q.left<=0)return endInspection(life)
  }else if(!close&&(q.phase==='offer'||q.phase==='check')){
    q.phase='approach'
    q.left=min(q.until-life.time,12)
  }
  // Signal the driver's head turn separately from the officer's lean.
  // Never store the officer on the car, which can be saved mid-check.
  const window=close&&p.car&&q.phase!=='stop'?p.car:null
  if(q.window&&window!==q.window)q.window.inspectorSide=q.window.passingCard=0
  q.window=window
  if(window){
    const side=(n.x-window.x)*cos(window.yaw)+(n.z-window.z)*sin(window.yaw)
    window.inspectorSide=side<0?-1:1
  }
  inspectionLook(n,window,q,life.time)
  n.gesture='idle'
  if(q.phase==='check'){
    if(!p.car&&!p.ride){
      const yaw=p.yaw||0
      p.yaw=yaw+clamp(angle(yawTo(p,n)-yaw),-dt*7.7,dt*7.7)
    }
    if(q.left>0)return
    endInspection(life)
    voice(life,n,'cleared')
    life.warnedAt=-Infinity
    life.hooks.ticket?.(q.amount,q.reason)
    return
  }
  if(q.phase==='offer'){
    n.gesture='chat'
    return
  }
  if(q.phase==='stop'||!q.still){
    n.gesture='stop'
    return
  }
  const aim=p.car?approachDriver(life,n,p.car,p.car.variant===2):stationAim(life.world,n,riverStep(life.world,n,p))
  if(aim){
    n.gesture='walk'
    const d=gap(n,aim)
    walk(life,n,p,dt,yawTo(n,aim),min(n.pace+.43+clamp((d-5)*.11,0,1.08),d/dt))
    if(q.steps&&distance2(q.steps.at(-1),n)>.185**2)q.steps.push({x:n.x,z:n.z})
  }
}

export function inspectionLook(n,window,q,time){
  n.atWindow=window&&q.phase==='offer'&&!window.transit&&window.variant!==4&&!heavyFor(window)?
    (window.variant===2?.37:1):0
  // Its low upper rail would otherwise obscure the officer's eyes.
  n.lowRoof=window?.model==='sport'?1:0
  n.reading=q.phase==='check'
  n.papers=n.reading||q.phase==='offer'&&time-q.offered<3.12
  const reach=n.reading?clamp(Math.min((2.4-q.left)*4,q.left*4),0,1):0
  n.checkLean=window&&window.variant!==2?.91*reach:0
  const high=window?.variant===2
  const phoneOnly=window?.model==='tipper'||window?.inspectorSide>0
  const glance=n.reading?clamp((.446-Math.abs(Math.abs(q.left-1.2)-.586))*4,0,1):0
  // Alternate attention between the driver's hand and the terminal.
  // High cabs put the exchange above eye level for a standing officer.
  if(window)window.passingCard=phoneOnly?0:glance
  n.glance=(phoneOnly?-.241:high?-.418:-.523)*glance
  const contact=high?window.model==='lorry'||phoneOnly?.46:.214:-.133
  n.headPitch=n.reading?-.13+(contact+.13)*glance:!window?0:window.model==='tipper'?.41:high?.142:-.18
}
