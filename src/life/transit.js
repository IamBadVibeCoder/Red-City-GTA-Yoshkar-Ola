import {crossingAtDoor} from './platform-bikes.js'
import {runsAt} from './timetable.js'
import {initialBusLoad} from './commute.js'
import {zebraGap} from './crossings.js'
import {incoming,serving,linesAt,nearPlatform} from './departures.js'
import {relayYield} from './transit-yield.js'
import {canEnter} from './streaming.js'
import extraStops from './calls41.json' with {type:'json'}
import additions from './services41.json' with {type:'json'}
import southern from './services48.json' with {type:'json'}
import northern from './services46.json' with {type:'json'}
import suburbs from './services42.json' with {type:'json'}
import reroutes from './reroutes41.json' with {type:'json'}
import scheduled from './bus-lines.json' with { type: 'json' }
import shuttles from './shuttle-lines.json' with {type:'json'}
import {transitDoors,transitLength,transitWidth} from './transit-doors.js'
import extensions from './trolley-lines.json' with {type:'json'}
import routes from './routes.json' with { type: 'json' }
import {vehicleLength,vehicleWidth,streetBodies, gap, distance2, clear, angle, yawTo, clamp, min, max, abs, sin, cos, sqrt, insideCar } from './math.js'
import { collision, driveable, dangerGap } from './traffic.js'
import { signalAt, stopReference } from './signals.js'
import {railStop,railSpawnBlocked} from './railway-alert.js'
import { platformExchange } from './people.js'

// Cumulative metres measured on the ordered OSM ways. A loop may pass
// the same intersection twice, so prefer a platform on the right.
function project(line, x, z, platform = false, near=null, limit=Infinity) {
  let nearest = limit*limit, at = 0
  for (const part of line.parts) {
    // Limit dispatch work on the seven long suburban circuits. A stop
    // may lie close to both directions of the same line.
    const dx=Math.max(part.left-x,x-part.right,0), dz=Math.max(part.top-z,z-part.bottom,0)
    if(dx*dx+dz*dz>=nearest)continue
    for (const s of part.sections) {
      const dx = x - s.x, dz = z - s.z
      const t = clamp(s.u * dx + s.v * dz, 0, s.len)
      if(near!=null&&abs(near-s.start-t)>30)continue
      const wrongSide = platform && s.u * dz - s.v * dx < -0.5
      const score = (dx - t * s.u) ** 2 + (dz - t * s.v) ** 2 + (wrongSide ? 290 : 0)
      if (score < nearest) {
        nearest = score
        at = s.start + t
      }
    }
  }
  return { at, distance: sqrt(nearest) }
}

export function readRoute(raw) {
  const { path, ref, platforms } = raw
  const sections = []
  let length = 0
  for (let i = 0; i < path.length; i += 2) {
    const j = (i + 2) % path.length, x = path[i], z = path[i + 1]
    const dx = path[j] - x, dz = path[j + 1] - z, len = Math.hypot(dx, dz)
    if (len < 0.02) continue
    sections.push({ x, z, len, start: length, u: dx / len, v: dz / len })
    length += len
  }
  const parts=[]
  for(let i=0;i<sections.length;i+=28){
    const part=sections.slice(i,i+28),end=sections[(i+part.length)%sections.length]
    const xs=part.map(p=>p.x),zs=part.map(p=>p.z)
    parts.push({sections:part,left:min(...xs,end.x),right:max(...xs,end.x),top:min(...zs,end.z),bottom:max(...zs,end.z)})
  }
  const line = { ref:ref==='8'&&!raw.direction?'М8':ref, sections, length, parts, bus:!!raw.direction, direction:raw.direction, shuttle:/К$/.test(ref) }
  const stops = []
  for (const platform of platforms) {
    let [x, z, name] = platform
    // OSM 13616263 has the platform opposite the direction of travel
    // on Кирзавод. The northbound node on the same road, 66 m ahead,
    // serves М2 and 7. Keep the unmodified relation in routes.json.
    if (ref === '8' && name === 'Кирзавод' && x===3455 && z===921.1) {
      const north=routes.find(r=>r.ref==='7')?.platforms.find(s=>s[2]===name)
      if(north) [x,z]=north
    }
    const { at, distance } = project(line, x, z, true,platform[3])
    if (distance > 42 || stops.some(o => min(abs(o.at - at), length - abs(o.at - at)) < 22)) continue
    stops.push({ x, z, at, name })
  }
  line.stops = stops.sort((a,b) => a.at - b.at)
  return line
}
const original=routes.map(readRoute),extended=extensions.map(readRoute)
const coaches=scheduled.map(readRoute),vans=shuttles.map(readRoute)
const added=[...additions,...suburbs,...northern,...southern].map(readRoute)
// The first 23 slots are persisted in tickets and interchange pins.
// The three subsets used by wires, dispatch and signs are not ticket order.
export const publicLines=[...original,...coaches,...extended,...vans,...added]
// Only a previously paid ride may use the former alignment. Keep its
// precise position, doors and riders through any number of reloads. New
// departures and route planning exclusively use the revised alignments.
const formerRoutes=new Map()
for(const data of reroutes){
  const route=publicLines.findIndex(l=>l.ref===data.ref)
  const former=publicLines[route]
  former.retired=true
  formerRoutes.set(route,former)
  publicLines[route]=readRoute(data)
}
// A new visit can fall between any pair of legacy visits. Keep the
// original timepoints and ticket indices separate from today's stop order.
for(const [i,x,z,name] of extraStops.names){
  const stop=publicLines[i].stops.find(p=>p.x===x&&p.z===z)
  if(stop&&stop.name!==name){stop.formerName=stop.name;stop.name=name}
}
for(const [i,x,z,name,at] of extraStops.calls){
  const line=publicLines[i]
  line.originalStops??=line.stops.slice()
  line.stops.push({x,z,name,at})
}
for(const line of publicLines)if(line.originalStops)line.stops.sort((a,b)=>a.at-b.at)
export const transitLines=publicLines.filter(l=>!l.bus)
export const busLines=publicLines.filter(l=>l.bus&&!l.shuttle)
export const shuttleLines=publicLines.filter(l=>l.shuttle)
// A mapped trolley turnaround may be tagged as a narrow service
// driveway. Leave that lane clear even when the next bus is not loaded.
// This only filters random kerb parking. Surveyed bays stay where they are.
const turnarounds=new WeakMap()
export function transitAisle(s){
  if(s.r.type!=='service'||s.r.width>6.7)return false
  if(turnarounds.has(s))return turnarounds.get(s)
  const x=(s.a.x+s.b.x)*.5,z=(s.a.z+s.b.z)*.5
  const onLine=publicLines.some(line=>{
    const r=project(line,x,z,false,null,1.1)
    if(r.distance>=1.1)return false
    const a=sample(line,r.at-2.4),b=sample(line,r.at+2.4)
    return abs((b.x-a.x)*s.dx+(b.z-a.z)*s.dz)>4.12
  })
  turnarounds.set(s,onLine)
  return onLine
}

// Renderer contact wires use the map on which a trolley was dispatched.
// Keep the full world out of saved vehicles and short-lived copies.
const services=new WeakMap()
export const serviceWorld=car=>services.get(car)
const modulo = (line, d) => ((d % line.length) + line.length) % line.length

function sample(line, d) {
  const at = modulo(line, d)
  let lo = 0, hi = line.sections.length
  while (hi > lo + 1) {
    const mid = (lo + hi) >> 1
    if (line.sections[mid].start <= at) lo = mid
    else hi = mid
  }
  const s = line.sections[lo], t = at - s.start
  return { x: s.x + s.u * t, z: s.z + s.v * t }
}

function pose(line, d, offset) {
  const a = sample(line, d - 3.04), b = sample(line, d + 3.04)
  const yaw = yawTo(a, b)
  return {
    x: (a.x + b.x) * 0.5 + cos(yaw) * offset,
    z: (a.z + b.z) * 0.5 + sin(yaw) * offset,
    yaw,
  }
}

export function wireAnchor(world, line, at) {
  const d = modulo(line, at)
  return pose(line, d, offsetAt(world, line, d))
}

function offsetAt(world, line, d) {
  const p = sample(line, d)
  const segment=world.nearest(p.x,p.z,7,driveable)?.s
  const road=segment?.r
  if (!road) return 0
  let offset = clamp(road.width * 0.5 - 1.77, road.oneway ? 0 : 1.17, 4.86)
  // The gates at the coach station each span one narrow driveway.
  // The usual two-way bias clips the fixed cabinet even with the arm
  // fully raised. Centre the bus until its rear has passed the post.
  if(road.type==='service'&&road.width<5.4&&world.layers?.liftGates){
    for(const gate of world.layers.liftGates.at(p.x,p.z)){
      const d=gap(gate,p)
      if(d<9.5)offset=min(offset,.22+max(0,d-5)*.24)
    }
  }
  // Some platform nodes are surveyed on the kerb, others in the bay.
  // Leave the passenger space to stand on the right in either case.
  for (const stop of line.stops) {
    const delta = abs(stop.at - d)
    if (delta > 22) continue
    const base = sample(line, stop.at)
    offset = min(offset, max(0, gap(stop, base) - 2.49) + max(0, delta - 4) * 0.14)
  }
  // Check the swept right flank ahead of the stop. On narrow stretches
  // a surveyed facade can sit closer than the nominal road width suggests.
  // Leave time for the driver to move inwards before reaching the wall.
  const body=pose(line,d,0)
  const ux=sin(body.yaw),uz=-cos(body.yaw)
  // stepTransit can move sideways by only .146 m per metre. Begin the
  // merge before the width change, leaving room for the front overhang.
  if(segment.busMerge||segment.busWiden){
    const dot=ux*segment.dx+uz*segment.dz
    const taper=segment.busMerge?.dir*dot>.55?segment.busMerge:
      segment.busWiden?.dir*dot>.55?segment.busWiden:null
    if(taper)offset=min(offset,taper.offset+max(0,gap(taper,p)-4)*.132)
  }
  const near=off=>{
    for(const t of [9.5,4.7,0,-4.7,-8.5])
      if(world.blocked(body.x+ux*t-uz*off,body.z+uz*t+ux*off,1.31))return true
    return false
  }
  if(offset>0&&near(offset)){
    for(let d=.28;d<min(offset+.2,1.97);d+=.28){
      const adjusted=max(0,offset-d)
      if(!near(adjusted))return adjusted
    }
  }
  return offset
}

// A vehicle must not materialize halfway through a trolleybus turn.
// Cache the next 350 m and reserve a slightly wider envelope for parking,
// since a stationary vehicle cannot yield later.
export function occupiesTransitLane(bus, car) {
  if(bus.seized)return false
  if (!bus.ahead || modulo(bus.line, bus.at - bus.ahead.at) > 16) {
    const points = []
    for (let d = -6; d <= 350; d += 4) points.push(sample(bus.line, bus.at + d))
    bus.ahead = { at: bus.at, points }
  }
  const r = car.parked ? 12 : 7.6
  for (const p of bus.ahead.points) {
    if (distance2(p, car) < r * r) return true
  }
  return false
}

function nextStop(line, at) {
  return line.stops.find(s => s.at > at + 0.01) ?? line.stops[0]
}

function blocked(life, c, dest, player) {
  if(c!==dest){
    dest.transit=true
    dest.bus=c.bus
    dest.shortBus=c.shortBus
    dest.routeNumber=c.routeNumber
    dest.ground=c.ground||0
  }
  const reach=transitLength(c)*.5-1.06, radius=transitWidth(c)*.5-.085
  for (let i=-2;i<=2;++i) {
    const t=i*.5*reach
    const x = dest.x + t * sin(dest.yaw), z = dest.z - t * cos(dest.yaw)
    if (life.world.blocked(x, z, radius,0,true)) return true
  }
  for (const other of life.cars) {
    if (other !== c && collision(c, dest, dest.yaw, other)) return true
  }
  const space=life.inspectionDoor
  if(space&&!insideCar(space,c,.62)&&insideCar(space,dest,.62))return true
  if (!player.car && !player.passenger && !player.hidden && insideCar(player, dest, 0.39)) return true
  return streetBodies(life).some(n => n.hp > 0 && n.gesture !== 'down' &&
    (n.scooter?.ai?.proxy ? collision(c,dest,dest.yaw,n.scooter.ai.proxy) : insideCar(n,dest,.32)))
}

// These three private lines use both small and medium bodies. Keep the
// order separate from traffic RNG. Count only successful dispatches and
// share the allocation between opposite directions of the same number.
// Day 19 is 21 October, the reported fleet expansion on 22К.
export function shortBody(life,line){
  if(!line.shuttle)return line.bus&&(line.ref!=='24-П'||!!life.midibus)
  const ref=line.ref
  if(ref!=='1К'&&ref!=='21К'&&(ref!=='22К'||!(life.day>=19)))return true
  const count=life.shuttleRuns?.get(ref)??0
  return life.crowd?.rush>.53 ? count%3===2 : count%2===0
}

export function dispatchTransit(life, player) {
  if (!life.world.stops?.length || player.hidden || player.rail ||
      life.time < life.nextBus) return
  life.nextBus = life.time + 4
  const active=life.cars.filter(c=>c.transit&&!c.seized&&c.hp>0)
  const history=life.timetableHistory??=new Map()
  // Allow one extra approaching vehicle when services share a platform.
  // Never repurpose, remove or change the line of a bus already on screen.
  const request=life.requested
  const relief=life.relief
  if(relief&&relief.line===request?.line&&life.time<relief.after)return
  if(active.length>=(life.quality===0?2:3)+(request?1:0)||request&&incoming(life,request))return
  const choices = []
  if(request)choices.push({line:request.line,d:request.stop.at,score:0})
  else for (const line of life.serviceLines??publicLines) {
    if(active.some(c=>c.line===line))continue
    if(relief?.line===line&&life.time<relief.after)continue
    const near = project(line, player.x, player.z)
    if (near.distance > 123) continue
    let closest, best = 70
    for (const p of line.stops) {
      const d = gap(p, player)
      if (d < best) {
        closest = p
        best = d
      }
    }
    const d = closest ? closest.at : near.at
    // Keep entries with different numbers moving through a hub. At
    // equal distance a line that has not passed recently goes first.
    // Number 2А has two directions, so history is keyed by the loop.
    const draw=life.random()
    if(!runsAt(life,line,closest||nextStop(line,near.at)))continue
    const age=life.time-(history.get(line)??-Infinity)
    const recent=relief?.line===line?-112:Math.max(0,84-age*.65)
    const family=active.some(c=>c.bus===line.bus&&!!c.line?.shuttle===line.shuttle)?12:0
    choices.push({line,d,score:(closest?best*.68-47:near.distance)+recent+family+draw*37})
  }
  choices.sort((a,b) => a.score - b.score)
  for (const { line, d } of choices) {
    const shortBus=shortBody(life,line)
    const offsets=[87,67,109,52,life.view.road+18,life.view.road+38]
    if(request||choices.length>1){
      // A bend can keep the standard two entry points in plain view.
      // Try farther upstream along the real route, still behind cover
      // or outside draw distance and within the population radius.
      for(let d=133;d<=life.view.roadEdge+122;d+=14)offsets.push(d)
      // On a line approaching from a dead end the previous passage
      // along the *opposite* lane may be the first unobtrusive entry.
      if(request)for(let d=life.view.roadEdge+131;d<=820;d+=21)offsets.push(d)
    }
    for (const delta of offsets) {
      const at = modulo(line, d - delta), offset = offsetAt(life.world, line, at)
      const location = pose(line, at, offset)
      if (distance2(location, player) < 43 ** 2 || distance2(location, player) > life.view.roadEdge ** 2 || !canEnter(life.view,location)) continue
      const bus = {
        ...location, variant: 4, transit: true, speed: 8, brake: false, police: false,
        bus:line.bus,shortBus,
        parked: false, driven: false, hp: 100, color: line.shuttle?0xeeeef0:0x69b7ce, routeNumber: line.ref,
        next: nextStop(line, at), line, at, offset, targetOffset: offset, nextLook: 0,
        riders: [], hold: 0, doorsOpen: false, stuck: 0,
      }
      if (railSpawnBlocked(life,bus,true)||active.some(c=>distance2(bus,c)<26**2)||blocked(life, bus, bus, player)) continue
      // Local passengers have travelled from an earlier stop. Seed their
      // clothes and destinations from the line position without changing
      // the random stream used for the surrounding traffic.
      const seed=Math.floor(at)+line.stops.length
      const passengers=initialBusLoad(life.crowd,seed,life.quality)
      for(let i=0;i<passengers;i++){
        bus.riders.push({variant:(seed+i*7)%32,hp:100,stops:i+1})
      }
      if(!line.bus)services.set(bus,life.world)
      life.cars.push(bus)
      if(line.ref==='24-П')life.midibus=!life.midibus
      if(line.shuttle){
        const runs=life.shuttleRuns??=new Map()
        runs.set(line.ref,(runs.get(line.ref)??0)+1)
      }
      life.lastLine=line
      history.set(line,life.time)
      if(line===relief?.line)life.relief=null
      life.nextBus = life.time + (choices.length>1?(life.quality===0?12:9):18)
      return
    }
  }
}

// Do not enter the swing of another bus on a shared bend. Reserve the
// space until it passes. If already in the way, keep clearing the bend.
// Stable insertion order breaks ties between buses joining the same road.
// A leading vehicle can rotate almost 90° in front of its follower.
// The lead must not switch just because their projected centres have
// changed order during the turn. Retain it briefly while it still moves.
function firstConflict(c,other){
  const limit=cos(c.yaw-other.yaw)<-.34?max(10.5,9.4+(c.speed||0)**2/8):10.5
  for(const d of [.26,.82,1.58,2.7,4.2,6.1,8.3,10.5,12.5,14.5,16.5,18.5,20.5,22.5,24.5]){
    if(d>limit)break
    const q=pose(c.line,c.at+d,c.offset+clamp(c.targetOffset-c.offset,-d*.146,d*.146))
    if(collision(c,q,q.yaw,other,.09))return d
  }
  return Infinity
}
const bends=new WeakMap()
function turnGap(c,other,life,player){
  // Keep the first vehicle's exit arc clear as it closes its doors and
  // accelerates. A later arrival can otherwise stop across its path.
  if(!other.line||!other.hp)return Infinity
  const crossing=abs(angle(c.yaw-other.yaw))>.31
  if(crossing&&distance2(c,other)<25**2){
    // Before priority by arrival time, account for the bus which has
    // already started its turn. Its rear axle sweeps into the next lane.
    const short=firstConflict(c,other),back=firstConflict(other,c)
    if(short<Infinity&&back===Infinity){
      // A bus already waiting for this crossing must also reserve its
      // future tail sweep. Holding against its present hull alone lets
      // the follower creep into the turning arc as the light changes.
      const offer=bends.get(c)
      if(offer?.lead!==other||life.time>=offer.until)return max(0,short-4.1-c.speed*.19)
    }
    if(back<Infinity&&short===Infinity)return Infinity
    // A cross service waiting at its own red light must not reserve
    // the whole next turn before it is allowed to move. Keep testing
    // its actual stopped body and release it once our rear has passed.
    if(other.redHold&&other.speed<.18&&!c.redHold&&short===Infinity&&
        abs(cos(c.yaw-other.yaw))<.45){
      bends.set(other,{lead:c,x:c.x,z:c.z,until:life.time+4})
      return Infinity
    }
  }
  if(other.stuck>4||other.doorsOpen&&other.hold-life.time>5.2)return Infinity
  const dx=other.x-c.x,dz=other.z-c.z
  const ours=dx*sin(c.yaw)-dz*cos(c.yaw),theirs=dz*cos(other.yaw)-dx*sin(other.yaw)
  // Keep the rear of a departing bus moving before admitting a second
  // service. The usual driver priority still breaks symmetric ties.
  const clearing=ours< -1.78&&theirs>5.47
  const entering=theirs< -1.78&&ours>5.47
  const first=bends.get(other),oursAhead=bends.get(c)
  // A distant bus in a stationary queue has no right to reserve a
  // junction indefinitely. After the signal changes, let a closer
  // cross service clear it before the back of the queue catches up.
  if(abs(cos(c.yaw-other.yaw))<.39&&theirs>22&&abs(ours)<13&&other.speed<2.8&&
      !c.redHold&&(!(oursAhead?.lead===other&&life.time<oursAhead.until)||other.speed<.56)){
    bends.set(other,{lead:c,x:c.x,z:c.z,until:life.time+4})
    return Infinity
  }
  if(first?.lead===c&&life.time<first.until)return Infinity
  const yielding=oursAhead?.lead===other&&life.time<oursAhead.until
  if(!yielding&&(clearing||!entering&&(player.passenger===c||
      player.passenger!==other&&life.cars.indexOf(c)<life.cars.indexOf(other))))return Infinity
  const path=[]
  // The outer corner sweeps fastest as the front axle starts to turn.
  // The next metre cannot be skipped before releasing the oncoming bus.
  for(const d of [0,.16,.34,.63,1,1.55,2.4,4,5.7,7.6,9.7,12.1,14.4,16.9,19.5,22]){
    const p=pose(other.line,other.at+d,other.offset+clamp(other.targetOffset-other.offset,-d*.146,d*.146))
    if(collision(other,p,p.yaw,c))return yielding?0:Infinity
    Object.assign(p,{variant:4,bus:other.bus,shortBus:other.shortBus,routeNumber:other.routeNumber})
    path.push(p)
  }
  // A trolley at line speed travels almost two metres between checks.
  // Reserve the bend while the service brake still has room to stop.
  const sight=max(14,3.8+c.speed*.19+c.speed*c.speed/4.6)
  for(const d of [1,2.4,4.1,6.2,8.5,11,14,17,20,23,26,29,32,35]){
    if(d>sight)break
    const q=pose(c.line,c.at+d,c.offset+clamp(c.targetOffset-c.offset,-d*.146,d*.146))
    if(path.some(p=>collision(c,q,q.yaw,p,crossing?.15:0))){
      if(entering||crossing&&!yielding||yielding&&distance2(oursAhead,other)>.65**2){
        bends.set(c,{lead:other,x:other.x,z:other.z,until:life.time+5.9})
      }
      const reserve=yielding||crossing?5.5:2.7
      return max(0,d-reserve-c.speed*.19)
    }
  }
  return Infinity
}

function brakeDistance(c, life, player) {
  const ux = sin(c.yaw), uz = -cos(c.yaw)
  const next = c.offDuty?Infinity:modulo(c.line, c.next.at - c.at)
  let free = min(next,dangerGap(life,c,ux,uz))
  const front=transitLength(c)*.5
  const space=life.inspectionDoor
  if(space){
    const x=space.x-c.x,z=space.z-c.z,along=x*ux+z*uz
    if(along>front+.65&&abs(z*ux-x*uz)<transitWidth(c)*.5+.72)free=min(free,along-front-1.6)
  }
  let signal=life.railWarning?railStop(life,c,ux,uz):Infinity
  for (const q of life.world.near(c.x, c.z, 42, 'lights')) {
    const x = q.x - c.x, z = q.z - c.z
    const d = stopReference(q,ux,uz,x * ux + z * uz)
    if (d < front + 1.7 || d > 42 || abs(z * ux - x * uz) > 6.2) continue
    const room = d - (front + 3.5)
    const phase=signalAt(life.time,q,c.yaw)
    if(phase==='red'||phase==='amber'&&room>c.speed*c.speed/7.5)
      signal=min(signal,room)
  }
  free = min(free,signal)
  let openAhead=free
  const intoLeft=c.offset>2.16&&angle(pose(c.line,c.at+16,0).yaw-c.yaw)<-.96
  c.redHold=signal<.16&&next>.2
  c.bendHold=false
  for (const other of life.cars) {
    if (other === c || distance2(c, other) > 38 ** 2||abs((c.ground||0)-(other.ground||0))>3.74) continue
    const x = other.x - c.x, z = other.z - c.z
    const d = x * ux + z * uz
    const lateral=z*ux-x*uz,side=abs(lateral)
    const alignment=cos(other.yaw-c.yaw)
    if(other.transit&&distance2(c,other)<37**2&&!(alignment>.9&&d< -5)){
      // Two wide buses cannot pass at the default centre offset of a
      // six-metre road. Keep both right before the mirrors meet.
      if(c.targetOffset>1.16&&next>5){
        if(alignment<-.45)c.targetOffset=max(c.targetOffset,1.58)
        // The small body leaves another half metre of room by the kerb.
        // On opposite loops the two drivers keep right *before* they
        // meet in the middle of the turn, where the axes nearly cross.
        if(c.line.shuttle&&alignment<.31&&c.targetOffset<2.24&&other.line&&
          c.line!==other.line&&other.line.ref===c.line.ref)
          c.targetOffset=min(2.24,c.targetOffset+.49)
      }
      const space=turnGap(c,other,life,player)
      if(space<.15)c.bendHold=true
      openAhead=min(openAhead,space)
      free=min(free,space)
    }
    // A car reversing to make room for an oncoming bus may still be
    // outside the straight-ahead lane. Leave room for the entire shunt.
    if(d>0&&d<front+13&&side<4.2&&alignment>.73&&other.manoeuvre?.dir<0){
      const backup=other.manoeuvre
      const clearance=d-front-vehicleLength(other)*.5-max(0,backup.length-backup.distance)-1.12
      openAhead=min(openAhead,clearance)
      free=min(free,clearance)
    }
    if(intoLeft&&d>front+1&&d<front+18&&alignment>.72&&side<2.22&&
        !other.parked&&!other.transit&&other.speed<4.2){
      // A van ahead of us waiting to turn left needs room to cross
      // the oncoming lane, especially at an unsignalled junction.
      const turnRoom=d-front-vehicleLength(other)*.5-3.68
      free=min(free,turnRoom)
      openAhead=min(openAhead,turnRoom)
    }
    if(other.parked&&d> -front-4&&d<front+21&&side<5.7){
      // A vehicle parked on the right can look like it is on the left
      // before a bend. Use the road's future tangent at the obstacle.
      const axis=pose(c.line,c.at+d,0)
      const off=(other.x-axis.x)*cos(axis.yaw)+(other.z-axis.z)*sin(axis.yaw)
      const turn=other.yaw-axis.yaw
      const extent=.5*(vehicleWidth(other)*abs(cos(turn))+vehicleLength(other)*abs(sin(turn)))
      const buffer=extent+transitWidth(c)*.5+.24
      if(off>1.28)c.targetOffset=max(-.15,min(c.targetOffset,off-buffer))
      else if(off< -1.28)c.targetOffset=min(5.1,max(c.targetOffset,off+buffer))
    }
    if(alignment<-.91 && d>0 && d<21 && lateral> -2.97 && lateral<=-.9 && next>1.3){
      // A stopped or oncoming driver is edging over the centre line.
      // Ease into the available shoulder, keeping the doors on the right.
      c.targetOffset=min(5.1,c.targetOffset+clamp(2.94+lateral,.05,.83))
    }
    // A neighbouring car alongside the windows is not a leader. During
    // a tight pass use the exact swept body test in blocked() instead.
    if(d>0&&side<2.25&&!(c.stuck>.52&&side>2.05&&d<9&&abs(alignment)>.82))
      free=min(free,d-front-(other.transit?transitLength(other)*.5+.85:3)+(other.speed||0)*max(0,alignment)*.61)
  }
  // The neighbouring nose may be close to a corner but already outside
  // the turning path. Creep only when the swept hull is clear and the
  // traffic light permits it. The exact collision test below stays active.
  if(c.stuck>1.3&&free<=.14&&openAhead>1.58&&c.sweep){
    const enough=c.sweep.slice(0,3).every(p=>!life.cars.some(q=>q!==c&&collision(c,p,p.yaw,q)))
    if(enough)free=min(openAhead,.39)
  }
  function avoid(q) {
    if(q.ground>(c.ground||0)+2.65||q.swimming||q.ground<(c.ground||0)-1.94)return
    if(q.crossing)free=min(free,zebraGap(c,q,ux,uz))
    const x = q.x - c.x, z = q.z - c.z
    const d = x * ux + z * uz
    if (d > front-.8 && abs(z * ux - x * uz) < 1.85) free = min(free, d - front - 1)
  }
  for (const n of streetBodies(life)) if (n.hp > 0 && n.gesture !== 'down') avoid(n)
  if (!player.car && !player.hidden && !player.passenger) avoid(player)
  return free
}

export function stepTransit(life, c, player, dt) {
  if(c.seized)return
  if (!c.hp) {
    c.turn=0
    c.doorsOpen = true
    c.speed = 0
    return
  }
  if (life.time < c.hold) {
    c.doorsOpen = life.time < c.hold - 0.66
    c.turn=c.doorsOpen||!c.lastPlatform?0:-1
    // Allow time for the passenger in the aisle to wait inside the
    // vestibule. Never extend the service or lock the door to the player.
    if(c.doorsOpen&&c.exchangeAt-life.time<.485&&c.hold-life.time>6.285&&crossingAtDoor(life,c))
      c.exchangeAt=life.time+.627
    if (c.doorsOpen && life.time >= c.exchangeAt) {
      c.exchangeAt = Infinity
      platformExchange(life, c, player)
    }
    return
  }
  c.doorsOpen = false
  if (life.time >= c.nextLook) {
    // Honour the last requested trip and a paid fare through the end
    // of a shift. Once it is empty, the driver continues off duty and
    // leaves through ordinary streaming, never a visible despawn.
    if(!c.offDuty&&player.passenger!==c&&life.requested?.line!==c.line&&
      !runsAt(life,c.line,c.next)&&!runsAt(life,c.line,c.lastPlatform||nextStop(c.line,c.at))){
      c.offDuty=true
      c.turn=0
    }
    c.nextLook = life.time + 0.16
    c.targetOffset = offsetAt(life.world, c.line, c.at + 3.5)
    const free = brakeDistance(c, life, player)
    const bend=angle(pose(c.line,c.at+11,0).yaw-c.yaw)
    const diff=abs(bend)
    // Keep room for the rear overhang before a tight right turn. At
    // large offsets the inside axle can trace a cusp around a sharp
    // OSM vertex. Ease a little left before starting to turn.
    if(bend>.9&&c.targetOffset>3.16)c.targetOffset=2.58
    // Move towards the inside lane before a sharp left from a wide
    // avenue. A large offset carried through the apex cuts across the
    // pavement of a narrower exit and pins other traffic at the kerb.
    if(c.targetOffset>3.44&&angle(pose(c.line,c.at+21,0).yaw-c.yaw)<-.95){
      const exit=offsetAt(life.world,c.line,c.at+21)
      if(exit>1.16&&exit<2.6)c.targetOffset=exit
    }
    // Signal towards the platform, cancel during the exchange and
    // indicate the departure until the rear axle clears the stop.
    const arrival=modulo(c.line,c.next.at-c.at)
    const departure=c.lastPlatform&&modulo(c.line,c.at-c.lastPlatform.at)<11
    if(arrival<max(18,c.speed*2.35))c.turn=1
    else if(departure)c.turn=-1
    else if(diff>.37){c.turn=Math.sign(bend);c.indicateUntil=life.time+.83}
    else if(!(life.time<c.indicateUntil))c.turn=0
    c.unsafe=dangerGap(life,c,sin(c.yaw),-cos(c.yaw))<2
    c.target = min((11.3 - life.rain * 1.7) / (1 + diff * 1.61), sqrt(max(0, free) * 4.6))
  }
  const remain = modulo(c.line, c.next.at - c.at)
  if(c.forcedStop>life.time){
    c.target=0
    if(c.speed<.085){
      c.speed=0;c.brake=true;c.turn=1;c.doorsOpen=true
      return
    }
  }
  c.brake = c.target < c.speed - 0.23
  c.speed += clamp(c.target - c.speed, -dt * 4.8, dt * 2.1)
  const delta = min(remain, c.speed * dt)
  const steer=c.stuck>.73?.235:.146
  let offset = c.offset + clamp(c.targetOffset - c.offset, -delta * steer, delta * steer)
  let loc = pose(c.line, c.at + delta, offset)
  loc.variant = 4
  const atKerb=remain<7.2&&gap(c,player)<8.5
  const queue=c.stuck>2.8&&remain<10.5&&nextToDoor(c,c.next,player)&&clear(life.world,c,player)
  if (!c.offDuty && !c.unsafe && (atKerb||queue) && c.speed < 0.1 && !player.passenger && !player.car && !player.hidden) {
    // When another vehicle is occupying the end of a platform, let
    // someone already waiting by that sign walk to the front entrance.
    arrive(life, c, player)
    return
  }
  let occupied=delta<=0||blocked(life,c,loc,player)
  if (occupied&&delta>0&&c.speed<3.12) {
    // When the kerb tapers, a car can overlap the proposed lateral
    // adjustment but still leave room to continue in a straight line.
    // Probe the two shallowest possible deviations before giving up.
    for(const slope of c.stuck>1.2?[0,.163,-.163,.28,-.28,.365,-.365,.475,-.475]:[0,.163,-.163]){
      const aim=c.offset+delta*slope
      if(abs(aim-c.targetOffset)>1.18&&abs(aim-c.targetOffset)>abs(c.offset-c.targetOffset)){
        // Before converging from the outside lane, ease away from a
        // vehicle parallel to the rear axle. Never climb the kerb.
        if(c.stuck<.54||abs(aim-c.targetOffset)>1.65||abs(slope)>.18)continue
        const lane=life.world.nearest(c.x,c.z,11)
        if(!lane||lane.d+transitWidth(c)*.5+.35>lane.s.r.width*.5)continue
      }
      const next=pose(c.line,c.at+delta,aim)
      next.variant=4
      if(blocked(life,c,next,player))continue
      offset=aim
      loc=next
      occupied=false
      break
    }
  }
  if (occupied) {
    if (!c.sweep && c.stuck > .58) {
      // Neighbours can now estimate which front or rear corner is
      // blocked, including the tail swinging out in a turn.
      c.sweep = [.14,.58,1.3,2.4,3.8,5.6,7.8,10].map(t => {
        const offset=c.offset+clamp(c.targetOffset-c.offset,-t*.146,t*.146)
        return pose(c.line,c.at+t,offset)
      })
    }
    c.speed = 0
    c.brake = true
    // A few millimetres of movement along a turning arc are not a
    // resolved queue. Keep the driver's request for room alive until
    // the bus has actually cleared the point where it stopped.
    if(!c.unsafe&&!c.redHold&&!c.bendHold){
      c.stuck+=dt
      c.pinch??={x:c.x,z:c.z,since:life.time}
    }else c.pinch=null
    if(c.pinch&&(c.stuck>3.7||life.time-c.pinch.since>4.1)&&!(c.relayAt>life.time)){
      c.relayAt=life.time+.87
      const path=[.004,.028,.131,.32,.61,1.12,1.81,2.7,3.8,5.1,6.6,8.2,10,12,14,16,18].map(t=>{
        const offset=c.offset+clamp(c.targetOffset-c.offset,-t*.146,t*.146)
        return pose(c.line,c.at+t,offset)
      })
      relayYield(life,c,player,path)
    }
    if (c.stuck > 31 && player.passenger === c) {
      c.doorsOpen = true
      c.lastPlatform = null
      c.hold = life.time + 6
      c.stuck = 0
      life.hooks.notify?.('Вынужденная остановка · Можно выйти')
    }
    return
  }
  c.stuck = 0
  c.sweep = null
  if(c.pinch&&distance2(c.pinch,loc)>1.65**2)c.pinch=null
  c.offset = offset
  c.at = modulo(c.line, c.at + delta)
  Object.assign(c, loc)
  if (remain - delta < 0.15) {
    if(c.offDuty)c.next=nextStop(c.line,c.next.at)
    else arrive(life,c,player)
  }
}

function arrive(life, c, player) {
  c.pinch=null
  c.speed = 0
  c.brake = true
  c.turn=0
  c.indicateUntil=0
  c.stopName = c.next.name
  c.lastPlatform = c.next
  c.hold = life.time + 7.6
  c.exchangeAt = life.time + .76
  c.doorsOpen = true
  c.next = nextStop(c.line, c.next.at)
  if (player.passenger === c) life.hooks.notify?.('Остановка · ' + c.stopName)
}

function nextToDoor(bus,stop,player) {
  if(!stop||gap(stop,player)>8.65||gap(stop,bus)>15.8)return false
  const dx=player.x-bus.x,dz=player.z-bus.z
  const d=dx*sin(bus.yaw)-dz*cos(bus.yaw)
  const side=dx*cos(bus.yaw)+dz*sin(bus.yaw)
  return side>.72&&transitDoors(bus).some(pos=>(d-pos)**2+(side-1.28)**2<8.24**2)
}

export function nearTransit(life, player) {
  if (!player || player.car || player.hidden || player.passenger || life.wanted) return null
  // A transfer can involve a walk to a different kerb. Until the rider
  // is close enough to call that line, ignore the bus just alighted from.
  const trip=life.journey
  const required=life.requested??trip?.plan.legs[trip.index+1]?.from
  if(trip&&!required)return null
  return life.cars.find(c => c.transit && !c.seized && !c.offDuty && c.hp > 0 && c.doorsOpen &&
    (!required||serving(c,required)) && (gap(player, c) < 9.6 || nextToDoor(c,c.lastPlatform,player) ||
    (c.lastPlatform && gap(player, c.lastPlatform) < 5.2 && gap(c.lastPlatform, c) < 17)) &&
    clear(life.world, c, player)) || null
}

export function disembark(life, car) {
  if (!car?.transit || !(car.doorsOpen || car.hp <= 0)) return null
  const stop=car.lastPlatform,world=life.world,lines=life.serviceLines??publicLines
  // Legacy timetable positions can be on the wrong side of a post.
  // Match the physical sign for this specific visit, including return trips.
  const platform=stop&&world.near?.(stop.x,stop.z,6.51,'stops').find(q=>
    linesAt(lines,q).some(r=>r.stop===stop))
  const c=cos(car.yaw),s=sin(car.yaw),people=streetBodies(life)
  const point=(u,d)=>({x:car.x+d*c+u*s,z:car.z+d*s-u*c})
  const free=p=>!world.blocked(p.x,p.z,.46)&&!life.hooks?.fixture?.(p.x,p.z,.39)&&
    !life.cars.some(q=>insideCar(p,q,.52))&&!people.some(q=>distance2(p,q)<.85**2)
  const doors=[...new Set(transitDoors(car))]
  if(platform){
    const sill=transitWidth(car)*.5+.61
    let nearest,best=Infinity
    // Use the centre of a real doorway first. By a bin or a pole
    // step diagonally from within the same opening, never through it.
    for(const offsets of [[0],[.64,-.64]])for(const d of [2.4,3.4,1.94,3.84]){
      let pick,score=Infinity
      for(const u of doors)for(const shift of offsets){
        const step=v=>point(u+shift*min(1,.5+v-sill),v)
        const p=step(d)
        if(!free(p))continue
        // A free point beyond a wall, another car or the queue is not an exit.
        let open=true
        for(let v=sill;v<d;v+=.19)if(!free(step(v))){open=false;break}
        if(!open)continue
        const a=distance2(platform,p)
        if(a<best){best=a;nearest=p}
        if(a<score&&nearPlatform({world},p,lines)===platform){score=a;pick=p}
      }
      if(pick)return pick
    }
    if(nearest||!(car.hp<=0))return nearest??null
  }
  // Emergency exits, including breakdowns away from a stop.
  for(const d of [2.4,3.4,1.94,-2.36])for(const u of [...doors,0,2,-2]){
    const p=point(u,d)
    if(free(p))return p
  }
  return null
}

// The ticket has already been paid. On reload restore the actual service
// at its distance along the ring. Never persist references to world nodes,
// walkers, occupancy animations, or the renderer.
export function saveTransit(player,lines=publicLines){
  const c=player?.passenger,line=c?.line
  if(!c?.transit||!line||c.hp<=0)return
  let route=lines.indexOf(line)
  if(route<0&&line.retired&&lines===publicLines)
    for(const [id,old] of formerRoutes)if(old===line)route=id
  if(route<0)return
  return {network:41,route,ref:line.ref,length:Math.round(line.length),at:c.at,offset:c.offset,
    heard:c.announced===c.next,next:line.stops.indexOf(c.next),last:line.stops.indexOf(c.lastPlatform),open:!!c.doorsOpen,
    exchanged:c.exchangeAt===Infinity,speed:c.speed,shortBus:!!c.shortBus,hp:c.hp,
    riders:(c.riders||[]).filter(n=>n.hp>0).map(n=>[n.variant,n.stops,n.hp])}
}

export function resumeTransit(life,player,data){
  if(!data||player.car||player.scooter||player.passenger||player.boat||player.swimming||
      !Number.isInteger(data.route)||![data.at,data.offset,data.speed,data.hp].every(Number.isFinite))return false
  const routes=life.serviceLines??publicLines
  const old=routes===publicLines&&formerRoutes.get(data.route)
  const line=old&&data.length===Math.round(old.length)?old:routes[data.route]
  const number=data.ref==='8'?'М8':data.ref
  if(!line||number!==line.ref||Math.round(line.length)!==data.length||
      data.at<0||data.at>=line.length||Math.abs(data.offset)>12||data.hp<=0)return false
  const at=data.at,offset=data.offset
  const previous=!data.network&&line.originalStops
  const list=previous||line.stops
  let next=list[data.next]
  const last=list[data.last]
  if(!Number.isInteger(data.next)||!Number.isInteger(data.last)||data.last< -1||
      data.last>=list.length||!next||data.open&&(!last||list[(data.last+1)%list.length]!==next))return false
  if(previous)next=data.open?line.stops[(line.stops.indexOf(last)+1)%line.stops.length]:nextStop(line,at)
  const spot=pose(line,at,offset)
  if(gap(player,spot)>12)return false
  const riders=[]
  if(Array.isArray(data.riders))for(const r of data.riders.slice(0,20)){
    if(Array.isArray(r)&&r.length===3&&r.every(Number.isFinite)&&r[2]>0)
      riders.push({variant:clamp(Math.trunc(r[0]),0,31),stops:clamp(Math.trunc(r[1]),0,line.stops.length),hp:min(100,r[2])})
  }
  const car={...spot,variant:4,transit:true,parked:false,driven:false,police:false,
    color:line.shuttle?0xeeeef0:0x69b7ce,routeNumber:line.ref,bus:line.bus,shortBus:line.bus&&(line.shuttle?data.shortBus!==false:!!data.shortBus),hp:min(data.hp,100),
    line,at,offset,targetOffset:offset,next,announced:data.heard?next:null,nextLook:0,speed:data.open?0:clamp(data.speed,0,14.4),
    riders,stuck:0,brake:!!data.open,doorsOpen:!!data.open,hold:data.open?life.time+7.6:0,
    lastPlatform:last||null,stopName:last?.name,exchangeAt:data.open&&data.exchanged===true?Infinity:life.time+.76}
  if(blocked(life,car,car,{hidden:true}))return false
  if(!line.bus)services.set(car,life.world)
  life.cars.push(car)
  life.lastLine=line
  life.nextBus=life.time+18
  Object.assign(player,spot,{speed:car.speed,passenger:car})
  return true
}
