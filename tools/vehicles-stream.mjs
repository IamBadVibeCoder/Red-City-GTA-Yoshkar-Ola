// Sweep the camera through a clear synthetic boulevard or an actual OSM
// route at 108 km/h. Counts births/deletions in the unobstructed view.
// This observes the simulation, not WebGL visibility or the driver's skill.
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { pathToFileURL } from 'node:url'
import { Life } from '../src/life/index.js'
import { World, contains } from '../src/geo/index.js'
import { gap, yawTo } from '../src/life/math.js'

export function boulevard() {
  const roads=[]
  for (const x of [0,37,-37,74,-74]) {
    const p=[], walk=[]
    for (let z=2300;z>=-2300;z-=100) {
      p.push(x,z)
      walk.push(x-6,z)
    }
    roads.push({type:'primary',width:10,p},{type:'footway',width:2,p:walk})
  }
  return new World({
    bounds:[-400,-2400,400,-2400,400,2400,-400,2400], buildings:[], areas:[], lights:[], roads,
  })
}

function behindBuilding(world,p,n) {
  const count=Math.ceil(gap(p,n)/2.1)
  for (let i=1;i<count-1;i++) {
    const x=p.x+(n.x-p.x)*i/count,z=p.z+(n.z-p.z)*i/count
    if(world.layers.buildings.at(x,z).some(b=>b.h>3 && !b.openShelter && contains(x,z,b)))return true
  }
  return false
}

export function inspectFlow(world,quality,city=false) {
  const life=new Life(world,{quality})
  const car={x:0,z:1000,speed:30,hp:100,variant:0,yaw:0,driven:true}
  const p={...car,car}
  life.cars.push(car)
  const updates=[], last=[null,null]
  const counters=()=>({ arrivals:0, departures:0, appeared:0, vanished:0, visible:0 })
  const stats=[counters(),counters()]
  const path=city ? world.path({x:1177,z:-415},{x:-5130,z:1300}) : [{x:0,z:1000},{x:0,z:-1000}]
  let i=1, dist=0, ticks=0
  while (ticks < (city?145:55)*30 && i<path.length) {
    const a=path[i-1], b=path[i], d=gap(a,b)
    if (dist>=d) {
      dist-=d
      i++
      continue
    }
    const here={x:a.x+(b.x-a.x)*dist/d,z:a.z+(b.z-a.z)*dist/d,yaw:yawTo(a,b)}
    dist++
    ticks++
    Object.assign(p,here)
    Object.assign(car,here)
    life.cameraYaw=here.yaw
    const t=performance.now()
    life.update(1/30,p)
    updates.push(performance.now()-t)
    const {road,foot}=life.view
    const depth=n=>Math.sin(p.yaw)*(n.x-p.x)-Math.cos(p.yaw)*(n.z-p.z)
    for (let kind=0;kind<2;kind++) {
      const row=stats[kind]
      const actors=kind?life.people:life.cars.filter(c=>c!==car)
      const range=kind?foot:road
      const inFront=n=>gap(n,p)<range && depth(n)>.20*gap(n,p)-6
      if (last[kind]) {
        for (const actor of actors) {
          if (last[kind].includes(actor)) continue
          row.arrivals++
          if (inFront(actor) && !behindBuilding(world,p,actor)) row.appeared++
        }
        for (const actor of last[kind]) {
          if (actors.includes(actor)) continue
          row.departures++
          if (inFront(actor) && !behindBuilding(world,p,actor)) row.vanished++
        }
      }
      last[kind]=[...actors]
      row.visible+=actors.filter(inFront).length
    }
  }
  updates.sort((a,b)=>a-b)
  for(const row of stats)row.visible=Number((row.visible/ticks).toFixed(1))
  return {
    quality, city, metres:ticks, cars:stats[0], people:stats[1],
    meanMs: Number((updates.reduce((a,b)=>a+b)/ticks).toFixed(3)),
    p99Ms: Number(updates[Math.floor(ticks*.99)].toFixed(3)),
  }
}

if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  const test=boulevard()
  const city=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  for (const world of [test,city])
    for (const quality of [0,1,2])
      console.log(JSON.stringify(inspectFlow(world,quality,world===city)))
}
