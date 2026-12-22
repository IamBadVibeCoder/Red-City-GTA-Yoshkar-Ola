// Run a closed-loop driver against the same throttle, steering, wall tests
// and fixtures used by Run. No direct writes to position while driving.
// Usage: node tools/vehicles-drive.mjs [--main|--dispatch] [--van] [--rain] [--fixtures]
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World } from '../src/geo/index.js'
import { Campaign, opening } from '../src/story/driver.js'
import { dispatch } from '../src/dispatch/index.js'
import { excursions } from '../src/activities.js'
import { Fixtures } from '../src/destruction.js'
import { matchDeck } from '../src/vehicles/deck.js'
import { driveCar } from '../src/vehicles/index.js'
import { specs } from '../src/vehicles/handling.js'
import { angle, clamp, gap, yawTo } from '../src/life/math.js'

const home = { id: 'площадь', x: 1086, z: -340, yaw: .375 }

// A vehicle route to a foot destination ends at the closest kerb.
// For a driving objective require the car itself inside its actual trigger.
export function drives(world,{main=false,orders=false}={}) {
  const routes = new Map()
  function add(a, b) {
    const name = a.id + ' → ' + b.id
    if (routes.has(name)) return
    const path = world.path(a, b)
    routes.set(name, { name, a, b, path })
  }
  function street(p) {
    const n = world.nearest(p.x, p.z, 170, s => s.r.drive && world.network.component[s.a.id] === world.network.main)
    if (!n) throw Error('Нет дороги у ' + p.id)
    return { ...p, x: n.x, z: n.z, radius: 9 }
  }
  const carGoal = g => ['stop', 'drive'].includes(g.kind)
  if(orders){
    for(const job of dispatch(world)){
      let a=null
      for(const g of job.goals){
        if(!carGoal(g) && a && gap(a,g)<136) continue
        const b=carGoal(g)?g:street(g)
        if(a && gap(a,b)>Math.min(20,b.radius))add(a,b)
        a=b
      }
    }
    return [...routes.values()]
  }
  if(main){
    for(const branch of [0,1]){
      const campaign=new Campaign()
      let a={id:'Ураева',...opening.car}
      while(!campaign.done){
        const g=campaign.goal
        if(!g){
          const n=campaign.dialogue?.choice ? branch : undefined
          if(!campaign.next(n))throw Error('Не удалось продолжить '+campaign.dialogue?.id)
          continue
        }
        // Check long approaches to buildings on foot as well as gates
        // requiring a vehicle. Short detours stay on foot.
        if(carGoal(g) || (Number.isFinite(g.x) && Number.isFinite(g.z) && gap(a,g)>130)){
          const b=carGoal(g) ? g : street(g)
          add(a,b)
          a=b
        }
        campaign.complete()
      }
    }
    return [...routes.values()]
  }
  const arrivals = ['tow', 'wedding', 'coffee', 'trunk', 'ceremony']
  for (const branch of [0, 1]) {
    const c = new Campaign(undefined,{wedding:true})
    let a = home
    while (!c.done) {
      const g = c.goal
      if (g) {
        if (carGoal(g) || arrivals.includes(g.id)) {
          const b = carGoal(g) ? g : street(g)
          add(a, b)
          a = b
        }
        c.complete()
      } else c.next(c.dialogue.choice ? branch : undefined)
    }
  }
  for (const job of excursions(world)) {
    let a = home
    for (const g of job.goals) {
      const b = carGoal(g) ? g : street(g)
      add(a, b)
      a = b
    }
  }
  return [...routes.values()]
}

function course(path) {
  const links = []
  let length = 0
  for (let i = 0; i + 1 < path.length; ++i) {
    const a = path[i], b = path[i + 1], len = gap(a,b)
    if (len < 0.001) continue
    const ux = (b.x - a.x) / len, uz = (b.z - a.z) / len
    links.push({ a, b, ux, uz, len, yaw: yawTo(a,b), at: length })
    length += len
  }
  return { links, length }
}

function aim(links, i, at) {
  while (i + 1 < links.length && links[i + 1].at < at) i++
  const link = links[i], d = clamp(at - link.at, 0, link.len)
  return { x: link.a.x + link.ux * d, z: link.a.z + link.uz * d }
}

// Pure pursuit with a lookahead proportional to speed and a preview brake
// on sharp bends. A bot failure points to a location to investigate.
export function testDrive(world, trip, { variant=0, rain=0, fixtures=false, hz=30, onRoad, onImpact, parking=false }={}) {
  const { a, b, path } = trip
  const { links, length } = course(path)
  if(gap(a,b)<b.radius)return { ok:true, reason:'у цели', length:0, t:0, hp:100, peak:0, veer:0, shifts:0, x:a.x,z:a.z,left:gap(a,b) }
  if (!links.length) return { ok:false, reason:'нет маршрута', length }
  const car = { ...a, yaw: a.yaw ?? yawTo(a,aim(links,0,4)), speed:0, hp:100, variant, driven:true }
  const env = { rain, cars:[car], people:[] }
  const props = fixtures && new Fixtures(world,onImpact)
  if (props) env.obstacle = props.vehicle.bind(props)
  matchDeck(world,car)
  const cfg = specs[variant]
  const dt = 1/hz
  let i=0, at=0, peak=0, best=0, stuck=0, veer=0, t=0, shifts=0, reverseUntil=0
  const out = (ok,reason) => ({ ok, reason, length, at, t, hp:car.hp, peak, veer, shifts, x:car.x,z:car.z, left:gap(car,b), ...(parking?{car}:{}) })
  while (t < length / 3 + 32) {
    if(onRoad)onRoad(env,car)
    const remaining = gap(car,b)
    if (remaining < b.radius && (parking?Math.abs(car.speed)<.131:b.kind !== 'stop'||Math.abs(car.speed)<.5)) return out(true, 'готово')
    if (props) {
      props.refresh(car)
      props.clock = t
      props.senseLifts(dt,env)
    }
    let distance = Infinity
    for (let j=i; j<links.length && links[j].at <= at+11; ++j) {
      const s = links[j]
      const x = car.x-s.a.x, z = car.z-s.a.z
      const d = clamp(x*s.ux+z*s.uz, 0, s.len)
      const off = (x-d*s.ux)**2 + (z-d*s.uz)**2
      if (off < distance) {
        i = j
        at = s.at + d
        distance = off
      }
    }
    veer = Math.max(veer, Math.sqrt(distance))
    const speed = Math.abs(car.speed)
    const preview = parking ? 3.242 : Math.max(5.2, 3.5 + speed * .47)
    const goal = aim(links, i, at + preview)
    const diff = angle(yawTo(car, goal) - car.yaw)
    const turning = Math.atan2(2*cfg.span*Math.sin(diff), Math.max(1,gap(car, goal)))
    const lock = Math.min(cfg.lock, Math.atan(cfg.span*15*cfg.grip*(1-.21*rain)/Math.max(speed**2,.2)))
    const steer = clamp((turning - .046*(car.yawRate || 0))*1.16/lock,-1,1)
    let target = b.kind==='stop' ? Math.min(19,Math.sqrt(Math.max(0, length-at-3)*9)) : 19
    if (target && links[i].len < 4) target = Math.min(target, 10)
    for (let j=i+1; j<links.length && links[j].at-at<61; j++) {
      const bend = Math.abs(angle(links[j].yaw-links[j-1].yaw))
      if (bend < .09) continue
      const limit = Math.max(3.1, 5.1/(bend+.14))
      target = Math.min(target, Math.sqrt(limit**2 + Math.max(0, links[j].at-at-5)*10))
    }
    if (Math.abs(diff)>.46) target = Math.min(target,3.8)
    // Slow turn-in and a full stop at the cabinet. A route to a pump
    // terminates inside its trigger rather than three metres upstream.
    if(parking)target=Math.min(2.694,Math.sqrt(Math.max(0,length-at-.557)*4.689))
    const gas = clamp((target-car.speed)*.74+.18,-1,1)
    const reverse = t < reverseUntil
    const input = reverse ? {gas:-1,steer:0} : {gas,steer,handbrake:target===0}
    const hit = driveCar(car,input,dt,world,env)
    matchDeck(world,car)
    peak = Math.max(peak,hit)
    if (at>best+.8) { best=at; stuck=0 } else stuck+=dt
    if (stuck>1.3 && !reverse && speed<.5 && target>1.8 && shifts<2) {
      // A protruding sign may leave too little room to finish the turn.
      // Back up before steering into the remaining arc, as a driver would.
      reverseUntil=t+1.26
      shifts++
      stuck=0
    }
    if (stuck>5 || veer>17) return out(false,'застрял')
    t += dt
  }
  return out(false,'долгий путь')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json', import.meta.url))))
  const options = {variant:process.argv.includes('--van')?2:0, rain:+process.argv.includes('--rain'), fixtures:process.argv.includes('--fixtures')}
  const trips=drives(w,{main:process.argv.includes('--main'),orders:process.argv.includes('--dispatch')})
  let distance=0, ok=0, pickets=0
  options.onImpact=o=>{if(o.kind==='picket')pickets++}
  for (const trip of trips) {
    const ride=testDrive(w,trip,options)
    const late=ride.t>trip.b.deadline
    console.log(!ride.ok?'FAIL':late?'LATE':'OK',trip.name,Math.round(ride.length)+'m',Math.ceil(ride.t)+'s',trip.b.deadline?'дедлайн '+trip.b.deadline+'s':'',JSON.stringify(Object.fromEntries(['hp','peak','veer','shifts','x','z','left'].map(k=>[k,Math.round(10*ride[k])/10]))))
    if (ride.ok) ok++
    distance += ride.length
  }
  delete options.onImpact
  console.log(options, Math.round(distance/100)/10+' km',ok+'/'+trips.length,'picket damage',pickets)
  if(ok!==trips.length) process.exitCode=1
}
