import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { publicLines, busLines, shuttleLines, transitLines, wireAnchor } from '../src/life/transit.js'
import {busModel,transitLength,transitWidth} from '../src/life/transit-doors.js'
import { gap, insideCar, clear } from '../src/life/math.js'
import { collision } from '../src/life/traffic.js'

// A route reference point can be on the sign, inside the shelter or in
// the carriageway. Start a test passenger on the accessible curb side.
export function boardingPoint(world,line,stop,obstacle){
  const bus=wireAnchor(world,line,stop.at)
  const ux=Math.sin(bus.yaw),uz=-Math.cos(bus.yaw)
  // At the coach station adjacent numbered bays can be just 3.4 m
  // apart. The navigation endpoint must read the player's own sign,
  // even when a bus's front door lines up with the next bay.
  const adjacent=stop.name?.includes('платформа №')?
    world.near(stop.x,stop.z,16,'stops').filter(q=>q.name?.includes('платформа №')&&q.name!==stop.name):[]
  const choices=[]
  for(const d of [3.8,4.6,5.6,6.6,7.8,8.4,2.85,2.25]){
    for(const t of [0,2.2,-2.2,4.54,-4.54,6,-6]){
      const x=bus.x+t*ux-d*uz,z=bus.z+t*uz+d*ux
      if(world.blocked(x,z,.49)||gap({x,z},stop)>13||obstacle?.(x,z,.35))continue
      if(adjacent.some(q=>gap(q,{x,z})<gap(stop,{x,z})+.45))continue
      const road=world.nearest(x,z,14)
      const off=road&&road.d<road.s.r.width*.5+.35
      if(!clear(world,bus,{x,z}))continue
      const score=(off?8:0)+Math.abs(d-4.9)+Math.abs(t-2.1)*.38+gap(stop,{x,z})*.18
      choices.push({x,z,score})
    }
  }
  choices.sort((a,b)=>a.score-b.score)
  return choices[0]
}

export function inspectLine(world,line,step=1,midibus=false,large=false) {
  const shape={bus:line.bus,shortBus:line.bus&&!(large&&line.shuttle)&&(line.ref!=='24-П'||midibus),routeNumber:line.ref}
  const reach=transitLength(shape)*.5-1.06, radius=transitWidth(shape)*.5-.085
  let blocked=0
  for(let d=0;d<line.length;d+=step){
    const p=wireAnchor(world,line,d)
    const ux=Math.sin(p.yaw),uz=-Math.cos(p.yaw)
    for(let i=-2;i<=2;i++){
      const t=reach*i*.5
      if(world.blocked(p.x+t*ux,p.z+t*uz,radius,0,true)){blocked++;break}
    }
  }
  const access=line.stops.filter(s=>!boardingPoint(world,line,s)).map(s=>s.name)
  return {line:line.ref,length:Math.round(line.length),platforms:line.stops.length,blocked,access}
}

export function ride(world,line,stop,{quality=0,rain=0,traffic=true,audit=false,limit,waitLimit=66,assigned=false,midibus=false,large=false}={}) {
  const pos=boardingPoint(world,line,stop)
  if(!pos)return {result:'no_access'}
  const life=new Life(world,{quality})
  life.rain=rain
  if(assigned)life.serviceLines=[line]
  if(midibus)life.midibus=true
  if(large){life.day=21;life.minutes=480}
  const p={...pos,car:null,passenger:null,hidden:false,speed:0,yaw:0}
  // A shared platform may be served by another line before the selected
  // one arrives. Distinguish the sign tested from the actual ride.
  const metrics=audit?{requested:line.ref,quality,peakStep:0,jam:0,motor:0,walkers:0,red:0}:undefined
  let record
  let bus,t=0,wait=0,exit=false,collisions=0,result='timeout'
  for(let i=0;i<30*(limit??(line.bus?405:215));i++){
    life.update(1/30,p)
    if(!traffic){
      life.cars=life.cars.filter(c=>c.transit)
      life.people.length=0
    }
    t=life.time
    if(!bus){
      // Dense traffic can delay an otherwise valid second service at
      // the same platform. Preserve the standard 66 s diagnostic limit
      // and allow a longer follow-up to distinguish delay from blockage.
      if(t>waitLimit){result='missed';break}
      bus=life.board(p)
      if(!bus)continue
      p.passenger=bus
      wait=t
    }
    if(metrics&&t>wait){
      metrics.peakStep=Math.max(metrics.peakStep,gap(p,bus))
      metrics.jam=Math.max(metrics.jam,bus.stuck)
      if(bus.redHold)metrics.red+=1/30
      if(bus.speed>.05)for(const n of life.people){
        if(n.hp<=0||n.gesture==='down'||n.board||n.ride||n.ground>2.65)continue
        const bike=n.scooter?.ai?.proxy
        if(bike?collision(bus,bus,bus.yaw,bike):insideCar(n,bus,.08))metrics[bike?'motor':'walkers']++
      }
    }
    Object.assign(p,{x:bus.x,z:bus.z,speed:bus.speed,yaw:bus.yaw})
    if(life.cars.some(c=>c!==bus&&collision(bus,bus,bus.yaw,c)))collisions++
    if(process.env.STUCK && bus.stuck>18&&!record){
      const offset=q=>[(q.x-bus.x)*Math.sin(bus.yaw)-(q.z-bus.z)*Math.cos(bus.yaw),(q.x-bus.x)*Math.cos(bus.yaw)+(q.z-bus.z)*Math.sin(bus.yaw)].map(d=>+d.toFixed(2))
      const local=q=>gap(q,bus)<11
      record={variant:bus.shortBus?'s':'l',tgt:bus.target.toFixed(2),cars:life.cars.filter(q=>q!==bus&&local(q)).map(q=>[q.routeNumber||q.model||q.variant,...offset(q),+Math.cos(q.yaw-bus.yaw).toFixed(2),q.parked?'P':+q.speed.toFixed(2)]),
        people:life.people.filter(local).map(n=>[n.scooter?.model||n.scooter?.type||(n.scooter?'2-wheel':n.police?'police':n.gesture),...offset(n),Math.round(n.speed||0)])}
    }
    if(!exit)exit=bus.speed>.45
    if((exit||bus.lastPlatform===null&&t>wait+1)&&bus.doorsOpen){
      const curb=life.disembark(bus)
      if(!curb||life.cars.some(c=>insideCar(curb,c,.33))||world.blocked(curb.x,curb.z,.33))
        result='no_exit'
      else result=bus.lastPlatform?'arrived':'emergency'
      break
    }
  }
  if(bus&&metrics)metrics.model=busModel(bus)||'trolley'
  if(metrics)for(const key of ['peakStep','jam','red'])metrics[key]=+metrics[key].toFixed(3)
  return {result,record,metrics,platform:stop.name,line:bus?.routeNumber,wait:Math.round(wait),time:Math.round(t),
    distance:Math.round(gap(p,pos)),collisions,x:Math.round(p.x),z:Math.round(p.z)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const quality=Number(process.argv.find(arg=>arg.startsWith('--quality='))?.split('=')[1]||0)
  if(![0,1,2].includes(quality))throw new Error('Expected --quality=0, 1 or 2')
  const waitLimit=Number(process.argv.find(arg=>arg.startsWith('--wait='))?.split('=')[1]||66)
  if(!Number.isFinite(waitLimit)||waitLimit<1)throw Error('Expected --wait=seconds')
  const options={quality,waitLimit,large:process.argv.includes('--large'),assigned:process.argv.includes('--assigned'),midibus:process.argv.includes('--vega'),
    limit:process.argv.includes('--long')?405:undefined,audit:process.argv.includes('--audit'),traffic:!process.argv.includes('--empty'),rain:+process.argv.includes('--rain')}
  const interval=process.argv.includes('--full')?1:9
  const outcomes={}
  for(const line of process.argv.includes('--shuttles')?shuttleLines:process.argv.includes('--buses')?busLines:process.argv.includes('--trolley')?transitLines:publicLines){
    if(process.env.ONLY&&!process.env.ONLY.split(",").includes(line.ref))continue
    const stats=inspectLine(world,line,1,options.midibus,options.large)
    console.log(JSON.stringify(stats))
    if(stats.blocked||stats.access.length)process.exitCode=1
    if(process.argv.includes('--map'))continue
    for(let i=0;i<line.stops.length;i+=interval){
      if(process.env.PLACES&&!process.env.PLACES.split(",").includes(line.stops[i].name))continue
      const trial=ride(world,line,line.stops[i],options)
      outcomes[trial.result]=(outcomes[trial.result]||0)+1
      console.log(JSON.stringify(trial))
      if(trial.collisions||trial.result==='no_exit')process.exitCode=1
    }
  }
  console.log(JSON.stringify(outcomes))
}
