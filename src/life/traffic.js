import {dividingLine} from '../geo/street-marks.js'
import {clearance64} from './road-turns64.js'
import {roadWetness} from '../weather.js'
import clearance from '../geo/access41-lanes.json' with {type:'json'}
import {yieldToMerge,finishMerge,assistDriveway,honourOffer} from './courtesy.js'
import {lanesFor} from './lanes.js'
import {passing,passHeading} from './passing.js'
import {returnToLane,junctionRoom,boxAt,approachBox,givingWay,gated,closedArm,edgeBias,roadsideGap} from './junction.js'
import {canFit,collision,redDistance,sweptBrake,fixedPost} from './road-space.js'
import {zebraGap} from './crossings.js'
import { trainImpact } from './trains.js'
import {railStop} from './railway-alert.js'
import {drivingReaction} from './panic-traffic.js'
import {
  streetBodies, atVehicleLevel, sin, cos, abs, atan2, sqrt, min, max, clamp, distance2, gap, yawTo, angle, point,
  vehicleLength, vehicleWidth, insideCar, reserved,
} from './math.js'
import { signalAt, stopReference } from './signals.js'

export {canFit,collision,redDistance}

const palette = [
  0xcfccbf, 0x9ca6a8, 0x354757, 0x784443, 0x384437, 0x585559, 0xf3ede4,
  0x24282c, 0xcc9b52, 0x375b88, 0xb34539, 0x435049, 0x8f9b9d, 0x344263,
]
const limits = { trunk: 18, primary: 15, secondary: 14, tertiary: 12, service: 5, living_street: 5 }
export const driveable = s => s.r.drive && s.r.type !== 'track' && !s.r.retreat && !s.training
const speedLimit = s => {
  const highway=s.len>300&&['trunk','primary','secondary'].includes(s.r.type)
  return clamp(s.r.speed/3.6||(highway?22.5:limits[s.r.type]||9),3.6,highway?26:21)
}
// On fitted pinch points leave room for the body, even if the two streams
// have to share the centre. Use the same offset for spawn, bends and exits.
export const trafficOffset = s => {
  const r=s.r
  if(r.oneway)return 0
  const offset=min(2.1,r.width/4)
  return r.fitted?max(0,min(offset,r.width*.5-1.29)):offset
}

// The offset lane of a narrow service road can clip a building even
// when the centre line is open. Check once in each travel direction
// and use the centre on that driveway, including its turning spline.
const driveways=new WeakMap()
// Signed segment IDs distinguish the bank or wall on only one side of the
// road. The offset is measured in metres to the driver's right. Use the same
// position for an arriving NPC and both ends of a turn spline.
function fittedLane(life,s,dir){
  if(life.world?.sourceSha256===clearance.source)return clearance64.offsets[s.id*dir]??clearance.offsets[s.id*dir]
}
// A surveyed 1+2 highway has a displaced divider. Both rightmost lane
// centres are one third of the width from the road axis. City streets
// with short turn pockets and side entrances need a separate survey.
function trunkMedian(life,r){
  if(r.type==='trunk'&&r.lanes===3&&!r.oneway&&!r.fitted&&!r.river&&
     r.width>=8.4&&r.width<=12.72&&life.world?.sourceSha256)
    return dividingLine(life.world,r)
  return 0
}

const markedOffset=(life,s)=>trunkMedian(life,s.r)?s.r.width/3:trafficOffset(s)

function laneAt(life,s,dir){
  const fitted=fittedLane(life,s,dir)
  if(fitted!=null)return dir*fitted
  const offset=dir*markedOffset(life,s)
  if(s.r.type!=='service'||s.r.oneway)return offset
  let stored=driveways.get(s)
  if(stored?.[dir]!=null)return stored[dir]
  if(!stored)driveways.set(s,stored={})
  let chosen=offset
  const samples=max(1,min(116,Math.ceil(s.len/2.82)))
  for(let i=-1;i<=samples+1;i++){
    const t=i*s.len/samples
    const p=point(s,t,offset)
    if(!life.world.blocked(p.x,p.z,1.08,0,true))continue
    const mid=point(s,t,0)
    if(!life.world.blocked(mid.x,mid.z,1.08,0,true)){
      chosen=0
      break
    }
  }
  stored[dir]=chosen
  return chosen
}

function branch(life, segment, dir, freight=0) {
  const end = dir > 0 ? segment.b : segment.a
  let best, weight = 0
  for (const next of end.links) {
    if (next === segment || !driveable(next) || (freight&&!(next.freight>=freight))) continue
    const sign = next.a === end ? 1 : -1
    if (sign < 0 && next.r.oneway || gated(life,next)) continue
    const dot = (segment.dx * next.dx + segment.dz * next.dz) * dir * sign
    if (dot < (freight?-.48:-.82)) continue
    // Reservoir sampling avoids a candidate list. Continue on an avenue
    // more often than turning into a residential access or a side street.
    let rate = 1 + max(0, dot * 2.2)
    if(freight&&next.freight===3)rate*=1.24
    if (segment.r === next.r || (segment.r.name && segment.r.name === next.r.name)) rate *= 1.65
    if (next.r.type === 'service' && segment.r.type !== 'service') rate *= 0.06
    if (life.random() * (weight += rate) < rate) best = { s: next, dir: sign, dot }
  }
  return best
}

// Intersect the actual offset lanes before constructing an inside
// turn. On acute side streets the road node lies several metres beyond
// that intersection, producing a hook that a car cannot physically take.
function innerTurn(route,next,sign,d,start,b,c,dot,limit,turn,lanes,lateral,outgoing,corner){
  const inside=turn===1||(lanes&&turn===-1&&route.s.r.oneway)
  if(!(corner&&turn)||lanes){
    if(!inside||dot>(lanes ? .61 : -.08)||dot<-.81)return false
  }
  const {s,dir,points}=route
  const u=s.dx*dir,v=s.dz*dir,w=next.dx*sign,k=next.dz*sign
  const x=c.x-b.x,z=c.z-b.z,det=u*k-v*w
  const from=(x*k-z*w)/det,to=(x*v-z*u)/det
  const theta=Math.acos(dot),tangent=Math.tan(theta*.5)
  // A short OSM link immediately after the turn often ends on a
  // driveway. Use the extra room when it still leaves at least one
  // car length before the next node. Otherwise keep the half-link cap.
  const reach=lanes?max(next.len*.452,min(next.len*.73,next.len-4.52)):next.len*(corner?.97:.452)
  const available=min(s.len*.452+from,reach-to)
  const radius=min(corner||(route.freight?6.24:3.74),available/tangent)
  if(radius<(route.freight?3.9:corner?2.05:2.73))return false
  const enter=from-radius*tangent,leave=to+radius*tangent
  // A rounded corner on the outermost lane sweeps farther than
  // the offset centrelines. Leave room for the front overhang.
  const inset=(road,offset)=>turn*clamp(offset*turn-road.r.width*.5+2.56,0,.89)
  // b and c already include any lane narrowed for a wall or a river bank.
  // Resetting to width/4 here used to steer straight back at the obstacle.
  const a=point(s,d+dir*enter,lateral-(lanes?dir*inset(s,lateral*dir):0))
  const e=point(next,start+sign*leave,outgoing-(lanes?sign*inset(next,outgoing*sign):0))
  const g=radius*(4/3)*Math.tan(theta*.25)
  const bx=a.x+g*u,bz=a.z+g*v,cx=e.x-g*w,cz=e.z-g*k
  for(let i=0;i<=7;i++){
    const t=i/7,f=1-t,l=f*f*f,m=3*f*f*t,n=3*f*t*t,o=t*t*t
    points.push({x:l*a.x+m*bx+n*cx+o*e.x,z:l*a.z+m*bz+n*cz+o*e.z,
      limit:min(limit,radius*.98),turn,tight:true,
      yaw:atan2(f*f*(bx-a.x)+2*f*t*(cx-bx)+t*t*(e.x-cx),
        f*f*(a.z-bz)+2*f*t*(bz-cz)+t*t*(cz-e.z))})
  }
  return true
}

// Lay a cubic through the intersection. Each arm uses < half the incoming
// or outgoing link, so two very short adjacent links cannot reverse order.
function planTurn(life, route, car, straight) {
  const { s, dir, points } = route
  const exit = straight || branch(life, s, dir,route.freight)
  const d = dir === 1 ? s.len : 0
  let lateral = laneAt(life,s,dir)
  if (!exit) {
    points.push({ ...point(s, d, route.lane!=null?dir*route.lane:lateral), limit: 0 })
    route.box=null
    route.end = true
    return
  }
  const next = exit.s, sign = exit.dir
  const bend = clamp(1 - exit.dot, 0, 1)
  const start = sign > 0 ? 0 : next.len
  let outgoing=laneAt(life,next,sign)
  const corner=life.world?.sourceSha256===clearance.source&&(clearance64.turns[s.id]?.[next.id]??clearance.turns?.[s.id]?.[next.id])
  const limit = min(speedLimit(next), speedLimit(s), corner?2.19:(route.freight?16.1:21) / (1 + bend * 4))
  const turn = bend > 0.18 ? Math.sign(dir * sign * (s.dx * next.dz - s.dz * next.dx)) : 0
  const before=route.lane
  const lanes=lanesFor(life,car,route,exit,turn,lateral,outgoing)
  // Missed the gap before the stop line. Continue on the avenue rather
  // than cutting across the adjacent lane at an occupied intersection.
  if(lanes?.missed&&!straight){
    const node=dir>0?s.b:s.a
    let correct=null
    for(const link of node.links){
      if(link===s||link===next||!driveable(link)||link.r.type==='service')continue
      const forward=link.a===node?1:-1
      if(forward<0&&link.r.oneway||route.freight&&!(link.freight>=route.freight))continue
      const dot=(s.dx*link.dx+s.dz*link.dz)*dir*forward
      if(dot<-.76||gated(life,link))continue
      const side=(s.dx*link.dz-s.dz*link.dx)*dir*forward
      if(dot>.946||Math.sign(side)===-turn){
        correct={s:link,dir:forward,dot}
        if(dot>.946)break
      }
    }
    if(correct){
      route.lane=before
      return planTurn(life,route,car,correct)
    }
  }
  if(lanes){lateral=lanes.entry;outgoing=lanes.leave}
  const b=point(s,d,lateral),c=point(next,start,outgoing)
  route.box=boxAt(s,dir,next,sign,c,turn)
  if(innerTurn(route,next,sign,d,start,b,c,exit.dot,limit,turn,lanes,lateral,outgoing,corner)){
    route.s=next
    route.dir=sign
    return
  }
  // The graph also splits a through lane at crossings, signs and map
  // boundaries. Keep the existing paths for turns and surveyed pinch points.
  const narrowFork = s.r.width < 5.6 || next.r.width < 5.6
  const smooth = (!narrowFork || (s.r.oneway || s.r.lanes !== 3 || trunkMedian(life,s.r)) &&
    (next.r.oneway || next.r.lanes !== 3 || trunkMedian(life,next.r))) &&
    bend < .045 && !corner && !route.freight && !car.bike && !car.transit &&
    s.r.type !== 'service' && next.r.type !== 'service' && !s.r.fitted && !next.r.fitted &&
    !s.r.river && !next.r.river && (s.r.width >= 5.6 || s.r.oneway && s.r.width >= 3.55) &&
    (next.r.width >= 5.6 || next.r.oneway && next.r.width >= 3.55)
  const shift = smooth ? abs(dir * lateral - sign * outgoing) : 0
  if (bend < 0.014 && gap(b, c) < 0.9) {
    points.push({ ...c, limit, turn, smooth })
  } else {
    // Stretch a lane transition along the wider carriageway, while
    // retaining the half-link bound on both sides. The tangent lengths
    // keep the same forward speed across the cubic, even on a taper.
    const blend = shift > .63
    const radius = blend ? 5 + shift * 4.4 : corner || (route.freight ? 5.5 + 4.4*bend : 3.5 + 3.2*bend)
    const fork = blend && narrowFork && !!s.r.oneway !== !!next.r.oneway
    const pair = blend && lanes?.pair
    const split = fork && shift < 3 && bend < .012
    let lead = blend && next.r.width - s.r.width > 1.6 ? 2.16 : radius
    let tail = blend && s.r.width - next.r.width > 1.6 ? 2.16 : radius
    // Give the parallel pair a common tangent before the opposing
    // carriageway arrives. At shallow forks, the one-way arms share a
    // centre point for several metres, so continue the taper along them.
    if (pair) {
      lead=16
      tail=4.2
    } else if (fork && s.r.oneway && sign * trunkMedian(life,next.r) > 0) {
      // The single lane starts on the far side of the double line.
      // Enter its paved flare early and reach that side before the node.
      lead=12.5
      tail=2.25
    } else if (fork) {
      const narrow = split ? 23 : shift > 3.3 ? 8.3 : 17
      const wide = split ? 8.5 : shift > 3.3 ? radius * .64 : 6.9
      lead = s.r.oneway ? narrow : wide
      tail = s.r.oneway ? wide : narrow
    }
    const enter = min(lead, s.len * .44)
    const leave = min(tail, next.len * .44)
    const a = point(s, d - dir * enter, lateral)
    const e = point(next, start + sign * leave, outgoing)
    // Keep c, the actual outgoing lane centre, intact for boxAt.
    const control = (enter + leave) / 3
    const bx=blend ? a.x + dir*s.dx*control : b.x, bz=blend ? a.z + dir*s.dz*control : b.z
    const cx=blend ? e.x - sign*next.dx*control : c.x, cz=blend ? e.z - sign*next.dz*control : c.z
    const steps = split || pair ? 10 : blend ? 6 : bend > .22 ? 5 : 3
    for (let i = 0; i <= steps; i++) {
      const t = i / steps, u = 1 - t
      const k0 = u ** 3, k1 = 3 * t * u * u, k2 = 3 * t * t * u, k3 = t ** 3
      let x=k0 * a.x + k1 * bx + k2 * cx + k3 * e.x
      let z=k0 * a.z + k1 * bz + k2 * cz + k3 * e.z
      if (pair) {
        const node=s.b, side=(z-node.z)*s.dx-(x-node.x)*s.dz
        const along=((x-node.x)*s.dx+(z-node.z)*s.dz)
        const offset=dir*lateral < 0 ? 2.14 : 0
        // Preserve the approaching shoulder and allow the two lanes
        // to open out over the final three metres of the junction.
        const bound=s.r.width*.5-1.15-offset+max(0,(3+along)*.41)
        const correction=max(0,side-bound)
        x+=s.dz*correction
        z-=s.dx*correction
      }
      if (split) {
        const one = s.r.oneway ? s : next
        const node = s.r.oneway ? s.b : next.a
        const along=((x-node.x)*one.dx+(z-node.z)*one.dz)*(s.r.oneway?-1:1)
        const side=(z-node.z)*one.dx-(x-node.x)*one.dz
        // A 3.8 m arm must still have room for a 1.95 m van as the
        // two opposing paths separate at the painted edge.
        const correction=max(0,side-max(.805,.98-along*.14))
        x+=one.dz*correction
        z-=one.dx*correction
      }
      points.push({x,z,limit,turn,tight:!!corner,smooth})
    }
  }
  route.s = next
  route.dir = sign
}

export function linkCar(life, car, s, dir) {
  car.route = { s, dir, points: [], end: false, cap: speedLimit(s) }
  car.nextLook = 0
  car.weave=null
  car.holdLane=Infinity
  car.checkLane=car.rollAt=0
  car.parked = false
  car.turn = car.bias = car.wait = car.accel = 0
  car.style ??= 0.84 + life.random() * 0.27
  car.priority ??= life.random()
}

export function makeCar(life, s, t, dir, variant, parked = false) {
  const police = variant === 3
  const offset = parked ? max(0, (s.r.width - 2.2) / 2) : fittedLane(life,s,dir)??markedOffset(life,s)
  const c = {
    ...point(s, t, offset * dir),
    yaw: atan2(dir * s.dx, -dir * s.dz), speed: 0, variant,
    color: police ? 0xe9ebed : palette[Math.floor(life.random() * palette.length)],
    hp: 100, parked, police, driven: false, siren: false, brake: false, turn: 0,
  }
  // The first movement commits a ground level. A vehicle spawned on the
  // viaduct itself must start on its raised road, above the tunnel.
  if(s.r.viaduct){
    const deck=life.world?.roadDeck?.(c.x,c.z,undefined,c.yaw)
    if(deck?.railViaduct)c.ground=deck.height(c.x,c.z)
  }
  if (!parked) {
    linkCar(life, c, s, dir)
    c.speed = min(9, speedLimit(s) * c.style * (0.46 + life.random() * 0.37))
  }
  if (police) Object.assign(c, { range: 52, fov: 1.76, unit:'dps', pair:!parked })
  return c
}

// Car-following controller with a time headway and a closing-speed term.
// Strong braking is reserved for a sudden stop or an unexpected crossing.
export function followAcceleration(speed, target, clearance = Infinity, leader = 0, style = 1) {
  const power = 2.4 * style
  const idealGap = 1.45 + max(0, speed * (1.25 / style + (speed - leader) / 5.2))
  const free = 1 - (speed / max(0.1, target)) ** 4
  return clamp(power * (free - (idealGap / max(0.1, clearance)) ** 2), -8.7, power)
}

const lookAhead = speed => min(5.5, 1.6 + speed * .29)
function nextPoint(life, c, ux, uz) {
  const r = c.route
  const normal = lookAhead(c.speed)
  let previous
  for (let i = 0; i < 10; i++) {
    if (!r.points.length) {
      if (r.end) return null
      planTurn(life, r, c)
    }
    const p = r.points[0]
    const preview=p.tight?min(2.26,.621+c.speed*.282):normal
    const ahead = (p.x - c.x) * ux + (p.z - c.z) * uz
    if (r.end && r.points.length === 1) {
      // Neighbours often end their trips in the same short courtyard.
      // Park behind the last car instead of waiting for it to leave.
      if(ahead<18&&c.wait>2.6&&r.s.r.type==='service'){
        for(const other of life.cars){
          if(other===c||!other.parked||distance2(c,other)>8.1**2)continue
          const x=other.x-c.x,z=other.z-c.z
          const parallel=abs(cos(c.yaw-other.yaw))>.91
          const clearance=parallel?min(1.86,(vehicleWidth(c)+vehicleWidth(other))*.5):1.07
          if(x*ux+z*uz>2.4&&abs(z*ux-x*uz)<clearance)return null
        }
      }
      // A sharp bend into a dead-end driveway can put the destination
      // beside the driver rather than ahead. Finish the turn before
      // treating the car as parked.
      const side=(p.z-c.z)*ux-(p.x-c.x)*uz
      if(abs(side)>2.04&&abs(side)>max(0,ahead)*.53){
        p.turn=Math.sign(side)
        return p
      }
      p.turn=0
      return ahead > 1 ? p : null
    }
    // A vehicle can overshoot the apex of a tight turn. Do not silently
    // skip multiple junctions when its next waypoint is across the nose.
    const side = (p.z - c.z) * ux - (p.x - c.x) * uz
    if (ahead > preview || ((ahead > 0.5 || abs(side) > 2.4) &&
        distance2(p, c) > (preview + 1.3) ** 2)) return p
    if (p.limit) r.cap = p.turn ? speedLimit(r.s) : p.limit
    previous = r.guide = r.points.shift()
  }
  return r.points[0] ?? previous
}

// When the preview reaches a node, follow the next chord at the same
// forward distance. Steering straight at its far end made the heading
// jump in one frame. The full goal still governs signals and braking.
function headingError(c, goal, ux, uz) {
  const prev = c.route.guide
  if (!prev?.smooth || goal.signal) return angle(yawTo(c, goal) - c.yaw)
  const x = goal.x - c.x, z = goal.z - c.z
  const forward = x * ux + z * uz, right = z * ux - x * uz
  const preview = lookAhead(c.speed)
  const beyond = forward - preview
  if (beyond <= 0) return atan2(right, forward)
  const dx = goal.x - prev.x, dz = goal.z - prev.z
  const span = dx * ux + dz * uz
  if (span < beyond || span < .01) return atan2(right, forward)
  // Work in the same forward / right basis used by nextPoint. The
  // projected aim has exactly 'preview' metres of forward distance.
  return atan2(right - (beyond / span) * (dz * ux - dx * uz), preview)
}

function approachLight(life, c, ux, uz, target) {
  const rail=life.railWarning?railStop(life,c,ux,uz):Infinity
  let cap = rail<Infinity?followAcceleration(c.speed,target,rail+.76,0,c.style):Infinity
  for (const light of life.world.near(c.x, c.z, 42, 'lights')) {
    const x = light.x - c.x, z = light.z - c.z
    const ahead = stopReference(light,ux,uz,x * ux + z * uz)
    if (ahead > 42 || ahead < 1.2 || abs(z * ux - x * uz) > (light.sweep??4.8)) continue
    const phase = signalAt(life.time, light, c.yaw)
    if (phase === 'green') continue
    const stop = ahead - (c.route?.freight?3+vehicleLength(c)*.5:5)
    // Clear the junction if already too close to brake comfortably on amber.
    if (phase === 'amber' && stop < c.speed * c.speed / 7.5) continue
    if (stop < 0 && (c.speed > 2.5 || ahead<vehicleLength(c)*.5+.13)) continue
    cap = min(cap, followAcceleration(c.speed, target, stop, 0, c.style))
  }
  return cap
}

// Predict arrival at the intersection of two vehicle trajectories. In
// a tie the vehicle approaching from the right proceeds first.
export function crossingGap(ahead, side, speed, otherAhead, otherSide) {
  if (abs(otherSide) < 0.6 || side * otherSide >= 0) return Infinity
  const eta = -side / otherSide
  const crossing = ahead + eta * otherAhead
  if (crossing < 0 || eta > 3.6 || crossing > 34) return Infinity
  const delay = crossing / max(3.2, speed) - eta
  if (delay < -1.05 || delay > 1.25 || (abs(delay) < 0.48 && side < 0)) return Infinity
  return crossing - 4.3
}

function avoidWalker(c, n, ux, uz, limit) {
  if(!atVehicleLevel(n,c))return Infinity
  if(n.crossing){
    const waiting=zebraGap(c,n,ux,uz)
    if(waiting!==Infinity)return followAcceleration(c.speed,limit,waiting,0,c.style)
  }
  const x = n.x - c.x, z = n.z - c.z
  const proxy=n.scooter?.ai?.proxy
  if(proxy){
    const braking=sweptBrake(c,proxy,x*ux+z*uz,z*ux-x*uz,cos(proxy.yaw-c.yaw),proxy.speed)
    if(braking!==Infinity)return braking
  }
  const ahead = ux * x + uz * z
  if (ahead < 0 || ahead > 31) return Infinity
  const side = z * ux - x * uz
  if (abs(side) > 6.5) return Infinity
  const crossing = (n.speed || 0) * sin((n.yaw || 0) - c.yaw)
  const width = vehicleWidth(c) * 0.5 + 0.63
  if (abs(side) > width &&
      (side * crossing >= 0 || abs(side + crossing * min(2.2, ahead / max(c.speed, 2.5))) > width)) return Infinity
  return followAcceleration(c.speed, limit, ahead - vehicleLength(c) * 0.5 - 0.55, 0, c.style)
}

// Drivers with room to brake wait short of the scene. Vehicles already
// beside the danger continue through instead of trapping their occupants.
export function dangerGap(life,c,ux,uz){
  const q=life.shots
  if(!q||q.until<=life.time||c.police||c.chase)return Infinity
  const dx=q.x-c.x,dz=q.z-c.z,forward=dx*ux+dz*uz,side=abs(dz*ux-dx*uz)
  if(forward>64||side>17||forward<7)return Infinity
  const nose=vehicleLength(c)*.5
  if(forward<nose+5&&c.speed>1)return Infinity
  return max(0,forward-nose-(c.transit?22:16)+side*.32)
}
// The straight-line estimate can see a parked car blocking a sharp
// right turn on the opposite carriageway. Check the actual arc with
// a steering margin before driving past. Moving cars still have priority.
function outsideBend(c,b,ahead,side){
  if(!b.parked||b.speed||c.weave||c.route.freight||ahead<.1||ahead>12||abs(side)>4)return false
  const path=c.route.points
  if(path.length<3||gap(path[0],c)>4.66||collision(c,c,c.yaw,b,.52))return false
  for(const p of path)if(collision(c,p,p.yaw,b,.46))return false
  return true
}
// A straight SAT sweep can miss the corner of the vehicle next to
// a turning bus. Check two points on this driver's intended arc too.
function curveBrake(c,b,goal,ahead,side,align,v,ux,uz){
  if(c.speed<1.73||ahead>min(18,9+c.speed)||ahead< -7.5||abs(side)>7.1)return Infinity
  if(!b.transit&&(align<.64||abs(side)<1.33||abs(side)>4.4||ahead>9)||b.transit&&abs(side)<.73)return Infinity
  const steer=headingError(c,goal,ux,uz)+c.bias*.26
  if(!b.transit&&abs(steer)<.044&&align>.994)return Infinity
  const rate=c.route.freight?min(.904,c.speed*.23):min(1.32,c.speed*.49)
  const span=clamp(.17+c.speed/9,.4,1.05)
  for(let i=0;i<2;i++){
    const t=i?span:(b.transit?.45:.31)*span
    const yaw=c.yaw+clamp(steer*min(1,t*3.1),-t*rate,t*rate)
    const mid=yaw*.68+c.yaw*.32
    const p={x:c.x+(sin(mid)*c.speed-sin(b.yaw)*v)*t,z:c.z+(cos(b.yaw)*v-cos(mid)*c.speed)*t}
    if(collision(c,p,yaw,b,.09)){
      const limit=align>.68&&ahead<-.32?.91:1.04
      return -min(8.7,(c.speed-limit)/(t*.74))
    }
  }
  return Infinity
}

function observe(life, c, goal, player) {
  const ux = sin(c.yaw), uz = -cos(c.yaw)
  const distance = gap(c, goal)
  const limit = min(c.route.cap, sqrt(goal.limit ** 2 + max(0, distance - 2) * 5.2))
  c.turn = goal.signal || (distance < 18 ? goal.turn || 0 : 0)
  const pass=passing(life,c,goal,player)
  // Give a faster crew the right of way. A cruiser trapped behind a
  // slower queue cannot overtake; after a few seconds clear the lane
  // at moderate speed instead of dragging the whole road at walking pace.
  const delayed=life.time-c.sirenStart>5.16&&life.time-c.sirenObserved<1.6
  const pace=pass?(pass.emergency&&pass.exit===Infinity?(delayed?9.8:3.5):6.4):c.route.end&&goal.turn?2.75:Infinity
  const panic=c.startled&&drivingReaction(life,c)
  const rush=panic?.flee&&!pass&&!goal.turn&&!goal.tight
  const paceFactor=rush?min(1,c.style+.16):c.style
  const target = min(pace,max(0.25, limit * paceFactor * (1 - 0.24 *roadWetness(life))))
  const box=approachBox(life,c)
  const obstruction=roadsideGap(life,c,goal,ux,uz)
  const clearScene=rush&&life.shots&&distance2(c,life.shots)<17**2
  let accel = min(followAcceleration(c.speed, target, min(box,obstruction,clearScene?Infinity:dangerGap(life,c,ux,uz)), 0, c.style), approachLight(life, c, ux, uz, target))
  if(!pass&&c.holdLane<Infinity)accel=min(accel,followAcceleration(c.speed,target,c.holdLane,0,c.style))
  let bias = 0
  for (const b of life.cars) {
    if (b === c || distance2(c, b) > 42 * 42 || pass?.other===b&&!pass.emergency&&abs(b.speed)<.35) continue
    if(abs((b.ground||0)-(c.ground||0))>3.74)continue
    const dx = b.x - c.x, dz = b.z - c.z
    const ahead = dx * ux + dz * uz, side = dz * ux - dx * uz
    const align = cos(b.yaw - c.yaw), v = b.speed || 0
    if(abs(align)<.66&&ahead>3.5&&abs(side)>3.4&&givingWay(life,b,ux,uz))continue
    if(goal.tight&&outsideBend(c,b,ahead,side))continue
    accel=min(accel,sweptBrake(c,b,ahead,side,align,v),curveBrake(c,b,goal,ahead,side,align,v,ux,uz))
    if (b.siren && ahead < -2 && abs(side) < 3.5 && align > 0.8) {
      if(c.sirenObserved==null||life.time-c.sirenObserved>=1.6)c.sirenStart=life.time
      c.sirenObserved=life.time
      if(!pass&&!delayed)c.turn=1
      if (c.speed>3&&(!delayed||b.speed>c.speed+2.65))accel=min(accel,-2.25)
    }
    if (b.transit && !b.doorsOpen && b.hp > 0) {
      // Stay outside the swept rear corner of a long vehicle on a turn.
      // Reverse a short distance when boxed in at a tight intersection.
      // A neighbouring bus can be passing down the side into which
      // the rear of a turning truck will swing. Wait for its tail.
      if(c.route.freight&&goal.turn&&align>.88&&v>1.3&&ahead> -3.2&&ahead<10.35&&
          side*goal.turn< -1.5&&abs(side)<3.54&&distance<8)
        accel=min(accel,followAcceleration(c.speed,target,distance-5.48,0,c.style))
      const outward = cos(c.yaw - b.yaw) * ahead - sin(c.yaw - b.yaw) * side
      if (b.sweep && !b.redHold && !b.bendHold && !b.unsafe && c.speed < 1.1 && !(c.yieldUntil > life.time) &&
          abs(ahead)<11.2 && abs(side)<11.2) makeRoom(life,c,b)
      if (ahead > 3 && ahead < 19 && abs(side) < 12 && abs(align) < 0.78 && outward < 0 &&
          abs(outward) < 2.9 + abs(v) * 1.89) {
        accel = min(accel, followAcceleration(c.speed, target, ahead - 6, 0, c.style))
      }
    }
    if (ahead < 0) continue
    let clearance, leading = 0
    if (abs(side) < (vehicleWidth(c)+vehicleWidth(b))*.5 + .14 + (1 - abs(align)) * 1.18) {
      const headOn = align < -0.75
      if (headOn) {
        bias = max(bias, 0.68)
        if (side > -1.82 && side < -1 && ahead > 5.5) continue
      }
      if ((b.parked || b.hp <= 0) && side > 0.4 && ahead<14) {
        bias = min(bias, -min(1.7, 2.3 - side))
        if (abs(align) > .92 && side > 1.43 || (ahead > 7 && c.speed < 3.2)) continue
      }
      leading = v * align
      clearance = ahead - (vehicleLength(c) + vehicleLength(b)) * 0.5
      if (headOn) clearance += min(2.1, abs(side))
    } else {
      clearance = crossingGap(ahead, side, c.speed, v * align, v * sin(b.yaw - c.yaw))
    }
    if (clearance !== Infinity)
      accel = min(accel, followAcceleration(c.speed, target, clearance, leading, c.style))
  }
  const space=life.inspectionDoor
  if(space&&space.car!==c){
    accel=min(accel,avoidWalker(c,space,ux,uz,target))
    if(space.box)accel=min(accel,avoidWalker(c,space.box,ux,uz,target))
  }
  const late=rush&&panic.look>life.time&&c.speed>4&&box===Infinity&&!player.crossing
  if (!player.car && !player.passenger && !player.hidden&&!late) accel = min(accel, avoidWalker(c, player, ux, uz, target))
  for (const n of streetBodies(life)) {
    if ((n.hp>0||n===life.emergency?.person) && distance2(c, n) < 33 * 33)
      accel = min(accel, avoidWalker(c, n, ux, uz, target))
  }
  const road=life.roadEvent
  if(road&&!road.user&&abs(angle(c.yaw-road.yaw))<.55){
    const ahead=road.along(c)
    const lane=road.right-road.across(c)
    if(ahead>-6&&ahead<43&&lane>-.6&&lane<road.right-1){
      // Give people room beside the driver's door. Stay on our own
      // side of the centre line while clear of the parked bumpers.
      const offset=road.s.r.oneway?-.64:1.26
      bias=clamp((offset-lane)*.78,-1.7,.76)
      if(ahead>10&&ahead<34)c.turn=-1
    }
  }
  c.bias = pass?0:edgeBias(life,c,bias)
  if(box===Infinity&&!pass&&!c.manoeuvre&&c.wait>1.3&&life.time>=(c.nextPass??0)){
    if(obstruction===Infinity)junctionRoom(life,c,goal,player)
    else if(obstruction<2.1)returnToLane(life,c,player)
  }
  if(player.car&&!pass&&box===Infinity)assistDriveway(life,c,player.car)
  const joining=c.route.box
  if(box===Infinity&&joining?.priority&&joining.turn===1&&c.speed<2.66&&accel>-.1&&
     c.turn===1&&distance2(c,joining)<12**2&&!pass&&!c.merging)
    yieldToMerge(life,c,joining.out,joining.w,joining.k)
  // Some drivers flinch, others accelerate into free space. Do not stop
  // in the middle of a turn or override stronger collision braking.
  if(panic&&!panic.flee&&!goal.turn&&!goal.tight)accel=min(accel,-5.7)
  else if((rush||c.escapeUntil>life.time)&&accel>0&&!pass)accel=min(3.55,accel*1.35)
  c.accel = c.route.freight?min(c.route.freight===2?1.31:1.75,accel):accel
  c.nextLook = life.time + (distance2(player, c) < 75 * 75 ? 0.1 : 0.2) + life.random() * 0.05
}

export function moveCar(life, c, player, dt, speed, steering) {
  const yaw = c.yaw + steering * dt
  if(speed>0&&life.railWarning&&railStop(life,c,sin(yaw),-cos(yaw))<=speed*dt+.045){
    c.brake=true
    c.speed=0
    return false
  }
  const pos = {
    x: c.x + speed * dt * sin(yaw), z: c.z - speed * dt * cos(yaw),ground:c.ground||0,
    yaw,variant:c.variant,model:c.model,bike:c.bike,
  }
  const door=c.police&&life.alarm?.site
  let blocked = !!door&&distance2(door,pos)<5.4**2&&distance2(door,pos)<distance2(door,c)||
    !canFit(life.world,c,pos,yaw)||!!trainImpact(life,c,pos,yaw)||closedArm(life,c,pos,yaw)
  for (const other of life.cars) {
    if (blocked) break
    // A turn may bring a corner into contact while the centres diverge.
    // Only allow separation when the pair already overlapped before moving.
    if (other !== c && collision(c, pos, yaw, other) &&
        (!collision(c,c,c.yaw,other) || distance2(other, pos) <= distance2(other, c)))
      blocked = true
  }
  const space=life.inspectionDoor
  if(space&&space.car!==c&&distance2(space,pos)<38&&!insideCar(space,c,.6)&&
      insideCar(space,pos,.6))blocked=true
  if (!player.hidden && !player.passenger && !player.car && insideCar(player,pos,.34)) {
    if (!blocked && abs(speed) > 4 && !(life.hurtUntil > life.time)) {
      life.hooks.damage?.(clamp(abs(speed) * 1.6, 6, 36))
      life.hooks.knockdown?.(c,speed)
      life.hurtUntil = life.time + 1.6
    }
    blocked = true
  }
  for (const ped of streetBodies(life)) {
    if (blocked) break
    if (distance2(pos,ped)>42||ped.hp<=0&&ped!==life.emergency?.person||!atVehicleLevel(ped,c))continue
    const motor=ped.scooter?.ai?.proxy
    if(motor)blocked=collision(c,pos,yaw,motor)
    else blocked=insideCar(ped,pos,.32)
  }
  c.brake = blocked || c.speed - speed > 1.42 * dt
  c.speed = blocked ? 0 : speed
  if (blocked) return false
  c.x=pos.x
  c.z=pos.z
  c.ground=pos.ground
  c.yaw=yaw
  return true
}

// A stopped trolley on a bend can pivot both ends into other lanes.
// Try short arcs while stationary and choose a low-speed shunt that
// frees the largest part of its next ten metres. moveCar still tests
// the actual position of pedestrians and cars on every simulation step.
function makeRoom(life,c,bus){
  c.yieldUntil=life.time+.84
  const free = target => {
    let count=0
    for(const p of bus.sweep) {
      if(collision(bus,p,p.yaw,target))break
      count++
    }
    return count
  }
  const now=free(c)
  if(now>6)return
  const neighbours=life.cars.filter(q=>q!==c&&distance2(q,c)<15**2)
  const signal=redDistance(life,c)
  let best=now
  for(const dir of [1,-1])for(const turn of [0,.088,-.088,.175,-.175]){
    const p={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,model:c.model,bike:c.bike}
    for(let i=1;i<=12;i++){
      if(dir>0&&i*.48>signal||c.bike&&dir<0&&i>4)break
      p.yaw+=(i>5?-1:1)*turn*.48
      p.x+=sin(p.yaw)*dir*.48
      p.z-=cos(p.yaw)*dir*.48
      if(neighbours.some(n=>collision(n,n,n.yaw,p))||!canFit(life.world,c,p,p.yaw)||fixedPost(life,c,p,dir))break
      if(streetBodies(life).some(n=>(n.hp>0||n===life.emergency?.person)&&insideCar(n,p,.34)))break
      const space=free(p)
      if(space<now+1)continue
      const score=space-(dir<0?.42:0)-abs(turn)*1.84-abs(i-8)*.04
      if(score>best){
        best=score
        c.manoeuvre={dir,turn,length:i*.48,distance:0}
      }
    }
  }
}

export function drive(life, c, player, dt) {
  if (reserved(c) || c.borrowed || c.parked || !c.route) return
  if(c.merging||c.thankFor>0)finishMerge(life,c,dt)
  if(c.letUntil>life.time&&honourOffer(life,c)&&c.speed<=2.69*dt){
    c.brake=true
    c.speed=0
    c.wait+=dt
    return
  }
  if(c.panicStop){
    c.hazard=1
    const speed=Math.sign(c.speed)*max(0,abs(c.speed)-dt*8.6)
    if(!moveCar(life,c,player,dt,speed,0))c.speed=0
    c.brake=true
    return
  }
  if(c.manoeuvre){
    const m=c.manoeuvre
    const remaining=m.length-m.distance
    // Ease out of a forward shunt at a rolling pace. Reverse always
    // ends at zero speed before the driver can go forwards again.
    const limit=m.dir<0?min(remaining/dt,sqrt(7.5*remaining),c.bike?.89:2.4):
      min(sqrt(3.6+6.5*remaining),3.35)
    const speed=m.dir*min(m.cap||Infinity,limit,max(0,c.speed*m.dir)+dt*3.35)
    const arc=m.arc??2.42
    const ds=dt*abs(speed)
    const rate=m.turn*(2*clamp(arc-m.distance,0,ds)-ds)/dt
    if(!moveCar(life,c,player,dt,speed,rate)||(m.distance+=ds)>=m.length-.0001){
      c.manoeuvre=null
      c.nextLook=0
      if(m.dir<0){
        c.speed=0
        if(m.distance>.6&&m.relief)c.holdYield=life.time+(m.cooperate?.52:2.59)
      }
    }
    return
  }
  if(c.holdYield>life.time){c.brake=true;return}
  const ux = sin(c.yaw), uz = -cos(c.yaw)
  const goal = nextPoint(life, c, ux, uz)
  if (!goal) {
    c.parked = true
    c.speed = c.turn = 0
    c.route = null
    return
  }
  if (life.time >= c.nextLook) observe(life, c, goal, player)
  // A stopped driver notices the green or the opening ahead with a
  // short individual delay. Once rolling, follow the normal headway.
  if(c.wait>.62&&c.speed<.05&&c.accel>.18&&!c.rollAt)
    c.rollAt=life.time+.16+.28*(1-(c.priority??.5))+.07*life.rain
  if(c.rollAt>life.time&&c.accel>0){
    c.brake=true
    c.wait+=dt
    return
  }
  if(c.rollAt&&(c.speed>.43||c.accel<-.84))c.rollAt=0
  // At crawling speed ease the brake pedal just before the stop.
  const command=c.letUntil>life.time?min(c.accel,-2.69):c.accel
  const accel=max(command,-max(3.45,c.speed*3.25))
  const speed = max(0, c.speed + accel * dt)
  const error = c.weave ? angle(passHeading(c) - c.yaw) : headingError(c, goal, ux, uz)
  const steer = error + c.bias * .26
  const rate = c.route.freight?min(.904,speed*(c.route.freight===2?.208:.244)):min(1.32,speed*.49)
  if (speed < 0.035 && c.accel < 0.13) {
    c.speed = 0
    c.brake = true
    c.wait += dt
    return
  }
  if (!moveCar(life, c, player, dt, speed, clamp(steer * 4.8, -rate, rate))) {
    c.wait += dt
    c.nextLook = life.time + 0.22
    c.accel = 0
  } else c.wait = 0
}
