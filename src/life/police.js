import {roadWetness} from '../weather.js'
import {passSite,followTraffic} from './pursuit-flow.js'
import {radioCourse,relay,secondOfficer} from './patrol-team.js'
import {inspectDamage,streetDamage,stepInspection,endInspection} from './inspection.js'
import {dryWalk,radioSpot,waterPost} from './shore-watch.js'
import {reservedFare} from './seat-return.js'
import { handoff, alarmPost, watchDoor } from './alarm.js'
import { patrolDoor, dismount, exiting, returnOfficer, approachDriver, atDriver } from './patrol-doors.js'
import { remember, observers, coordinate, endInquiry, investigate } from './inquiry.js'
import { trainImpact } from './trains.js'
import { accept, interrupt } from './surrender.js'
import { active, inService, sees, inReach, obstruction } from './perception.js'
export { sees } from './perception.js'
import {followDeck,patrolLanding,riverDrive,riverStep} from './river-pursuit.js'
import {stationAim} from './overpass.js'
import { assignVehicle, department, response, outfit, cycleWeapon, lowerWeapon, engage, roadblock, stepCordon } from './response.js'
import { hurtCar } from '../vehicles/damage.js'
import { canEnter, makeView } from './streaming.js'
import {
  sin, cos, abs, atan2, clamp, max, min, distance2, gap, angle, yawTo, clear,
} from './math.js'
import { driveable, linkCar, makeCar, canFit, moveCar } from './traffic.js'
import { makePerson, endChat, walk, walkable, openStep } from './people.js'

const beingChased = (life, p) => active(p) && life.wanted > 0
const copyXZ = p => radioSpot(p)

function start(life, report) {
  endInspection(life)
  interrupt(life)
  endInquiry(life)
  const prior = life.wanted
  life.wanted = Math.max(prior, report.stars)
  // A second violent act can escalate a pursuit. Swapping cars and
  // bumping a pursuer cannot turn a petty offence into five stars.
  const ceiling=report.event==='ram'?2:report.event==='theft'||report.event==='collision'?1:
    report.event==='shot'?3:report.event==='assault'||report.event==='hit'?report.stars>=3?5:3:
    report.event==='robbery'?5:0
  if(prior&&prior<ceiling&&life.time>=life.escalateAt){
    life.wanted=max(report.stars,prior+1)
  }
  if (!prior||life.wanted>prior) {
    life.escalateAt = life.time + 7
    life.dispatchAt = life.time
    life.blockAt = life.time + 2.4
  }
  life.course=null
  life.lastSeen = copyXZ(report)
  life.lastContact = life.time
  life.scanAt = 0
  life.search = 0
  life.pending = null
  if (prior !== life.wanted && report.event !== 'mission')
    life.hooks.notify?.('Объявлен розыск · ' + '★'.repeat(life.wanted))
}

function warnBystanders(life, event, source) {
  let nearest = null, distance = Infinity
  let officer = false
  const noise = event === 'shot' ? 45 : event === 'hit' ? 22 : 14
  const horn = event === 'horn'
  for (const p of life.people) {
    if (p.hp <= 0 || p.gesture === 'down' || p.ride&&reservedFare(life,p)) continue
    const d = gap(p, source)
    if (d > max(noise, 29)) continue
    const quiet=event==='theft'&&source.parked&&!source.driverTrip
    const seesTheft=!quiet||d<4.2||d<14&&cos(yawTo(p,source)-p.yaw)>.08
    const saw = d < 29 && (p.police?sees(life,p,source):seesTheft&&!obstruction(life,p,source))
    if (p.police) {
      if (saw) officer = true
      continue
    }
    if (horn) {
      if (d > 13 || !saw) continue
      const yaw = source.yaw ?? life.player?.yaw ?? 0
      const dx = p.x - source.x, dz = p.z - source.z
      const side = dx * cos(yaw) + dz * sin(yaw)
      if (dx * sin(yaw) - dz * cos(yaw) < -1.2 || abs(side) > 2.4) continue
      p.evade = yaw + (side < 0 ? -1.57 : 1.57)
      p.evadeUntil = life.time + 0.64
      life.voice(p, 'traffic')
      continue
    }
    if (!saw && !(d < noise && event === 'shot')) continue
    endChat(life, p)
    if(saw)remember(life,p,life.player||source)
    if (event === 'theft') {
      p.rest = life.time + 2.3
      p.yaw = yawTo(p, source)
    } else {
      p.alarm = life.time + 3.2 + life.random() * 4
      p.threat = copyXZ(source)
    }
    if (saw && d < distance && !p.confront?.fight) {
      distance = d
      nearest = p
    }
  }
  for (const car of life.cars) {
    if (active(car) && distance2(car, source) < 38 * 38 && sees(life,car,source)) officer = true
  }
  return { nearest, officer }
}

export function incident(life, event, where, stars, force) {
  if (!where || !Number.isFinite(where.x + where.z)) return false
  if(!force&&event==='hit'&&stars===1&&streetDamage(where.kind)){
    inspectDamage(life,where,where.kind)
    return false
  }
  if(event!=='horn')interrupt(life)
  if(event==='shot')life.firedAt=life.time
  const item = { event, ...copyXZ(where), stars: clamp(Math.round(stars) || 1, 1, 5) }
  if (event === 'mission') {
    start(life, item)
    return true
  }
  const { nearest, officer } = warnBystanders(life, event, where)
  if (event === 'horn') return false
  if(life.inspection)endInspection(life)
  if (force || officer) {
    if (nearest) life.voice(nearest, 'danger')
    start(life, item)
    return true
  }
  // An unwitnessed theft can pass unnoticed. Shops have an alarm,
  // gunshots carry, and a victim can report an assault on their own.
  // A tour boat's owner remains in the same craft. The operator can
  // report from the river even if nobody is in sight on the embankment.
  // A pedestrian defending themselves cannot also be making the call.
  // An officer or another witness can still report a brief fistfight.
  if (!nearest && event === 'scuffle') return false
  if (!nearest && event === 'theft' && !(where.boat?.tour&&!where.boat.guest)) return false
  if (life.pending) {
    life.pending.stars = max(item.stars, life.pending.stars)
    return true
  }
  const delay = event === 'robbery' ? 0.65 : nearest ? 1.8 : 3.1
  life.pending = { ...item, at: life.time + delay }
  if (nearest) {
    nearest.call = life.time + delay + 0.25
    nearest.yaw = yawTo(nearest, where)
    life.voice(nearest, 'witness')
  }
  return true
}

export function dismiss(life) {
  endInspection(life)
  interrupt(life)
  endInquiry(life)
  life.search = life.wanted = life.arrest = 0
  life.pending = life.lastSeen = null
  life.nextCommand = life.blockAt = life.lastRound = 0
  life.alarm=life.cordon=life.course=null
  life.recordAt=0
  life.stopCheck=life.curbCheck=null
  life.firedAt=null
  life.seen = false
  for (const c of life.cars) {
    if (!inService(c)) continue
    c.siren = false
    c.flankSide=0
    c.corridor=false
    c.waitFor=null
    c.blockade=false
    c.brake=false
    c.intercept=false
    c.track = c.sweep = c.plan = null
    if (!c.parked && c.chasing) {
      const match = life.world.nearest(c.x, c.z, 7, driveable)
      if (match) {
        const { s } = match
        const forward = sin(c.yaw) * s.dx - cos(c.yaw) * s.dz
        if (!s.r.oneway || forward > 0) linkCar(life, c, s, forward > 0 ? 1 : -1)
        else c.parked = true
      } else c.parked = true
      if (c.parked) c.speed = 0
    }
    c.chasing = false
  }
  for (const p of life.people) {
    p.call = 0
    p.statement=null
    if (p.police) {
      lowerWeapon(p)
      p.confirmed=false
      p.waterPost=p.coverCheck=null
      p.watching=false
      p.glance=0
      if(p.hp<=0)life.hooks?.downed?.(p)
      p.level=p.weapon=p.trigger=0
      p.reloading=false
      if(p.gesture==='aim')p.gesture='idle'
      p.sweep = null
      p.rest = 0
      p.rejoin = true
    }
  }
}

function deployed(life){
  return life.people.filter(active).length+(life.alarm?.responders?.filter(active).length||0)
}

function officerAt(life, source, player, car = null) {
  if(life.wanted&&deployed(life)>=response[life.wanted].feet)return false
  // Motorway shoulders do not carry ordinary pedestrians, but a crew
  // stopped on that shoulder can still dismount and make an arrest.
  const road = life.world.nearest(source.x, source.z, 48, walkable)||
    (car&&life.world.nearest(source.x,source.z,14,driveable))
  if (!road) return false
  const p = makePerson(life, road.s, road.t, 1, 2, true)
  p.x = source.x
  p.z = source.z
  p.ground=life.world.floor?.(source.x,source.z,car?0:p.ground)||0
  if(!dryWalk(life.world,p.x,p.z,p.ground))return false
  if (!openStep(life, p, source, player) || life.cars.some(c => distance2(c, source) < 1.52 ** 2)) return false
  p.yaw = yawTo(source, life.lastSeen||player)
  p.patrol = car
  if(car)dismount(life,p,source.key)
  p.unit = car?.unit||department(life.wanted,life.people.filter(active).length)
  p.rank = life.people.filter(n => n.police).length
  outfit(life,p)
  life.people.push(p)
  return p
}

// Reinforcement origins and approach directions depend on the radioed
// location. Do not select streets near a hidden player when searching.
function reinforce(life, player) {
  if (life.time < life.dispatchAt || life.search > 0 || life.yielding) return
  const level=response[life.wanted]
  life.dispatchAt = life.time + level.delay
  const cars = life.cars.filter(active).length, feet = deployed(life)
  const present=life.cars.filter(c=>inService(c)&&c.hp>0&&!c.blockade)
  if (present.length>=level.cars||feet>=level.feet) return
  const target = life.lastSeen
  const origin=player.hidden?target:player
  const view = player.hidden?null:makeView(life,player,false)
  let chosen, cost = Infinity, foot, footGap = Infinity
  const intercept = cars > 0 && life.wanted >= 3 && !!player.car
  if(!cars&&!feet&&!player.hidden){
    const landing=patrolLanding(life,view,target,origin)
    if(landing&&officerAt(life,landing,player))return
  }
  const rank=present.length
  const unit=department(life.wanted,rank)
  for (const s of life.world.near(target.x, target.z, 139, 'segments')) {
    if (s.len < 7) continue
    const footway = !driveable(s)
    if (footway && (!walkable(s) || player.car)) continue
    const center = (target.x - s.a.x) * s.dx + (target.z - s.a.z) * s.dz
    // A long highway edge often has no junction for several hundred
    // metres. Sample more than one distance so ordinary traffic does
    // not veto the only approach behind the player.
    let previous=-Infinity
    for (const delta of [-122,-103,-81,-62,62,81,103,122]) {
      const t = clamp(center + delta, 3, s.len - 3)
      if(t-previous<1.6)continue
      previous=t
      const point = { x: s.a.x + t * s.dx, z: s.a.z + t * s.dz }
      const d = gap(point, target)
      if (footway) {
        if (d >= 37 && d < footGap && gap(point, origin) >= 30 && !life.world.blocked(point.x, point.z) && canEnter(view,point,true)) {
          foot = point
          footGap = d
        }
        continue
      }
      if (d < 54 || d > 132 || gap(point, origin) < 42) continue
      const dir = s.r.oneway || t < center ? 1 : -1
      const yaw = atan2(s.dx * dir, -s.dz * dir)
      const ahead = player.hidden ? 0 : cos(yawTo(target, point) - player.yaw)
      const score = abs(d - 76) + (intercept ? -ahead : ahead) * 36 + (1 - cos(yawTo(point, target) - yaw)) * 30 +
        (s.r.type === 'service' ? 32 : 0) + life.random() * 14
      if (score >= cost) continue
      const car = assignVehicle(life,makeCar(life, s, t, dir, 3),rank,unit)
      // The first pursuit step moves this car immediately. Keep its
      // initial half-metre of travel behind the same view boundary.
      if (!canEnter(view,car,false,.5) || !canFit(life.world,car,car,car.yaw) || trainImpact(life,car) ||
          life.cars.some(c=>distance2(c,car)<(c.transit?10.4:7.8)**2)||
          life.people.some(n=>distance2(n,car)<3.5**2))continue
      cost = score
      chosen = car
    }
  }
  if (chosen) {
    chosen.intercept = intercept
    chosen.rank = rank
    life.cars.push(chosen)
  } else if (foot && feet < level.feet && !player.car) officerAt(life, foot, player)
  else life.dispatchAt=life.time+.61
}

function targetFor(life, p) {
  const center = life.lastSeen
  if (!life.search||center.swimming) {
    p.sweep = null
    return center
  }
  if (!p.sweep && gap(p, center) > 9) return center
  if (!p.sweep || life.time >= p.sweep.until || gap(p, p.sweep) < 5) {
    const bearing = 2.4 * (p.rank || 0) + life.random() * 5.3
    const radius = 21 + life.random() * 34
    const x = center.x + sin(bearing) * radius, z = center.z - cos(bearing) * radius
    const road = life.world.nearest(x, z, 42, p.siren ? driveable : walkable)
    const target = road ?? center
    p.sweep = { x: target.x, z: target.z, until: life.time + 6 + life.random() * 4 }
  }
  return p.sweep
}

function routeTarget(life, c, target, distance) {
  if (!c.track || life.time >= c.track.next) {
    const direct = distance < 45 && clear(life.world, c, target, 1.02)
    const route = direct ? [] : life.world.path(c, target).slice(1, -1)
    c.track = { route, next: life.time + (direct ? 0.31 : 0.86) + life.random() * 0.12 }
  }
  const { route } = c.track
  const radius = clamp(c.speed * 0.4, 3, 10)
  while (route.length && gap(c, route[0]) < radius) route.shift()
  return route[0] || target
}

function stopped(life,player){
  const parked=life.stopCheck
  return abs(player.speed)<1.9||parked&&parked.car===player.car&&life.time-parked.at>2.42&&
    distance2(player,parked)<1.52**2
}

function chase(life, c, player, dt) {
  const level=response[life.wanted]
  if(c.blockade)return
  c.chasing = c.siren = true
  c.parked = false
  const inspect=life.search&&life.inquiry?.vehicle===c
  const alarm=life.alarm
  const target = alarm?alarmPost(life,c):inspect?life.inquiry.site:targetFor(life,c)
  const known = life.seen && !life.search
  const d = gap(c, target)
  const post=target.swimming&&waterPost(life,c,target)
  const crossing=post?{aim:post,approach:gap(c,post),limit:8}:!alarm&&riverDrive(life.world,c,target)
  const byRail=known&&player.rail?.mode==='driver'
  const onFoot = known && !player.car
  // A cruiser cannot make an arrest through a closed door. Officers
  // dismount after the suspect slows down and approach on foot.
  const stationary=known&&player.car&&stopped(life,player)
  const pinned=stationary&&d<13&&abs(c.speed)<1.65&&life.arrest<.03
  const arrived=alarm&&(d<6.4||gap(c,alarm.site)<10.3||c.stalled>.56&&d<27)&&abs(c.speed)<1.76
  const landing=crossing?.approach!=null&&(crossing.approach<4.2||crossing.approach<28&&c.stalled>.62)&&abs(c.speed)<.66
  const bank=post&&(d<34||c.stalled>.49)&&abs(c.speed)<.83
  if (!(byRail&&player.speed>.5)&&(bank||landing||arrived||pinned||(onFoot||inspect) && (d < 13 || (d < 42 && c.stalled > 0.62)) && abs(c.speed) < 0.65)&&
      !(c.exitCheck>life.time)) {
    c.exitCheck=life.time+.33
    const seats = !inspect&&(life.wanted >= 3 || c.unit==='patrol')? 2 : 1
    let any = false
    for (const side of [-1, 1]) {
      const door = patrolDoor(c,side)
      if (officerAt(life, door, player, c)) {
        any = true
        if (seats === 1) break
      }
    }
    if (any) {
      c.speed = 0
      c.parked = c.uncrewed = true
      return
    }
  }
  const postAhead=!crossing&&!inspect&&!alarm&&!onFoot&&relay(life,c)
  let aim = crossing?.aim||routeTarget(life,c,postAhead||target,postAhead?gap(c,postAhead):d)
  let flank=false,cut=false
  if(c.intercept&&known&&!onFoot&&player.speed>1.92&&player.speed<=5){
    c.crawlAt??=life.time
  }else c.crawlAt=null
  if (known && !onFoot && aim === target) {
    const ux=sin(player.yaw),uz=-cos(player.yaw)
    const forward=(c.x-player.x)*ux+(c.z-player.z)*uz
    if(d>7){
      const lead=clamp(d*.026,.12,c.intercept?1.7:.52)*player.speed
      aim={x:player.x+ux*lead,z:player.z+uz*lead}
    }
    // A second crew can drive alongside the suspect before pulling in
    // front. Only attempt the pass on an actual, sufficiently wide road.
    const slow=c.crawlAt!=null&&life.time-c.crawlAt>2.38
    if(c.intercept&&life.wanted>=3&&d<44&&(player.speed>5||slow)&&cos(player.yaw-c.yaw)>.52){
      const sign=c.rank%2?-1:1
      const lead=clamp(7+player.speed*.55,9,20)
      if(life.wanted>=4){
        const position=passSite(life,c,player,forward,lead)
        if(position){flank=true;cut=forward>6;aim=position}
      }else for(const side of [sign,-sign]){
        const across=side*(forward>6?.38:3.14)
        const q={x:player.x+ux*lead-uz*across,z:player.z+uz*lead+ux*across}
        const road=life.world.nearest(q.x,q.z,9,driveable)
        if(road&&road.d<road.s.r.width*.5-.26&&canFit(life.world,c,q,player.yaw)){
          flank=true
          cut=forward>6
          aim=q
          break
        }
      }
    }
  }
  if(!flank)c.flankSide=0
  const opposing=!crossing&&known&&!onFoot&&d<39&&cos(player.yaw-c.yaw)<-.43
  if(opposing){
    // Leave room for the oncoming driver instead of ramming the front
    // bumper. The crew can turn back after the vehicles have passed.
    const ux=sin(c.yaw),uz=-cos(c.yaw)
    const side=(player.z-c.z)*ux-(player.x-c.x)*uz
    const yaw=player.yaw+Math.PI
    const q={x:player.x+sin(yaw)*10+cos(yaw)*3.25,z:player.z-cos(yaw)*10+sin(yaw)*3.25}
    if(side<2.1&&canFit(life.world,c,q,yaw))aim=q
  }
  const yaw = yawTo(c, aim)
  let diff = angle(yaw - c.yaw)
  const cruising = life.search ? 8.5 : level.speed*(c.unit==='special'?.88:1)*(c.punctures?.62:1)*(1-.11*roadWetness(life))
  let desired = min(cruising, 4.6 + cruising / (1 + 4 * abs(diff)))
  if(alarm)desired=min(desired,max(0,d-2.45),max(0,gap(c,alarm.site)-8.73))
  else if(stationary)desired=min(desired,max(0,d-7.5))
  else if(opposing)desired=min(desired,max(2.5,(d-6)*.58))
  else if(flank)desired=min(desired,cut?max(0,player.speed-3.8):max(4,player.speed+6.4))
  else if (onFoot||inspect) desired = min(desired, max(0, (d - (inspect?7:9)) * 1.02))
  else if (known && d < 15) desired = min(desired, max(0, abs(player.speed) + 1.5 * (d - 4.6 - min(3,abs(player.speed)*.23))))
  else if (life.search) desired = min(desired, d)
  if(crossing){
    if(post)desired=min(desired,max(0,d-29))
    desired=min(desired,crossing.limit)
    if(crossing.approach!=null)desired=min(desired,max(0,crossing.approach-2.6))
  }
  const ux = sin(c.yaw), uz = -cos(c.yaw)
  c.corridor=false
  if(life.wanted>=4&&!crossing&&!onFoot&&!inspect&&!alarm){
    const command=followTraffic(life,c,player.car,diff,desired,d>12&&!opposing&&!flank)
    diff=command.diff
    desired=command.pace
  }else for (const other of life.cars) {
    if (other === c || other === player.car || distance2(c, other) > 17 ** 2) continue
    const dx = other.x - c.x, dz = other.z - c.z
    const side = dz * ux - dx * uz, ahead = dx * ux + dz * uz
    if (ahead < 0 || abs(side) > 2.3) continue
    if(crossing){
      desired=min(desired,max(0,ahead-6))
      continue
    }
    diff += (side > -0.05 ? -1 : 1) * (1 - abs(side) / 2.6) * min(1.3, 10 / ahead)
    desired = min(desired, max(2.4, ahead * 0.85))
  }
  if (c.stalled > 0.84) {
    c.reverse = life.time + 0.94
    c.stalled = 0
    c.track = null
  }
  const backing = c.reverse > life.time
  const speed = c.speed + clamp((backing ? -3.4 : desired) - c.speed, -dt * 14, dt * level.accel)
  const yawLimit = min(level.control, abs(speed) * 0.51)
  const rate = clamp(diff * 3.1, -yawLimit, yawLimit)
  const ok = moveCar(life, c, player, dt, speed, rate)
  if(ok)followDeck(life.world,c)
  if(!ok&&known&&life.wanted>=3&&player.car&&d<5.2&&speed>7&&life.time>=(c.strikeAt||0)){
    const closing=speed-cos(player.yaw-c.yaw)*player.speed
    if(closing>4.5){
      const impact=min(13,(closing-4.5)*.57)
      hurtCar(player.car,c.x,c.z,impact,'crash')
      hurtCar(c,player.x,player.z,impact*.61,'crash')
      c.strikeAt=life.time+2.25
    }
  }
  c.stalled = !ok && !backing ? (c.stalled || 0) + dt : 0
}

function watchBank(life,n,player,dt){
  lowerWeapon(n)
  const report=life.lastSeen
  const post=waterPost(life,n,report)
  const aim=riverStep(life.world,n,post)
  const d=gap(n,aim)
  if(d>(n.confirmed?.56:.13)){
    n.gesture='walk'
    const facing=n.yaw,heading=yawTo(n,aim)
    walk(life,n,player,dt,heading,min(d/dt,n.ground?2.52:3.98))
    // Move along the parapet without turning the officer's head away
    // from the last position visible in the water.
    const look=yawTo(n,report)
    const posture=heading+clamp(angle(look-heading),-.86,.86)
    n.yaw=facing+clamp(angle(posture-facing),-dt*4.8,dt*4.8)
    n.glance=clamp(angle(look-n.yaw),-.84,.84)
  }else{
    n.glance=0
    n.speed=0
    n.gesture=life.search?'idle':'stop'
    n.yaw+=clamp(angle(yawTo(n,report)+(life.search?.72*sin(life.time*1.72+(n.rank||0)):0)-n.yaw),-dt*4,dt*4)
  }
}

function pursueFoot(life, p, player, dt) {
  if(p.watching){p.watching=false;p.glance=0}
  if(life.alarm)return watchDoor(life,p,player,dt)
  if(life.lastSeen?.swimming)return watchBank(life,p,player,dt)
  if(p.waterPost){p.waterPost=null;p.glance=0}
  if(investigate(life,p,player,dt))return
  if(secondOfficer(life,p,player,dt)){lowerWeapon(p);return}
  const target=targetFor(life,p)
  const door=life.seen&&player.car&&stopped(life,player)&&gap(p,player)<12?
    approachDriver(life,p,player.car):null
  const aim = door||stationAim(life.world,p,riverStep(life.world,p,target))
  const d = gap(p, aim)
  if(p.patrol?.blockade&&(d>42||player.car&&!stopped(life,player))){
    // Hold the protected side of the vehicle. Officers do not run into
    // the one lane that remained usable when the cordon was deployed.
    if(d<=42&&life.seen&&p.confirmed&&engage(life,p,player,dt))return
    p.speed=0
    p.gesture='stop'
    p.yaw=yawTo(p,aim)
    lowerWeapon(p)
    return
  }
  const recentStop=player.car&&life.stopCheck?.car===player.car&&
    life.time-life.stopCheck.at>.71&&distance2(player,life.stopCheck)<.21**2
  if((door||recentStop)&&!player.armed)lowerWeapon(p)
  else if(life.seen&&!life.search&&p.confirmed){
    if(p.flankUntil>life.time){
      const bearing=yawTo(p,player)
      walk(life,p,player,dt,bearing+p.flank*1.35,1.78)
      p.yaw=bearing
      p.gesture='walk'
      lowerWeapon(p)
      return
    }
    if(engage(life,p,player,dt))return
  }else lowerWeapon(p)
  if (door&&d<.54&&atDriver(p,player.car)||aim===target&&(d < 1.25 || (life.seen && player.car && d < 3.1))) {
    p.speed = 0
    p.gesture = 'stop'
    p.yaw = yawTo(p, aim)
  } else {
    p.gesture = 'walk'
    // Jog towards a reported location. Slow down to inspect it only
    // once the landing and the footway ahead are within sight.
    const spanRun=life.search&&target.ground>.01&&p.ground>.01&&d>23
    const pace=life.search&&!spanRun?2.1:p.ground?3.25:4.45
    walk(life,p,player,dt,yawTo(p,aim),min(d/dt,pace))
  }
  if (p.patrol && !p.patrol.blockade && life.seen && !life.search && player.car && !stopped(life,player) && abs(player.speed) > 4 && gap(player, p) > 14) {
    p.returning = true
  }
}

function sighting(life, player) {
  life.seen = false
  let nearest = Infinity
  let witness
  for (const group of [life.people, life.cars]) {
    for (const p of group) {
      if(!active(p))continue
      // Officers share the observation cadence, but never a sight line.
      // A shot or an arrest still checks cover at the exact action time.
      p.confirmed=sees(life,p,player)
      if(!p.confirmed)continue
      life.seen = true
      const d = gap(p, player)
      if (d < nearest) {
        witness = p
        nearest = d
      }
    }
  }
  if(!witness){life.stopCheck=life.curbCheck=null;return}
  // A driver can spin the wheels while pressed against a wall. Use
  // observed displacement as well as the drivetrain's speed reading.
  const parked=life.stopCheck
  if(!player.car)life.stopCheck=null
  else if(parked?.car!==player.car||distance2(player,parked)>1.52**2){
    life.stopCheck={...copyXZ(player),car:player.car,at:life.time}
  }
  // A trapped driver can shuttle a few metres between parked cars.
  // Remember the broader area independently of the precise stop mark.
  const curb=life.curbCheck
  if(!player.car||life.wanted<3||abs(player.speed)>5.15)life.curbCheck=null
  else if(curb?.car!==player.car||distance2(player,curb)>4.32**2){
    life.curbCheck={...copyXZ(player),car:player.car,at:life.time}
  }
  endInquiry(life)
  observers(life,player)
  const post=witness.patrol?.blockade||witness.blockade
  if(post&&life.cordon&&!life.cordon.warned){
    const paired=life.cordon.cars.length>1
    life.cordon.warned=life.voice(witness,paired?'cordon':'blockade',Math.floor(life.time)%(paired?3:4))
    if(life.cordon.warned)life.nextCommand=life.time+5
  }
  else if (!life.yielding&&life.time>=life.nextCommand&&(life.search||nearest<23)) {
    const pursuit=player.car&&(life.search||witness.siren&&life.wanted>1)
    if (life.voice(witness, pursuit?'pursuit':'police', pursuit?Math.floor(life.time)%4:
      player.car ? 1 : life.random() > .5 ? 0 : 2))life.nextCommand=life.time+18
  }
  life.search = 0
  radioCourse(life,player)
  life.lastSeen = radioSpot(player,life.lastSeen,life.time-life.lastContact)
  life.lastContact = life.time
}

export function updatePolice(life, player, dt) {
  handoff(life,player)
  if(life.inspection&&stepInspection(life,player,dt,officerAt))
    start(life,{...copyXZ(player),event:'evasion',stars:1})
  if (life.pending && life.time >= life.pending.at) start(life, life.pending)
  if (life.wanted && life.arrest < 1) {
    if (life.time >= life.scanAt || (player.hidden && life.seen)) {
      sighting(life, player)
      life.scanAt = life.time + 0.13
    }
    const age = life.time - life.lastContact
    if (age > 1.6) {
      if (!life.search) {
        const nearby = life.people.find(p => active(p) && distance2(p, player) < 32 ** 2)
        if (nearby) life.voice(nearby, 'lost')
      }
      life.search = max(0, response[life.wanted].search - age + 1.6)
      if (!life.search) {
        dismiss(life)
        life.hooks.notify?.('Розыск снят')
      }
    }
    if (life.wanted){
      if(life.cordon)stepCordon(life)
      if(life.search&&!life.lastSeen.swimming)coordinate(life)
      reinforce(life, player)
      if(roadblock(life,player)){
        const posts=life.cordon.cars
        life.cars.push(...posts)
        // Give each car a first officer before using the remaining cap.
        for(const side of [1,-1])for(const block of posts){
          const door=patrolDoor(block,side)
          if(officerAt(life,door,player,block))block.uncrewed=true
        }
      }
    }
  }

  let arrest = false, nearby=0
  for (const c of life.cars) {
    if (!beingChased(life, c)) continue
    chase(life, c, player, dt)
  }
  for (let i = life.people.length - 1; i >= 0; --i) {
    const p = life.people[i]
    if (exiting(life,p)||!active(p)||life.inspection?.officer===p) continue
    if(life.wanted)cycleWeapon(life,p,dt)
    if(p.returning)lowerWeapon(p)
    if (p.patrol && (!life.wanted || p.returning)) {
      if (returnOfficer(life, p, player, dt)) {
        if (p.boarded) life.people.splice(i, 1)
        continue
      }
    }
    if (!life.wanted) continue
    pursueFoot(life, p, player, dt)
    if(p.confirmed&&distance2(p,player)<6.65**2)nearby++
    if ((player.car?atDriver(p,player.car):gap(p,player)<1.8) && sees(life,p,player) && inReach(life,p,player)) arrest=true
  }
  if(life.yielding&&life.arrest<1)return accept(life,player)
  if (life.wanted && life.arrest < 1) {
    const curb=life.curbCheck
    const surrounded=player.car&&nearby>=2&&curb?.car===player.car&&life.time-curb.at>4.1&&
      abs(player.speed)<5.15&&distance2(player,curb)<4.32**2
    const possible=arrest&&!player.hidden&&!player.swimming&&!player.boat&&(!player.car||stopped(life,player)||surrounded)
    life.arrest=clamp(life.arrest+(possible?dt/3.2:-dt*(surrounded?.21:.72)),0,1)
  }
}
