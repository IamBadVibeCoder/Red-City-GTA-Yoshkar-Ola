// Sweep one complete run per line with the game's stop and traffic-light
// controller. Other moving actors are excluded to isolate map obstructions.
import assert from 'node:assert/strict'
import {World} from '../../src/geo/index.js'
import {readRoute,stepTransit,wireAnchor,nearTransit,disembark} from '../../src/life/transit.js'
import {coordinateLights} from '../../src/life/signals.js'
import data from '../../public/data/world.json' with {type:'json'}
import lines from '../../src/life/bus-lines.json' with {type:'json'}

const world=new World(data)
coordinateLights(world)
const long=process.argv.includes('--long')
const dt=1/30,rain=process.argv.includes('--rain')?1:0
let total=0,stops=0
for(const raw of lines){
  const line=readRoute(raw),at=.5
  const p=wireAnchor(world,line,at)
  const first=line.sections[0]
  const offset=Math.max(0,(p.z-first.z)*first.u-(p.x-first.x)*first.v)
  const car={
    ...p,line,transit:true,variant:4,routeNumber:line.ref,bus:true,shortBus:!long&&line.ref!=='24-П',
    at,offset,targetOffset:offset,nextLook:0,speed:2,hp:100,
    next:line.stops.find(s=>s.at>at),riders:[],hold:0,stuck:0,
  }
  const life={world,time:0,people:[],cars:[car],rain,quality:1,hooks:{}}
  const observer={x:0,z:0,hidden:true}
  let passed=0,walked=0,last=null
  while(walked<line.length&&life.time<line.length*.5){
    life.time+=dt
    const before=car.at
    stepTransit(life,car,observer,dt)
    walked+=(car.at-before+line.length)%line.length
    if(car.stuck>42)throw Error(raw.direction+' stuck at '+[car.x,car.z,car.at])
    if(car.lastPlatform&&last!==car.lastPlatform){
      last=car.lastPlatform
      passed++
      const exit=disembark(life,car)
      if(!exit||world.blocked(exit.x,exit.z,.38))throw Error('Exit at '+line.ref+' '+last.name)
      if(!nearTransit(life,{x:last.x,z:last.z})) {
        console.error('Platform',line.ref,last.name,last.x,last.z,'bus',car.x.toFixed(2),car.z.toFixed(2))
        process.exitCode=1
      }
    }
  }
  assert.ok(walked>=line.length,raw.direction+' incomplete run')
  assert.equal(passed,line.stops.length,raw.direction)
  console.log(line.ref,raw.direction,{passed,metres:Math.round(walked),seconds:Math.round(life.time)})
  total+=line.length
  stops+=passed
}
console.log({rain,long,metres:Math.round(total),stops})
