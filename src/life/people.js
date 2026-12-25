import {reactTo,stepConfrontation} from './confrontation.js'
import {crashReport} from './crime.js'
import {waitForTrain} from './railway-alert.js'
import {runsAt} from './timetable.js'
import {railSteps} from './rail-platform.js'
import {atWheel} from './platform-bikes.js'
import {stepOffBike} from './rider-change.js'
import {serveCar} from '../vehicles/attendants.js'
import {invitePhoto,posePhoto,stopPhoto} from './photo-pair.js'
import {footOffset,walkAim,proceed} from './pavement.js'
import {leaveBench,stepBench,walkingSpeed} from './leisure.js'
import {dryWalk} from './shore-watch.js'
import {stepAside} from './personal-space.js'
import {onSlope,pierPassage} from './pier.js'
import {stopForView,visitFloat} from './coffee-walk.js'
import {standAt,dedicatedCycleway} from './cycle-space.js'
import {gardenWalk} from './neighbours.js'
import {stepTrip} from './foot-trips.js'
import {riderEntry} from './bus-riders.js'
import {linesAt} from './departures.js'
import {offerChange,stepChange} from './interchange.js'
import {watchService,stopWatching,exitLane,platformQueue,stepOff,waitInLine,alongPlatform} from './platform.js'
import { touchesTrain } from './trains.js'
import {directionBias} from './commute.js'
import {deckHeight} from './overpass.js'
import { fall, simulate } from '../ragdoll.js'
import {streetBodies, sin, cos, abs, atan2, min, max, clamp, distance2, gap, yawTo, angle, point, clear, insideCar, vehicleLength, vehicleWidth } from './math.js'
import {opportunisticCrossing,stepCrossing} from './crossings.js'

export const walkable = s => !s.indoor&&!s.r.beachStair&&!s.railWalk&&!s.training&&!(s.frontier&&s.r.drive)&&!dedicatedCycleway(s)&&!['trunk', 'track', 'construction'].includes(s.r.type)
const lateral = s => s.railWalk?.105:s.r.drive ? s.r.width / 2 + 0.94 : min(0.42, s.r.width * 0.19)
const available = (life, p) => !p.police && !p.scooter && p.hp > 0 && !p.chat && !p.friend && !p.board && !p.connection && !p.ride && !p.errand && !p.byWater && !p.roadRole && !p.rail && p.gesture !== 'down' &&
  !(p.rest > life.time || p.alarm > life.time || p.nextChat > life.time || p.call > life.time)

export function person(life,variant,police){
  return {
    speed:0,hp:100,gesture:'idle',variant,police,
    gender:!police&&variant%2?'f':'m',pace:.94+life.random()*.65,
    noticeAt:0,fov:police?1.94:0,range:police?40:0,
  }
}

export function makePerson(life, segment, t, dir, variant, police = false) {
  const offset = (life.random() < 0.5 ? -1 : 1) * lateral(segment)
  const start=point(segment,t,footOffset(segment,t,offset))
  return {
    ...person(life,variant,police),
    ...start,ground:deckHeight(life.world,segment,t,start),
    yaw:atan2(dir*segment.dx,-dir*segment.dz),
    walk:{segment,t,dir,offset},
  }
}

// A cab can break down away from the mapped road network. A person
// without a nearby path can still leave, take cover and board another car.
export function besideRoad(life,at,variant,police=false){
  const road=life.world.nearest(at.x,at.z,59,walkable)||life.world.nearest(at.x,at.z,80,s=>s.r.drive)
  return road?makePerson(life,road.s,road.t,1,variant,police):
    {...person(life,variant,police),x:at.x,z:at.z,yaw:0,ground:0,walk:null}
}

export function openStep(life, p, q, player) {
  return stepGround(life,p,q,player)!==false
}

// Keep the successful probe's exact floor, including zero and below-grade
// walkways. Standalone queries must not mutate a shared waypoint.
function stepGround(life,p,q,player) {
  const ground=p.ground||0
  if(ground<.5&&life.hooks.fixture){
    const o=life.hooks.fixture(q.x,q.z,.267)
    if(o&&(!o.kind||o!==life.hooks.fixture(p.x,p.z,.267)||distance2(q,o)<=distance2(p,o)))return false
  }
  if (!player.car && !player.passenger && !player.hidden && abs((player.ground||0)-ground)<1.9 && distance2(q, player) < 0.74 ** 2 && distance2(q, player) < distance2(p, player))
    return false
  // During the step over the threshold the hero already counts as a
  // passenger. Keep a passing crowd clear of the landing until both feet
  // are on the platform, including the final seconds of a short stop.
  if(player.rail?.mode==='exit'||player.rail?.mode==='boarding'){
    const door=player.rail.door
    if(abs(ground-door.ground)<1.9&&distance2(q,door)<.82**2&&distance2(q,door)<distance2(p,door))return false
  }
  for (const other of streetBodies(life)) {
    const d=distance2(q,other)
    // The front wheel is the widest pedestrian check during boarding.
    if(!(d<1.21**2)||p===other||other.hp<=0||abs((other.ground||0)-ground)>=1.9)continue
    if(d<.7**2&&d<distance2(p,other))return false
    const cycle=other.scooter
    if(cycle&&(p.board||p.leaveBus||p.fromDoor)&&atWheel(cycle,q)&&
      (!atWheel(cycle,p)||d<distance2(p,other)))return false
  }
  for (const car of life.cars) {
    if(!insideCar(q,car,.32)||abs(ground-(car.ground||0))>2.65)continue
    // Walking diagonally into the long side can increase distance to the
    // centre while moving inside a corner. Only allow an exit from overlap.
    if (!insideCar(p,car,.32) || distance2(q,car)<=distance2(p,car))return false
  }
  if(standAt(life,q,p)||onSlope(life.world,q.x,q.z))return false
  if(touchesTrain(life,q.x,q.z,.32,ground)||life.world.blocked(q.x,q.z,.32,ground))return false
  const next=life.world.floor?.(q.x,q.z,ground)||0
  return abs(next-ground)<.44&&dryWalk(life.world,q.x,q.z,next)?next:false
}

// Walk around a bin, another passer-by or the flank of a parked vehicle.
// Retain the selected side to avoid oscillating during head-on encounters.
export function walk(life, p, player, dt, yaw, speed, normal=false) {
  if(normal&&speed>0&&waitForTrain(life,p,yaw)){
    p.speed=0
    p.gesture='idle'
    return true
  }
  const turn = p.avoidUntil > life.time ? p.avoid : 0
  const side = p.avoid < 0 ? -1 : 1
  const step = speed * dt
  // At a bend or a change of destination, turn before going forward.
  // Leave escape and emergency motions free to take a quick step back.
  if(normal&&step>0&&!turn&&!(p.headingAt>life.time)){
    const towards=angle(yaw-p.yaw)
    if(abs(towards)>1.625){
      p.speed=0
      p.gesture='idle'
      p.yaw+=clamp(towards,-dt*5.45,dt*5.45)
      return true
    }
  }
  for (let i = 0; i < 7; i++) {
    // At right angles to a long obstacle, a short step away is needed
    // to clear the edge before following it to the nearest corner.
    const delta = i === 0 ? turn : i === 1 ? 0.79 * side : i === 2 ? -0.79 * side :
      i === 3 ? 1.54 * side : i === 4 ? -1.54 * side : i === 5 ? 1.75 * side : -1.75 * side
    let bearing=yaw+delta
    if(normal&&p.headingAt>life.time){
      const arc=dt*10.88
      bearing=p.footYaw+clamp(angle(bearing-p.footYaw),-arc,arc)
    }
    // Do not jump from one sidestep into its mirror image. If a
    // regular walker cannot pass on this heading, let them pause and
    // re-evaluate the obstruction. Fleeing actors keep their full arcs.
    const change=angle(bearing-p.yaw)
    if(normal&&abs(change)>1.635)continue
    const q = { x: p.x + step * sin(bearing), z: p.z - step * cos(bearing) }
    const next=stepGround(life,p,q,player)
    if(next===false)continue
    p.x = q.x
    p.z = q.z
    p.ground=next
    p.yaw += clamp(change, -dt * 6.4, dt * 6.4)
    p.speed = speed
    if(normal){p.headingAt=life.time+.053;p.footYaw=bearing}
    if (i > 0) {
      p.avoid = delta
      p.avoidUntil = life.time + 0.32
    }
    return true
  }
  p.speed = 0
  return false
}

function joinNext(life, p) {
  const w = p.walk, s = w.segment
  const end = w.dir > 0 ? s.b : s.a
  let chosen = null, sum = 0
  for (const other of end.links) {
    if (other === s || !walkable(other)&&!(s.railWalk&&other.railWalk&&s.perron===other.perron)) continue
    const dir = end === other.a ? 1 : -1
    const forward = dir * w.dir * (s.dx * other.dx + s.dz * other.dz)
    const sameBank = p.strolling && s.r.name === other.r.name && other.r.type === 'footway'
    const preferred = sameBank ? 140 : other.r.drive ? 0.38 : 1
    const rate = preferred * (1 + max(0, forward) * 2.4) * directionBias(p,life,end,other,dir)
    if (life.random() * (sum += rate) < rate) chosen = { segment: other, dir }
  }
  if (!chosen) {
    w.dir *= -1
    if(s.r.coffeePier&&w.dir===-1&&!p.police&&stopForView(life,p))return
    p.rest = life.time + 1.2 + life.random() * 3
    return
  }
  const link = chosen.segment
  const side = (p.z - end.z) * link.dx - (p.x - end.x) * link.dz
  if (p.strolling && (s.r.name !== link.r.name || link.r.type !== 'footway')) p.strolling = false
  const offset = p.strolling ? w.offset * w.dir * chosen.dir : lateral(link) * (side < 0 ? -1 : 1)
  p.walk = { ...chosen, t: chosen.dir > 0 ? 0 : link.len, offset }
}

export function returnToPath(life, p) {
  const elevated=s=>s.r.shortSpan||s.r.walkbridge||s.r.spanApproach||s.r.river&&!s.r.drive
  let nearest = life.world.nearest(p.x, p.z, 32, p.ground>.35?elevated:walkable)
  if((p.leftBus>life.time||p.noRide>life.time)&&nearest&&!nearest.s.r.drive){
    // A mapped footway can end in the middle of the carriageway, at
    // the centreline of a crossing. Join the pavement on the side of
    // the exit instead of walking back towards the moving vehicle.
    const lane=life.world.nearest(nearest.x,nearest.z,12,s=>s.r.drive&&s.r.type!=='service')
    if(lane&&lane.d<lane.s.r.width*.5-.25){
      nearest=life.world.nearest(p.x,p.z,14,s=>s.r.drive&&s.r.type!=='service')||nearest
    }
  }
  if (nearest) {
    const { s, t, x, z } = nearest
    const side = (p.z - z) * s.dx - (p.x - x) * s.dz
    const dir = sin(p.yaw) * s.dx - cos(p.yaw) * s.dz < 0 ? -1 : 1
    p.walk = { segment: s, t, dir, offset: lateral(s) * (side < 0 ? -1 : 1) }
  }
}

// A small queue stands on the sidewalk outside the swept bus body.
// The post itself stays accessible to the player reading the route list.
export function waitAtStop(life,player,stop,safe,lines,count=Infinity) {
  const available=lines&&linesAt(lines,stop).filter(e=>runsAt(life,e.line,e.stop))
  if(available&&!available.length)return
  const match=life.world.nearest(stop.x,stop.z,24,s=>s.r.drive)
  if(!match)return
  const {s,t}=match
  const sign=(stop.z-match.z)*s.dx-(stop.x-match.x)*s.dz<0?-1:1
  const seed=Math.abs(Math.round(stop.x*17+stop.z*37))
  const quota=2+seed%2+(life.crowd?.stop||0)
  for(let i=0;i<quota&&life.people.length<count;i++){
    const along=[2.6,-1.34,4.35,-3.18][i]*sign
    const n=makePerson(life,s,clamp(t+along,0,s.len),sign,(seed+i*7)%32)
    const offset=sign*(s.r.width*.5+1.24+(i%2)*.6)
    Object.assign(n,point(s,t+along,offset))
    if(gap(n,player)<1.9||!safe(n))continue
    const lane=life.world.nearest(n.x,n.z,13)
    if(lane&&lane.d<lane.s.r.width*.5+.62)continue
    const target=point(s,t-sign*14)
    Object.assign(n,{waiting:stop,rest:life.time+29+seed%13,gesture:i===1?'call':'idle',
      yaw:yawTo(n,target),nextChat:life.time+26,lastStop:life.time+72})
    if(i===1&&lines){
      // One commuter wants a particular departure. The others may
      // take any service calling at this stop.
      const options=available
      if(options.length>1)n.preferredStop=options[seed%options.length].stop
    }
    n.walk.offset=offset
    life.people.push(n)
  }
}

// Reserve the exit first. On a two-door bus the second entrance joins
// the queue only after the passenger leaving has cleared the vestibule.
export function platformExchange(life,bus,player){
  if(life.wanted||bus.fire)return
  let leaving
  for(const rider of bus.riders)if(rider.stops>0)rider.stops--
  const index=bus.riders.findIndex(rider=>!rider.stops)
  if(index>=0&&life.people.length<=[18,27,35][life.quality]){
    const lane=exitLane(life,bus,player)
    const door=lane?.door
    const path=door&&life.world.nearest(door.x,door.z,21,walkable)
    if(path){
      const [rider]=bus.riders.splice(index,1)
      leaving=makePerson(life,path.s,path.t,1,rider.variant)
      Object.assign(leaving,door,{
        yaw:bus.yaw+Math.PI/2,hp:rider.hp,noRide:life.time+42,nextChat:life.time+4,
        leftBus:life.time+6.84,leaveBus:lane,
      })
      if(rider.shopping)leaving.shopping=rider.shopping
      returnToPath(life,leaving)
      life.people.push(leaving)
      offerChange(life,bus,leaving,player)
    }
  }
  for(const {n,enter,before,waitFor,via} of platformQueue(life,bus,player,leaving)){
    endChat(life,n)
    stopWatching(n)
    n.board={bus,enter,before,waitFor,via}
    n.rest=n.avoidUntil=0
    n.waiting=n.preferredStop=null
  }
}

function platformWalk(life,p,player,dt){
  const {train:t,door,station,cycle,delay,waiting,aim,until}=p.rail
  const cancel=()=>{
    p.rail=null
    if(p.walk?.segment?.railWalk){
      const m=life.world.nearest(p.x,p.z,5,s=>s.railWalk&&s.perron===p.walk.segment.perron)
      if(m)p.walk={segment:m.s,t:m.t,dir:sin(p.yaw)*m.s.dx-cos(p.yaw)*m.s.dz<0?-1:1,offset:0}
    }else returnToPath(life,p)
    return false
  }
  if(life.wanted||life.time>=until||p.rest>life.time||p.alarm>life.time||
    p.call>life.time||p.evadeUntil>life.time||cycle<t.cycle)return cancel()
  if(waiting){
    if(t.manual||station&&t.station!==station||t.riders.length>=8)return cancel()
    if(t.cycle===cycle&&(!t.available||t.hold<4.2))return cancel()
    if(t.cycle<cycle||t.doors<.98||t.pause-t.hold<delay){
      p.speed=0
      p.gesture='idle'
      p.yaw+=clamp(angle(yawTo(p,door)-p.yaw),-dt*3.65,dt*3.65)
      return true
    }
  }
  // The collision body reserves the doorway. Animate the step across the
  // sill separately so the cabin isn't treated as a hit on a pedestrian.
  const rail=p.rail
  if(rail.crossing||!waiting&&rail.crossing===undefined){
    if(t.manual||!t.available||t.doors<.94)return cancel()
    rail.crossing=true
    rail.progress=min(1,(rail.progress||0)+dt/1.056)
    if(rail.progress<1){
      p.gesture='walk'
      p.speed=0
      const pose=rail.pose??=Object.create(p)
      railSteps(pose,t.coaches[door.coach],door,waiting?rail.progress:1-rail.progress,waiting)
      return true
    }
    if(waiting){
      t.riders.push({variant:p.variant,hp:p.hp,coach:door.coach})
      p.embarked=true
      return true
    }
    rail.crossing=false
    p.yaw=rail.pose?.yaw??p.yaw
    rail.pose=null
  }
  const goal=aim||door
  const d=gap(p,goal)
  if(d<(waiting?.18:.37)){
    if(!waiting)return cancel()
    if(t.hold<5.34||player.rail?.door===door&&player.rail.mode!=='passenger')return cancel()
    rail.crossing=true
    return true
  }
  p.gesture='walk'
  walk(life,p,player,dt,yawTo(p,goal),min(d/dt,max(p.pace,waiting?1.54:1.23)))
  return true
}

function boarding(life, p, player, dt) {
  const { bus, enter } = p.board
  if (life.wanted || p.alarm > life.time || p.call > life.time || p.rest > life.time ||
      player.armed&&!player.hidden&&!player.car&&!player.passenger&&distance2(p,player)<10**2 || life.shots?.until>life.time&&distance2(p,life.shots)<27**2 ||
      !bus.doorsOpen || bus.fire || bus.hp <= 0 || !life.cars.includes(bus)) {
    p.board = null
    returnToPath(life,p)
    return false
  }
  if(waitInLine(life,p,dt))return true
  if (gap(p,enter) < .33) {
    const rider={variant:p.variant,hp:p.hp}
    if(p.shopping)rider.shopping=p.shopping
    if(bus.line)rider.stops=1+(p.variant+bus.riders.length)%4
    // Finish stepping over the sill before the doors start closing.
    if(bus.line&&Number.isFinite(bus.hold))bus.hold=max(bus.hold,life.time+1.59)
    riderEntry(bus,rider,enter,life.time)
    bus.riders.push(rider)
    p.board=null
    p.embarked = true
    return true
  }
  p.gesture = 'walk'
  if(p.board.via&&gap(p,p.board.via)<.167)p.board.via=null
  walk(life,p,player,dt,yawTo(p,p.board.via||enter),max(1.59,p.pace))
  return true
}

function trafficAhead(life, p) {
  let nearest = Infinity
  for (const c of life.cars) {
    if ((!c.transit && abs(c.speed) < 1.3) || distance2(p, c) > 58 ** 2) continue
    if(abs((p.ground||0)-(c.ground||0))>2.65)continue
    const x = p.x - c.x, z = p.z - c.z
    const along = x * sin(c.yaw) - z * cos(c.yaw)
    const lateral = x * cos(c.yaw) + z * sin(c.yaw)
    const width = vehicleWidth(c) / 2 + 0.64
    const front = along - Math.sign(c.speed || 1) * vehicleLength(c) / 2
    const eta = front / (c.speed || 0.01)
    if (c.transit && !c.doorsOpen && (front > -.5 || c.stuck>.48&&along>-6.34) && front < 2.45 && abs(lateral) < width) {
      p.evade = c.yaw + (lateral < 0 ? -1.57 : 1.57)
      p.evadeUntil = life.time + 0.57
    }
    if (eta < -0.2 || eta > 2.4) continue
    const projection = lateral + sin(p.yaw - c.yaw) * p.speed * eta
    if (min(abs(projection), abs(lateral)) > width) continue
    nearest = min(nearest, eta)
    if (eta < 1.16 && abs(lateral) < width) {
      p.evade = c.yaw + (lateral < 0 ? -1.57 : 1.57)
      p.evadeUntil = life.time + 0.6
      if (c.driven && distance2(c, p) < 225) life.voice(p, 'traffic')
    }
  }
  return nearest
}

export function endChat(life, p) {
  if (!p.chat) return
  const { man, woman } = p.chat
  for (const n of [man, woman]) {
    if(n.chat?.photo)stopPhoto(n)
    else n.glance=0
    n.chat = null
    n.nextChat = life.time + 20 + life.random() * 24
  }
}

function conversation(life, p, player, dt) {
  const talk = p.chat
  const other = p === talk.man ? talk.woman : talk.man
  if (life.time >= talk.until || !life.people.includes(other) || other.hp <= 0 ||
      other.gesture === 'down' || other.alarm > life.time || other.call > life.time) {
    endChat(life, p)
    return false
  }
  if(talk.photo){
    if(posePhoto(life,p,player,dt,walk))return true
    endChat(life,p)
    return false
  }
  p.speed = 0
  // The head starts turning towards the speaker before the shoulders.
  const turn=angle(yawTo(p,other)-p.yaw)
  const rate=p.variant>=28?2.69:3.74
  p.yaw+=clamp(turn,-dt*rate,dt*rate)
  const glance=p.glance||0
  p.glance=glance+clamp(clamp(turn,-.493,.493)-glance,-dt*4.44,dt*4.44)
  const response = life.time - talk.start > 3.15
  p.gesture = (response ? p === talk.woman : p === talk.man) ? 'chat' : 'idle'
  if (p === talk.woman && response && !talk.answered) {
    talk.answered = true
    if (talk.audible && distance2(p, player) < 19 ** 2) life.voice(p, 'greetings', talk.index)
  }
  return true
}

function pauseAtStop(life, p) {
  if (p.lastStop > life.time || p.noRide>life.time || life.time < p.checkStop) return false
  p.checkStop = life.time + 1.6
  const venue = life.world.near(p.x, p.z, 4, 'stops').find(s => distance2(p, s) < 16)
  if (!venue || life.random() > 0.44 || life.servingStop?.(venue)===false) return false
  p.waiting=venue
  p.lastStop = life.time + 80
  p.rest = life.time + 5 + life.random() * 10
  p.facePlace=venue
  p.gesture = life.random() < 0.43 ? 'call' : 'idle'
  return true
}

function social(life, p, player, dt) {
  if (life.wanted || p.police || p.gesture === 'down') return false
  if (p.chat) return conversation(life, p, player, dt)
  if (!available(life, p) || life.time < p.meetAt) return false
  p.meetAt = life.time + 0.52 + life.random() * 0.48
  if (pauseAtStop(life, p)) {
    p.speed = 0
    return true
  }
  if (p.crossing || life.time < life.nextConversation||pierPassage(life.world,p)) return false
  for (const n of life.people) {
    if (n.gender === p.gender || distance2(n, p) > 3.5 ** 2 || !available(life, n) ||
        n.crossing || pierPassage(life.world,n) || !clear(life.world, n, p)) continue
    const man = p.gender === 'm' ? p : n
    const woman = man === p ? n : p
    let index = Math.floor(life.random() * 8)
    if (index === life.lastChat) index = (index + 3) % 8
    if (life.rain < 0.2 && index === 2) index = life.lastChat === 7 ? 3 : 7
    if(invitePhoto(life,man,woman,player,index))return conversation(life,p,player,dt)
    const audible = distance2(p, player) <= 19 ** 2 && life.voice(man, 'greetings', index)
    if (audible) life.lastChat = index
    life.nextConversation = life.time + (audible ? 13 : 1.8)
    man.chat = woman.chat = { man, woman, index, start: life.time, until: life.time + 7, audible }
    return conversation(life, p, player, dt)
  }
  return false
}

function streetWalk(life, p, player, dt) {
  if (!p.walk) {
    p.speed = 0
    p.gesture = 'idle'
    return
  }
  const w = p.walk, s = w.segment
  let speed=walkingSpeed(life,p)
  if (p.friend) {
    const partner = p.friend
    if (!p.strolling || !partner.strolling || partner.hp <= 0 || partner.gesture === 'down' ||
        partner.alarm > life.time || !life.people.includes(partner) || distance2(p,partner)>7.8**2) {
      partner.friend = p.friend = null
      partner.glance = p.glance = 0
    } else {
      const along = ((partner.x-p.x)*s.dx + (partner.z-p.z)*s.dz)*w.dir
      speed += clamp(along*.56,-.63,.43)
      const elapsed = life.time - p.glanceAt
      if (elapsed>1.7) p.glanceAt = life.time+3.1+life.random()*6
      const side = Math.sign(w.dir * ((partner.z-p.z)*s.dx - (partner.x-p.x)*s.dz))
      p.glance = elapsed>0 && elapsed<1.7 ? side*.67*sin(elapsed*Math.PI/1.7) : 0
    }
  }
  const t = clamp(w.t + w.dir * speed * dt, 0, s.len)
  const drift = p.strolling ? .132*sin(p.drift + t*.25) : 0
  let aim=walkAim(life,p,w,t,speed,drift)
  if(p.fromDoor)aim=alongPlatform(life,p,aim)
  if(s.r.landingStage&&life.world.blocked(aim.x,aim.z,.37,p.ground)){
    // The mapped footway ends inside the waterside kiosk.
    w.dir=-w.dir
    p.rest=life.time+1.2+life.random()*2.6
    p.speed=0
    p.gesture='idle'
    return
  }
  const d = gap(p, aim)
  p.gesture = 'walk'
  if (d < 1e-5 || walk(life, p, player, dt, yawTo(p,aim), min(speed, d / dt),true)) {
    if(p.gesture==='idle')return
    p.blocked = 0
    if(proceed(life,p,w,t,d))joinNext(life,p)
  } else {
    p.gesture = 'idle'
    p.blocked = (p.blocked || 0) + dt
    if (p.blocked > 0.8) {
      returnToPath(life, p)
      p.walk.dir = -w.dir
      p.blocked = 0
      p.rest = life.time + 0.6
    }
  }
}

function carStrike(life, p, player) {
  const c = player.car
  if (!c || player.hidden || !insideCar(p, c, 0.32) || p.hitUntil > life.time) return
  const v = abs(c.speed)
  if (v < 2.4) {
    const right = (p.x - c.x) * cos(c.yaw) + (p.z - c.z) * sin(c.yaw)
    p.evade = c.yaw + (right > 0 ? 1.57 : -1.57)
    p.evadeUntil = life.time + 0.47
    return
  }
  p.hitUntil = life.time + 5.2
  p.hp = max(0, p.hp - min(100, 4.3 * v + 0.15 * v * v))
  const direction = c.yaw + (c.speed < 0 ? Math.PI : 0)
  const lateral = clamp((p.x-c.x)*cos(direction)+(p.z-c.z)*sin(direction),-.95,.95)
  const impact = direction+lateral*.69
  fall(p,sin(impact),-cos(impact),v,'car')
  p.down = life.time + 2.3
  p.gesture = 'down'
  p.speed = 0
  endChat(life, p)
  crashReport(life,p,v,c,true)
}

// A volley can have several origins. Keep each civilian running from
// the closest recent one. A new shot must not restart a phone call.
export function hearShots(life,shot,report){
  let caller,score=Infinity
  for(const p of life.people){
    if(p.police||p.hp<=0||p.ragdoll||p.hidden||p.gesture==='down'||p.ride||p.scooter||
      p.rail||p.embarked||p.evacuating||p.roadRole&&!p.attendant)continue
    const d2=distance2(p,shot)
    if(d2>48**2)continue
    const turn=(p.variant||0)%7
    if(!(p.boltUntil>life.time)){
      p.escapeTurn=(turn-3)*.113
      p.boltAt=life.time
    }
    if(!p.threat||!(p.boltUntil>life.time)||p.threat.until<life.time+4||distance2(p,p.threat)>=d2)p.threat=shot
    p.alarm=p.boltUntil=life.time+5.5+turn*.47
    p.frightUntil=life.time+18
    if(p.confront){
      p.punch=p.handsUp=0
      p.confront=null;p.blocking=false
    }
    endChat(life,p)
    if(!report||p.call>life.time)continue
    const rank=Math.abs(d2-16**2)
    if(rank<score){score=rank;caller=p}
  }
  if(caller&&!(life.witnessUntil>life.time)){
    life.witnessUntil=life.time+9
    caller.call=life.time+2.55
    life.voice(caller,'witness')
  }
  return !!caller
}

export function updatePerson(life, p, player, dt) {
  if(p.hitReaction>0&&!p.police)p.hitReaction=max(0,p.hitReaction-dt)
  if (p.hp > 0 && !p.ragdoll) carStrike(life, p, player)
  if(p.unseated&&stepOffBike(life,p))return
  if(p.attendant&&(p.alarm>life.time||p.evadeUntil>life.time||p.call>life.time||p.down>life.time||p.hp<=0))p.pumpReach=0
  if (p.ragdoll) simulate(p,dt,life.world,life)
  if (p.hp <= 0 || p.down > life.time) {
    leaveBench(life,p)
    stopWatching(p)
    p.connection=p.board=p.leaveBus=null
    p.gesture = 'down'
    p.speed = 0
    endChat(life, p)
    if (p.hp <= 0) {
      p.removeAt ??= life.time + 23
      p.confront=null
      p.punch=p.handsUp=0
      p.blocking=false
    }
    return
  }
  if (p.gesture === 'down') {
    if (life.cars.some(c => insideCar(p, c, 0.28))) return
    p.gesture = 'idle'
  }
  if(p.evacuating)return
  if (p.scooter || p.police && (life.wanted || p.patrol || life.inspection?.officer===p)) return
  if (p.board && boarding(life,p,player,dt)) return
  if (!(p.noticeAt > life.time)) {
    p.noticeAt = life.time + (distance2(p, player) < 42 ** 2 ? 0.14 : 0.37) + life.random() * 0.08
    p.waitForCar = trafficAhead(life, p) < 1.85
    if(p.boltUntil>life.time){
      p.alarm=max(p.alarm,p.boltUntil)
    }else if (!p.police && life.shots?.until>life.time && distance2(p,life.shots)<27**2 && !p.rail && (!p.roadRole||p.attendant)){
      p.alarm=life.time+3.1
      p.threat=life.shots
    }else if (!p.police && player.armed && !player.hidden && !player.passenger && !player.car && distance2(p, player) < 11 ** 2 &&
        clear(life.world, player, p)) {
      if(!p.confront&&!(p.frightUntil>life.time)){
        p.frightUntil=life.time+18
        reactTo(life,p,player,'weapon')
      }
      p.alarm = life.time + 3
      p.threat = { x: player.x, z: player.z }
    }
    if (!p.bench&&!p.connection&&!p.interview&&!p.roadRole&&!p.ground&&!p.rail&&!p.crossing&&!p.errand && p.walk && !p.chat && !p.waitForCar) opportunisticCrossing(life,p)
  }
  if(p.bench&&stepBench(life,p,player,dt,walk))return
  const dodge = p.evadeUntil > life.time
  if (p.rail && platformWalk(life,p,player,dt)) return
  if (dodge || p.alarm > life.time || p.call > life.time || p.confront) {
    endChat(life, p)
    if(p.waiting){stopWatching(p);p.waiting=p.preferredStop=null;p.rest=0}
    if(p.connection){p.connection=null;p.nextChat=life.time+4;p.noRide=life.time+21}
    p.leaveBus=null
    if (p.friend) {
      p.friend.glance = p.glance = 0
      p.friend.friend = p.friend = null
    }
    p.strolling = false
    if(p.crossing)p.glance=0
    p.errand=p.commute=null
    if(p.byWater){p.byWater=null;p.glance=0}
    p.crossing = null
    p.rejoin = true
    if(p.confront&&stepConfrontation(life,p,player,dt,walk))return
    if(!dodge&&!(p.call>life.time||p.alarm>life.time))return
    const escape=p.boltUntil>life.time
    if (!dodge && p.call > life.time && (!escape||life.time-p.boltAt>.82)) {
      p.gesture = 'call'
      p.speed = 0
      return
    }
    p.gesture = !dodge&&p.call>life.time?'call':'flee'
    const run=escape?3.9+Math.min(1.45,(p.pace||1)*.86):3.75
    walk(life,p,player,dt,dodge?p.evade:yawTo(p.threat,p)+(escape?p.escapeTurn:0),dodge?4.35:run)
    return
  }
  if(p.leaveBus&&stepOff(life,p,player,dt,walk))return
  if(p.attendant)return serveCar(life,p,player,dt,walk)
  if (p.roadRole)return
  if(stepAside(life,p,player,dt,openStep,walk))return
  if(p.connection&&stepChange(life,p,player,dt,walk))return
  if (p.rejoin) {
    p.rejoin = false
    returnToPath(life, p)
    if(p.turnBack&&p.walk){
      p.walk.dir*=-1
      p.turnBack=false
    }
  }
  if (p.chat && life.wanted) endChat(life, p)
  if (p.waiting && !(p.checkSchedule>life.time)) {
    p.checkSchedule=life.time+1.9
    if(life.servingStop?.(p.waiting,p.preferredStop)===false)p.rest=0
  }
  if (p.rest > life.time) {
    p.speed = 0
    if (p.gesture !== 'wave' && p.gesture !== 'call') p.gesture = 'idle'
    if(p.waiting)watchService(life,p,dt)
    if(p.facePlace&&!p.stopLook)p.yaw+=clamp(angle(yawTo(p,p.facePlace)-p.yaw),-dt*3.5,dt*3.5)
    return
  }
  p.facePlace=null
  stopWatching(p)
  p.waiting=p.preferredStop=null
  if (p.crossing) return stepCrossing(life,p,player,dt,walk)
  if (p.waitForCar) {
    p.speed = 0
    p.gesture = 'idle'
    return
  }
  if(p.errand?.yard)return gardenWalk(life,p,player,dt,walk)
  if(p.errand)return stepTrip(life,p,player,dt,walk)
  if(p.byWater&&visitFloat(life,p,player,dt,walk))return
  if (social(life, p, player, dt)) return
  streetWalk(life, p, player, dt)
}
