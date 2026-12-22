import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {collision,canFit} from '../src/life/traffic.js'
import {heavyFor} from '../src/vehicles/heavy-spec.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const pool=world.segments.filter(s=>s.freight&&s.len>28)
const tally={},seen=new Set(),hops=new Map()
let badLink=0,badStart=0,intersects=0,covered=0,dayCount=0,nightCount=0,checks=0,worst=0
for(let test=0;test<72;test++){
  const life=new Life(world,{quality:test%3,seed:24126+test})
  life.minutes=test%2?124:970
  life.rain=test%5<2?.98:0
  const road=pool[(test*233+721)%pool.length]
  const p={...world.safe((road.a.x+road.b.x)*.5+road.dz*5,(road.a.z+road.b.z)*.5-road.dx*5),yaw:.8,speed:0,hp:100}
  for(let t=0;t<240;t++){
    life.update(1/20,p)
    for(const c of life.cars){
      const shape=heavyFor(c)
      if(!shape)continue
      if(!seen.has(c)){
        seen.add(c);tally[c.model]=(tally[c.model]||0)+1
        if(!canFit(world,c,c,c.yaw))badStart++
        if(test%2)nightCount++
        else dayCount++
        hops.set(c,0)
      }
      if(!c.route)continue
      if(c.route.s.freight<(c.model==='tipper'?2:1))badLink++
      if(life.cars.some(q=>q!==c&&collision(c,c,c.yaw,q)))intersects++
      hops.set(c,hops.get(c)+Math.abs(c.speed)/20)
      covered+=Math.abs(c.speed)/20
      worst=Math.max(worst,c.wait||0)
      checks++
    }
  }
}
console.log(JSON.stringify({scenes:72,tally,dayCount,nightCount,checks,intersects,badLink,badStart,covered:Math.round(covered),carsPassed20m:[...hops.values()].filter(d=>d>20).length,worstWait:worst}))
if(!tally.bread||!tally.lorry||!tally.tipper||badLink||badStart||intersects)process.exitCode=1
