import {heavyFor} from './heavy-spec.js'
import {commuter,imported} from './chassis.js'
import { abs, sin, cos, clamp, min, max, vehicleLength, vehicleWidth } from '../life/math.js'

// Store damage in vehicle coordinates. Bits 0/1 are front-left/right,
// 2/3 rear-left/right, 4/5 front/rear glass. A dent stays with its panel.
export function hurtCar(car, x, z, amount, kind = 'shot', y) {
  if (!(amount > 0) || car.hp <= 0) return null
  const side = vehicleWidth(car) / 2, end = vehicleLength(car) / 2
  const dx = x - car.x, dz = z - car.z
  let offset=dx*cos(car.yaw)+dz*sin(car.yaw)
  let depth=-dx*sin(car.yaw)+dz*cos(car.yaw)
  if(y!=null){
    const c=cos(car.grade||0),s=sin(car.grade||0),height=y-(car.ground||0)
    y=height*c+depth*s
    depth=depth*c-height*s
    if(car.crossfall){
      const a=sin(car.crossfall),b=cos(car.crossfall),level=y
      y=level*b-offset*a
      offset=offset*b+level*a
    }
  }
  const u=clamp(offset,-side,side)
  const v=clamp(depth,-end,end)
  const lamps=car.lightsOut||0,windows=car.glassOut||0
  const heavy=heavyFor(car),spec=commuter(car)||imported(car)
  const axle = spec?spec.span*.5:[1.29, 1.17, 1.465, 1.34, 3.04][car.variant] || 1.29
  const index = (v > 0 ? 2 : 0) + (u > 0 ? 1 : 0)
  const onEnd = abs(v) > end - 0.39
  const sideHit = abs(u) > side * 0.64
  const nearTyre = sideHit && (heavy?heavy.axles.some(z=>abs(v-z)<heavy.wheel):abs(abs(v) - axle) < .36)
  const bullet = kind === 'shot'
  const high = car.transit||car.bus ? 1.5 : heavy ? heavy.eye[1]-.361 : spec?spec.sill+.052:.89
  const height = y ?? (bullet ? onEnd ? 0.65 : nearTyre ? 0.36 : 1.07 : 0.6)
  const plating=bullet&&car.armor>0&&!nearTyre&&height<1.17?min(car.armor,amount*.56):0
  if(plating)car.armor-=plating
  const add = (amount-plating) * (car.transit||car.bus ? 0.37 : 1)
  car.hp = max(0, (car.hp ?? 100) - add)
  if(!car.transit&&(car.route||car.passengers)&&(!car.seatHit||car.seatHit.amount<add))car.seatHit={amount:add,bullet}
  car.damageRevision = (car.damageRevision || 0) + 1
  const dents = car.dents ??= []
  if (dents.length >= 12) dents.shift()
  dents.push({ x: u, y: height, z: v, amount: min(1, add / 20), bullet })
  if ((onEnd && height < high && abs(u) > 0.26) || add >= 30) car.lightsOut = (car.lightsOut || 0) | 1 << index
  if (nearTyre && (height < (heavy?heavy.wheel*1.52:.53) || add >= 17)) car.punctures = (car.punctures || 0) | 1 << index
  if ((!heavy||v<heavy.eye[2]+.843)&&((height >= high && height < high + 0.74) || add >= 19)) {
    const glass = sideHit && !onEnd ? (heavy?index%2:index) : v < 0 ? 4 : 5
    car.glassOut = (car.glassOut || 0) | 1 << glass
  }
  // A low hit on the rear body can start a leak. Separate tyre and glass
  // hits, minor contact and hits absorbed by armour have no fuel penalty.
  if(car.variant!==4&&!car.transit&&!car.bus&&!plating&&height<.79&&height>.21&&
    v>end*.55&&(!nearTyre||onEnd)&&add>=(bullet?8:16)){
    car.tankDamage=min(1,(car.tankDamage||0)+min(.67,add/46))
  }
  // Fragment events use the pose at contact. Neither the previous trajectory
  // nor any effects are persisted when an already broken vehicle is loaded.
  const brokenLamps=car.lightsOut&~lamps,brokenGlass=car.glassOut&~windows
  if(brokenLamps||brokenGlass){
    const hits=car.breakage??=[]
    if(hits.length===4)hits.shift()
    hits.push({x:car.x,z:car.z,yaw:car.yaw||0,ground:car.ground||0,
      grade:car.grade||0,crossfall:car.crossfall||0,speed:car.speed||0,
      u,v,height,lamps:brokenLamps,glass:brokenGlass,age:0,energy:min(1,add/28)})
  }
  car.fire = car.hp <= 10
  car.smoke = car.hp < 33
  if (!car.hp) car.siren = false
  return { x: u, y: height, z: v, index }
}

export function repairCar(car) {
  if(car.police&&car.variant===2&&car.model!=='patrolVan')car.armor=35
  Object.assign(car, {
    tankDamage:0,leakWarned:false,breakage:null,
    hp: 100, fire: false, smoke: false, lightsOut: 0, punctures: 0, glassOut: 0,
    seatHit:null,flinch:0,callFor:0,panicStop:false,evacuate:false,askedExit:false,holdExit:0,
    dents: [], burnedFor: 0, shock: 0, hazard: 0, hitCar: null, damageRevision: (car.damageRevision || 0) + 1,
  })
}

export function tickDamage(car, dt) {
  if(car.breakage){
    for(const hit of car.breakage)hit.age+=dt
    if(car.breakage.at(-1).age>.23)car.breakage=null
  }
  if (car.hp > 0 && car.fire) car.hp = max(0, car.hp - dt * 1.45)
  if (car.hp <= 0) {
    car.hp = 0
    car.smoke = true
    car.siren = false
    car.burnedFor = (car.burnedFor || 0) + dt
    if (car.burnedFor > 12) car.fire = false
    if (car.burnedFor > 24) car.smoke = false
  }
}
