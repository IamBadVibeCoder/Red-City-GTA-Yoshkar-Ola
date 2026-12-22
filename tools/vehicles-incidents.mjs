// Check real city links with a fixed set of drivers, then check whether
// ordinary traffic actually offers eligible situations on the same roads.
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { Life } from '../src/life/index.js'
import { World } from '../src/geo/index.js'
import { makeCar, collision } from '../src/life/traffic.js'
import { makePerson } from '../src/life/people.js'
import { point, insideCar, yawTo } from '../src/life/math.js'

const world=new World(JSON.parse(readFileSync('public/data/world.json')))
const streets=world.segments.filter(s=>s.r.drive&&s.r.width>=10.9&&s.len>42&&
  Math.abs(s.a.x)<3800&&Math.abs(s.a.z)<3100)
const life=new Life(world)
for(const quality of [0,1,2]){
  let starts=0,eligible=0,contacts=0,help=0
  life.quality=quality
  for(const s of streets){
    const p={...point(s,s.len*.44,s.r.width*.5+1.4),yaw:yawTo(s.a,s.b),speed:0}
    if(world.blocked(p.x,p.z,.32))continue
    life.reset()
    life.nextRoad=0
    life.update(1/30,p)
    starts++
    if(!life.roadEvent)continue
    const e=life.roadEvent
    eligible++
    for(let i=0;i<30*9&&life.roadEvent===e;i++)life.update(1/30,p)
    if(e.at){
      contacts++
      if(e.actors?.length)help++
    }
  }
  console.log({quality,starts,eligible,contacts,withPeople:help})
}

const samples=streets.filter(s=>s.len>96&&['primary','secondary','tertiary'].includes(s.r.type))
const sorted=a=>a.sort((x,y)=>x-y)
const at=(a,k)=>a[Math.floor((a.length-1)*k)]
const round=x=>+x.toFixed(3)
const costs=a=>({ticks:a.length,median:round(at(sorted(a),.5)),p99:round(at(a,.99))})
const results=[]
for(const allow of [false,true]){
  const sim=new Life(world,{quality:0})
  const ticks=[],during=[]
  let started=0,events=0,people=0,hit=0,clip=0,stuck=0,heat=0
  const clear=[]
  for(const s of samples){
    const t=Math.min(56,s.len-36)
    const p={...point(s,t+8,-s.r.width*.5-1.6),yaw:yawTo(s.a,s.b),speed:0}
    if(world.blocked(p.x,p.z,.32))continue
    sim.reset()
    sim.refreshAt=Infinity
    sim.nextRoad=allow?0:Infinity
    sim.seed=0xac13
    sim.rain=(s.id%2===1)?1:0
    function add(behind,v,variant){
      const car=makeCar(sim,s,t-behind,1,variant)
      car.speed=v
      sim.cars.push(car)
      return car
    }
    const a=add(0,7,s.id%3),b=add(16,9,1),c=add(42,11,0),d=add(53,12,1)
    const bystander=makePerson(sim,s,t+18,1,1)
    bystander.walk.offset=s.r.width*.5+1.3
    Object.assign(bystander,point(s,t+18,bystander.walk.offset))
    if(!world.blocked(bystander.x,bystander.z,.4))sim.people.push(bystander)
    let e=null,cleared=false,maxPeople=0
    for(let i=0;i<30*19;i++){
      const before=performance.now()
      sim.update(1/30,p)
      const ms=performance.now()-before
      ticks.push(ms)
      if(!i)e=sim.roadEvent
      if(e&&e===sim.roadEvent){
        during.push(ms)
        maxPeople=Math.max(maxPeople,e.actors.length)
      }
      if(!e?.at)continue
      if(!cleared&&e.along(c)<-3&&e.along(d)<-3){
        clear.push(sim.time-e.begin)
        cleared=true
      }
      if(e!==sim.roadEvent)continue
      for(const car of [a,b,c,d]){
        if(sim.cars.some(q=>q!==car&&collision(car,car,car.yaw,q)))hit++
        if(sim.people.some(n=>insideCar(n,car,.21)))clip++
      }
      if(sim.wanted||sim.pending)heat++
    }
    if(!e)continue
    started++
    if(!e.at)continue
    events++
    if(maxPeople)people++
    if(sim.roadEvent||a.pullOff||b.pullOff||c.pullOff||d.pullOff||sim.people.some(n=>n.roadRole))stuck++
    results.push({road:s.r.name,x:p.x,z:p.z,stop:e.stop,cleared,people:maxPeople})
  }
  console.log({baseline:!allow,all:costs(ticks),active:during.length?costs(during):null})
  if(allow){
    console.log({started,events,people,intersections:hit,clippedPeople:clip,stuck,heat,
      passed:clear.length,secondsUntilBothPassed:[at(sorted(clear),.5),at(clear,.99)].map(round)})
    if(hit||clip||stuck||heat||!events)process.exitCode=1
  }
}
if(process.argv.includes('--details'))console.log(JSON.stringify(results))
