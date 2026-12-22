// Fixed-camera simulation checks with real OSM geometry and traffic.
// No canvas or GPU workload. Pass a number of seconds per sample, e.g. 45.
import { readFileSync } from 'node:fs'
import { performance } from 'node:perf_hooks'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { insideCar,gap } from '../src/life/math.js'
import { collision } from '../src/life/traffic.js'
import { Fixtures } from '../src/destruction.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const sites=[[2436,-477],[1231,-55],[215,-211],[-5338,84],[-185,710],[-632,1344],
  [1177,-414],[2436,-569],[745,-811],[-195,266],[-1205,-823],[310,-788],[-2573,-1698],[-2785,-1933],[838,-1989],[118,-2101]]
const frames=Math.round(30*Number(process.argv[2]||35)),dt=1/30
for(const quality of [0,1,2]){
  const stats=[],units=new Map()
  let terrain=0,overlaps=0,wheels=0,red=0,walk=0,passes=0,edge=0
  for(const [index,[x,z]] of sites.entries()){
    const player={...world.safe(x,z),speed:0,yaw:1.6}
    const fixtures=new Fixtures(world)
    fixtures.refresh(player)
    const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    life.rain=index%2
    for(let i=0;i<frames;i++){
      const before=performance.now()
      life.update(dt,player)
      if(i)stats.push(performance.now()-before)
      for(const s of life.scooters){
        if(!s.ai)continue
        const data=units.get(s)||{m:0,walking:0,t:0,wait:0}
        data.t+=dt
        data.m+=s.speed*dt
        data.wait+=s.ai.wait||s.ai.proxy?.brake?dt:0
        data.walking+=s.walking?dt:0
        units.set(s,data)
        if(s.rider.scooter!==s||gap(s,s.rider)>.01||!life.people.includes(s.rider))
          throw Error('Detached rider')
        if(world.blocked(s.x,s.z,.3,s.ground))terrain++
        if(life.cars.some(c=>insideCar(s,c,.29)))overlaps++
        if(s.ai.proxy&&life.cars.some(c=>collision(s.ai.proxy,s,s.yaw,c)))wheels++
        if(s.walking)walk++
        if(s.ai.wait)red++
        if(s.rider.walk.edge)edge++
        if(s.ai.side)passes++
      }
    }
  }
  stats.sort((a,b)=>a-b)
  const data=[...units.values()]
  const ms=q=>Number(stats[Math.floor(q*stats.length)].toFixed(3))
  console.log(JSON.stringify({quality,frames:stats.length,total:units.size,
    km:(data.reduce((a,b)=>a+b.m,0)/1000).toFixed(2),still:data.filter(d=>d.t-d.wait>12&&d.m<6).length,
    terrain,overlaps,wheels,red,walk,passes,edge,medianMs:ms(.5),p99ms:ms(.99)}))
}
