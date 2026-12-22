import {tyreLoad} from '../geo/tyre-surface.js'
import {gradeContact} from '../geo/rail-heights.js'
import {roadWetness} from '../weather.js'
import {tyreGrip} from './fuel.js'
import {manualTrolley,updateTrolley} from './trolley-power.js'
import { busModel } from '../life/transit-doors.js'
import {commuter,imported} from './chassis.js'
import {heavyFor} from './heavy-spec.js'
import { trainImpact } from '../life/trains.js'
import { hurtCar } from './damage.js'
import {
  abs, sin, cos, clamp, min, max, hypot, distance2, vehicleLength, vehicleWidth, reserved, streetBodies,
} from '../life/math.js'
import { collision, canFit } from '../life/traffic.js'

// The four original chassis have distinct masses, gearing, wheelbase
// and axle grip. SI units throughout, angles in radians.
export const specs = [
  { mass: 1120, wheel: 0.323, span: 2.58, torque: 5.86, top: 43.8, lock: 0.58, grip: 1.01, color: 0x952834 },
  { mass: 1060, wheel: 0.31, span: 2.34, torque: 6.54, top: 42, lock: 0.63, grip: 1.08, color: 0x315569 },
  { mass: 1890, wheel: 0.363, span: 2.93, torque: 4.65, top: 36.3, lock: 0.62, grip: 0.89, color: 0xd3cfc5 },
  { mass: 1250, wheel: 0.332, span: 2.68, torque: 7.03, top: 48.4, lock: 0.61, grip: 1.12, color: 0xe9ebed },
  { mass: 12900, wheel: 0.5, span: 6.08, torque: 2.25, top: 21, lock: 0.55, grip: 0.91, color: 0x69b7ce },
]

const editions={
  retro:{...specs[0],mass:1015,torque:5.07,grip:.936,top:39.6,wet:.279,rear:true,turnIn:7.46,bite:10.67,damping:7.5,roll:1.18},
  cross:{...specs[1],mass:1285,torque:5.62,grip:1.021,top:38.2,wheel:.354,bite:11.7,turnIn:7.69,wet:.174,roll:1.31,allTerrain:true},
  pickup:{...specs[2],mass:1960,torque:4.79,grip:.914,top:34.8,bite:10.82,turnIn:6.73,damping:7.53,rear:true,wet:.222,roll:1.38,allTerrain:true},
  patrolVan:{...specs[2],mass:2040,torque:5.19,grip:.945,top:37.5,turnIn:7.4,wet:.186,bite:11.86},
}
const taxiSpec={...specs[0],mass:1214,torque:5.63,grip:.988,turnIn:8.35}
export const styleOf=c=>imported(c)||commuter(c)||heavyFor(c)?c.model:c.cab||!c.model||(['retro','cross',c.police?'patrolVan':'pickup'][c.variant]!==c.model)?'':c.model
const busSpecs={
  nefaz:{...specs[4],mass:11300,color:0x155db0},
  vega:{...specs[4],mass:8960,wheel:.447,span:4.5,color:0x1272d5},
  vector:{...specs[4],mass:5685,wheel:.394,span:3.8,color:0x1052a4},
  lineCab:{...specs[4],mass:3570,wheel:.339,span:3.745,color:0xeeeef0,top:27.5,torque:3.36,lock:.596},
  midCab:{...specs[4],mass:5300,wheel:.369,span:4.965,color:0xeeeef0,top:25.5,torque:2.87,lock:.61},
  stepCab:{...specs[4],mass:3860,wheel:.339,span:3.95,color:0xeeeef0,top:26.3,torque:3.21,lock:.588},
}
export const specFor=c=>c.bus?busSpecs[busModel(c)]:heavyFor(c)||imported(c)||commuter(c)||(c.cab&&c.variant===0?taxiSpec:editions[styleOf(c)])||specs[c.variant]||specs[0]

export function touchesCar(car, x, z, r = 0.32) {
  const dx = x - car.x, dz = z - car.z
  const forward = max(0, abs(dx * sin(car.yaw) - dz * cos(car.yaw)) - vehicleLength(car) / 2)
  const side = max(0, abs(dx * cos(car.yaw) + dz * sin(car.yaw)) - vehicleWidth(car) / 2)
  return side * side + forward * forward <= r * r
}

// Cover the chassis with 4 longitudinal slices. Subdivide only near a
// wall to test bumper corners without making a full swept mesh query.
function contact(world, c, pose, yaw, cars) {
  const ux = sin(yaw), uz = -cos(yaw)
  const length = vehicleLength(c), half = vehicleWidth(c) / 2
  const radius = hypot(length / 8, half)
  const roof = heavyFor(c)?.height
  for (let i = 0; i < 4; i++) {
    const along = length * (i < 2 ? i === 0 ? 0.375 : -0.375 : i === 2 ? 0.125 : -0.125)
    const x = pose.x + along * ux, z = pose.z + along * uz
    if (!world.blocked(x, z, radius, 0, true) && !gradeContact(world,x,z,radius,c.ground||0,yaw)&&
      (!roof || !(world.clearance?.(x,z,radius,c.ground||0)<roof+.07))) continue
    for (let j = 0; j < 4; j++) {
      const side = j < 2 ? half * 0.5 : -half * 0.5
      const step = (j % 2 ? -1 : 1) * length / 16
      const px = x - side * uz + step * ux, pz = z + side * ux + step * uz
      if (world.blocked(px, pz, radius * 0.5, 0, true) ||gradeContact(world,px,pz,radius*.5,c.ground||0,yaw)||
          (roof && world.clearance?.(px,pz,radius*.5,c.ground||0)<roof+.07)) return { x: px, z: pz, radius: radius * 0.5 }
    }
  }
  for (const other of cars) {
    if (other !== c && collision(c, pose, yaw, other) && distance2(pose, other) <= distance2(c, other))
      return { other }
  }
  return null
}

function collisionNormal(world, c, hit, vx, vz) {
  if(hit.normal)return hit.normal
  let x = 0, z = 0
  if (hit.other) {
    x = c.x - hit.other.x
    z = c.z - hit.other.z
  } else {
    // At a shallow angle, retain the component tangent to a wall.
    const { radius } = hit
    for (let i = 0; i < 12; i++) {
      const u = sin(i * Math.PI / 6), v = cos(i * Math.PI / 6)
      if (world.blocked(hit.x + u * radius, hit.z + v * radius, 0.13, 0, true)) {
        x -= u
        z -= v
      }
    }
  }
  if (hypot(x, z) < 0.001) {
    x = -vx
    z = -vz
  }
  const d = hypot(x, z) || 1
  return { x: x / d, z: z / d }
}

function strike(c, hit, vx, vz, world, life) {
  const normal = collisionNormal(world, c, hit, vx, vz)
  const b = hit.other
  const approach = vx * normal.x + vz * normal.z
  const relative = b ? (b.speed || 0) * (normal.x * sin(b.yaw) - normal.z * cos(b.yaw)) : 0
  const closing = max(0, relative - approach)
  const reduction = b ? 0.62 : 0.88
  const forward = sin(c.yaw) * normal.x - cos(c.yaw) * normal.z
  const lateral = cos(c.yaw) * normal.x + sin(c.yaw) * normal.z
  if (b && !b.transit && !reserved(b) && closing > 1.6) {
    const mass = specFor(c).mass / specFor(b).mass
    const travel = min(0.65, 0.034 * closing * mass)
    const point = { x: b.x - normal.x * travel, z: b.z - normal.z * travel }
    if (canFit(world, b, point, b.yaw) && !life.cars.some(q => q !== c && q !== b && collision(b, point, b.yaw, q)) &&
        !(streetBodies(life) || []).some(n => n.hp > 0 && touchesCar({ ...point, variant:b.variant,model:b.model,yaw:b.yaw }, n.x, n.z))) {
      b.x = point.x
      b.z = point.z
    }
    const push = -sin(b.yaw) * normal.x + cos(b.yaw) * normal.z
    b.speed = b.parked ? 0 : max(0, b.speed + min(6, closing * mass * 0.42) * push)
    b.nextLook = 0
    if (closing > 4) hurtCar(b, c.x, c.z, (closing - 4) * 1.58 * mass, 'crash')
  }
  c.speed += (closing * reduction - min(approach, 0) * 0.26) * forward
  c.slide = clamp(c.slide + closing * lateral * reduction, -5, 5)
  if (abs(c.speed) < 0.48) c.speed = 0
  if (closing < 1.3) return 0
  c.hitCar = b || null
  c.hitApproach = Math.max(0,-approach)
  if(b)life.contactCar?.(b,closing,-approach)
  c.shock = min(1, closing / 18)
  if (closing > 4) {
    hurtCar(c, b?.x ?? hit.x, b?.z ?? hit.z, (closing - 4) * (b ? 0.93 : 1.22) / (c.reinforced ? 1.35 : 1), 'crash')
    c.hazard = closing > 13 ? 2.5 : 0
  }
  return closing
}

// A former rider who is now the next conversation target can be crossing
// the street. Brake for them and let them step out of our swept path.
function protectPartner(m,c,life,dt){
  const n=m.person
  if(abs((n.ground||0)-(c.ground||0))>2.65||n.ride?.trapped||distance2(n,c)>25**2)return
  const dx=n.x-c.x,dz=n.z-c.z,u=sin(c.yaw),v=cos(c.yaw)
  const side=dx*v+dz*u
  if(abs(side)>vehicleWidth(c)*.5+.43)return
  const along=(dx*u-dz*v)*Math.sign(c.speed)
  if(along<=0)return
  const space=along-vehicleLength(c)*.5-.47
  const speed=abs(c.speed)
  if(space>min(19,speed*.32+speed*speed/20+.88))return
  c.brake=true
  c.speed=Math.sign(c.speed)*max(0,speed-dt*clamp(speed*speed/max(.09,space*2),6.5,17.4))
  if(space<=max(.19,speed*dt))c.speed=c.slide=0
  if(!m.dodge||m.dodge.car!==c||m.dodge.until<life.time)
    m.dodge={car:c,side:side<0?-1:1,until:life.time+1.38}
}

function roll(c, input, dt, world, life, reserve) {
  const spec = specFor(c)
  const throttle = clamp(Number(input.gas) || 0, -1, 1)
  const steer = clamp(Number(input.steer) || 0, -1, 1)
  const held = !!input.handbrake
  const rain = roadWetness(life)
  c.hp ??= 100
  c.speed ||= 0
  c.slide ||= 0
  c.yawRate ||= 0
  c.wheelAngle ||= 0
  c.hazard = max(0, (c.hazard || 0) - dt)
  c.shock = (c.shock || 0) * Math.exp(-dt * 6)
  const soil=tyreLoad(world,c,dt)
  const flat = c.punctures || 0
  const pull = flat ? ((flat & 10 ? 1 : 0) - (flat & 5 ? 1 : 0)) * 0.085 : 0
  const heavy=spec.mass>2750
  const v = abs(c.speed)
  // Narrow, low-profile and road tyres sink deeper. A utility 4x4 can
  // distribute torque between axles, even when the track turns muddy.
  const sink=soil*(c.tunedSuspension?.44:spec.allTerrain?(heavy?.61:spec.rear?.535:.46):
    c.bus?1.27:c.model==='sport'?1.18:spec.rear?1.06:c.variant===2?.94:1)
  const ice=c.blackIce?(c.gripLevel===2?1.03:c.gripLevel===1?.87:.7):1
  const wetPenalty=(spec.wet??(heavy?.246:.21))*rain*(c.wetSkill?.8:1)*(c.gripLevel===1?.5:c.gripLevel===2?.75:1)
  const grip = tyreGrip(c,rain) * (flat ? 0.63 : 1) * spec.grip *
    (1 - wetPenalty) * ice * max(.39,1-sink*(.38+.14*rain))
  const reversePedal = input.pedalStop===true || throttle * c.speed < 0 && v > 0.28
  const braking = held || reversePedal
  const powerless=manualTrolley(c)&&!updateTrolley(world,c,dt)
  // Soil deformation takes increasing work with speed. Keep deceleration
  // bounded when leaving the highway at speed; no instantaneous speed cap.
  const resistance=sink?min(7.5,sink*((.39+.29*rain)*min(1,v/6)+
    v*v*(.013+.011*sink)*(1+.44*rain))):0
  const drag = (flat ? 1.1 + v * 0.082 : 0.37) + v * v * 0.00135 + (!c.hp ? 4 : 0)
  const traction=max(.45,1-sink*((c.tyres==='trail'?.14:.275)+.132*rain)*min(1,.55+.075*v))
  // A workshop upgrade belongs to the individual car. Never mutate the
  // shared spec or change getaway traffic and police using the same model.
  const stage=reserve?0:c.tunedPower||0
  const engine = c.hp&&!powerless ? spec.torque * clamp((c.hp + 16) / 54, 0.26, 1) * traction * (1+stage*.13) : 0
  const drive = throttle < 0 ? 0.66 * max(0, 1 - v / 10.1) : max(0, 1 - (v / (reserve?14:spec.top+stage*15/3.6)) ** 2)
  const bite=spec.bite??(heavy?9.74-spec.mass*.000094:12.35)
  const brakingForce = held ? (heavy?7.43:10.3)*grip : reversePedal ? bite*grip*(input.pedalStop?1:abs(throttle)) : 0
  // A locked tyre ploughs instead of rolling. Adding both full forces
  // would let a wet field stop a speeding car faster than dry tarmac.
  const contactLoss = braking ? max(resistance,brakingForce)+.22*min(resistance,brakingForce) :
    resistance+(!throttle||powerless?.95:0)
  // Gravity along the direction of travel. At rest the brakes hold, and a
  // slope cannot turn braking into reverse. Bridge approaches own their grade.
  const incline=v>.05&&!reserve&&!c.ground&&world?.roadGrade?
    Math.sign(c.speed)*world.roadGrade(c.x,c.z,c.yaw)*9.81*min(1,v/2):0
  const decel = drag+contactLoss+incline
  c.handbrake = held
  c.brake = braking && v > 0.24
  c.engineLoad = braking || !c.hp || powerless ? 0 : abs(throttle)
  if (v > 21 && (reversePedal || held)) c.hazard = 1.34
  c.speed = Math.sign(c.speed) * max(0, v - decel * dt)
  if (!braking) {
    const launch=spec.allTerrain?.055:spec.rear?.215:heavy?.12:.11
    c.speed+=engine*throttle*drive*dt*(1-launch*rain*max(0,1-v/14))
  }

  // Bike model with power steering. Use a speed-sensitive steering lock,
  // then carry the sideways component in the rotating chassis frame.
  const limit = min(spec.lock, Math.atan(spec.span * (heavy?(held?14:10.47):held?21:15) * grip / max(v ** 2, 0.2)))
  const goal = limit * (steer * (0.78 + 0.22 * abs(steer)) + pull)
  c.wheelAngle += (goal - c.wheelAngle) * (1 - Math.exp(-dt * (steer?(spec.turnIn??(heavy?5:8.7)):heavy?6.85:12.8)))
  const desired = c.speed * Math.tan(c.wheelAngle) / spec.span
  const turnLimit = min(1.86, (held ? 31 : 21) * grip / max(0.3, v))
  c.yawRate += (clamp(desired, -turnLimit, turnLimit) - c.yawRate) * (1 - Math.exp(-dt * (heavy?6.4:held?7:12)))
  if (v < 0.1) c.yawRate = 0
  const rearSlip=spec.rear?1-.187*rain*max(0,throttle)*min(1,v/9):1
  // Keep the lateral momentum through turns instead of merely reducing
  // steering lock. Ruts deflect the axle at speed, consistently at the
  // same point of the map and without generating drift when stationary.
  const skid=sink*clamp((v-3)/7,0,1)*(c.tyres==='trail'?.78:1)
  const slip=min(.68,skid*(.41+.12*rain+(spec.rear?.09:0)*max(0,throttle)))
  const sideGrip=(held?(heavy?4.1:2.2):spec.damping??(heavy?7.4:8.8))*grip*rearSlip*(1-slip)
  const rut=skid?min(4.4,skid*skid*(2.45+.84*rain))*
    (sin(c.x*.43+c.z*.71)*.61+sin(c.z*.32-c.x*.76)*.39):0
  c.slide = (c.slide + (rut-c.yawRate*c.speed)*dt) * Math.exp(-dt * sideGrip)
  c.slide = clamp(c.slide, -0.82 * v, 0.82 * v)
  c.speed *= Math.exp(-abs(c.slide * c.yawRate) * dt * 0.042)
  if(life.meeting&&c.speed)protectPartner(life.meeting,c,life,dt)
  if (abs(c.speed) + abs(c.slide) < 0.0001) return 0
  const divisions = Math.ceil((hypot(c.speed, c.slide) + (heavy?4.11:2.7) * abs(c.yawRate)) * dt / 0.19)
  const step = dt / max(1, divisions)
  for (let i = 0; i < divisions; i++) {
    const yaw = c.yaw + c.yawRate * step
    const vx = sin(yaw) * c.speed + cos(yaw) * c.slide
    const vz = -cos(yaw) * c.speed + sin(yaw) * c.slide
    const dest = { x: c.x + vx * step, z: c.z + vz * step }
    const n=life.meeting?.person
    if(n&&abs((n.ground||0)-(c.ground||0))<=2.65&&!n.ride?.trapped&&distance2(n,dest)<distance2(n,c)&&
      touchesCar({...dest,yaw,model:c.model,variant:c.variant},n.x,n.z,.288)){
      c.speed=c.slide=0
      c.brake=true
      return 0
    }
    const hit = contact(world, c, dest, yaw, life.cars)||trainImpact(life,c,dest,yaw)
    if (hit) {
      // If the car is already touching something at spawn time, allow
      // reverse motion towards clear space instead of trapping the driver.
      const travel = hypot(vx, vz)
      if (!hit.other && !hit.train && travel > 0 && contact(world, c, c, c.yaw, []) &&
          !contact(world, c, { x: c.x + vx / travel, z: c.z + vz / travel }, yaw, [])) {
        c.x = dest.x
        c.z = dest.z
        continue
      }
      return strike(c, hit, vx, vz, world, life)
    }
    if (life.obstacle?.(c, dest.x, dest.z, yaw, c.speed) === true) {
      const along = Math.sign(c.speed) * vehicleLength(c) * 0.5
      const barrier = { x: dest.x + sin(yaw) * along, z: dest.z - cos(yaw) * along, radius: 0 }
      return strike(c, barrier, vx, vz, world, life)
    }
    c.x = dest.x
    c.z = dest.z
    c.yaw = yaw
  }
  return 0
}

export function driveCar(car, controls, dt, world, life, reserve=false) {
  car.hitCar = null
  car.hitApproach = 0
  if (!(dt > 0)||car.holdExit>0||car.heroAtDoor) return 0
  const duration = min(0.25, dt)
  const count = Math.ceil(duration * 60)
  for (let i = 0; i < count; ++i) {
    const impact = roll(car, controls, duration / count, world, life, reserve)
    if (impact) return impact
  }
  return 0
}
