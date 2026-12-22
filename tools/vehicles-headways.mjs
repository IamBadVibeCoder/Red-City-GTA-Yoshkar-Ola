import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {Parking} from '../src/life/bays.js'
import {publicLines,wireAnchor} from '../src/life/transit.js'
import {linesAt} from '../src/life/departures.js'
import {runsAt} from '../src/life/timetable.js'
import {busModel} from '../src/life/transit-doors.js'
import {collision} from '../src/life/traffic.js'
import {gap,clear} from '../src/life/math.js'
import {boardingPoint} from './vehicles-transit.mjs'
import city from '../public/data/world.json' with {type:'json'}

// Fixed pedestrian on the correct side of the road. No use of the
// request button, no deletion of blocking cars, no forced boarding.
const world=new World(city)
const duration=Number(process.env.SECONDS_TO_TEST)||145
const runs=process.argv.slice(2)
const summary={lines:new Set,models:new Set,people:0,routes:0,opened:0,near:0,blocked:0,collisions:0}
const defaultSet=['1/9','2/4','8/21','12/59','9/16','9/53','5/22','8/0','11/0','10/17','10/55','6/13','7/8','3/48','4/0','0/0',
  '13/7','13/14','14/0','14/12','15/0','15/21','16/12','16/17','17/10','17/19',
  '18/20','18/24','19/15','19/13','20/0','20/2','21/24','21/45','22/49','22/4']
const modes=(process.env.QUALITY||'0,1').split(',').map(Number)
for(const route of runs.length?runs:defaultSet)for(const quality of modes){
  const [id,index]=route.split('/').map(Number)
  const line=publicLines[id],stop=line.stops[index]
  const fixtures=new Fixtures(world),parking=new Parking()
  fixtures.refresh(stop)
  const fixture=(x,z,r)=>fixtures.at(x,z,r)
  const pos=boardingPoint(world,line,stop,fixture)
  if(!pos)throw new Error('inaccessible '+route)
  const anchor=wireAnchor(world,line,stop.at)
  const p={...pos,speed:0,yaw:anchor.yaw+Math.PI}
  const life=new Life(world,{quality,seed:0x1e0a+id*777+index*11+quality,fixture})
  life.player=p
  life.rain=quality===0?0:.46
  life.day=Number(process.env.DAY)||0
  life.minutes=Number(process.env.MINUTE)||407
  const lines=linesAt(publicLines,life.nearPlatform(p)).filter(e=>runsAt(life,e.line,e.stop))
  const passing=new Map(),opened=new Map(),blocked=new Set(),seen=new Set(),bumps=new Set()
  const positions=new WeakMap()
  let busy=0
  for(let i=0;i<30*duration;i++){
    parking.update(life,p,localModel)
    life.update(1/30,p)
    life.minutes+=.47/30
    if(i%3)continue
    for(const c of life.cars){
      if(!c.transit||c.offDuty)continue
      seen.add(c)
      // Catch creeping deadlocks and drivers mutually yielding as well
      // as literal zero movement. Exclude red phases and boarding.
      const last=positions.get(c)
      if(!last||c.redHold||c.doorsOpen||gap(last,c)>1)
        positions.set(c,{x:c.x,z:c.z,time:life.time})
      else if(life.time-last.time>22)blocked.add(c)
      if(gap(c,p)<44&&!passing.has(c)&&clear(world,c,p,.3))passing.set(c,Math.round(life.time))
      if(c.doorsOpen&&gap(c,p)<10&&!opened.has(c))opened.set(c,Math.round(life.time))
      if(life.cars.some(q=>q!==c&&collision(c,c,c.yaw,q)))bumps.add(c)
    }
    busy=Math.max(busy,life.cars.filter(c=>c.transit).length)
  }
  for(const [c]of passing){
    summary.lines.add(c.line.ref)
    summary.models.add(c.bus?busModel(c):'trolley')
  }
  summary.people++
  summary.routes+=lines.length
  summary.opened+=opened.size
  summary.near+=passing.size
  summary.blocked+=blocked.size
  summary.collisions+=bumps.size
  const times=m=>[...m].map(([c,t])=>c.line.ref+'@'+t+(process.env.FLEET?':'+(busModel(c)||'trolley'):'')).join(',')
  console.log(route,quality,stop.name,lines.map(e=>e.number).join(','),'entries',seen.size,'peak',busy,'near',times(passing),'open',times(opened),'jam',blocked.size,'bumps',bumps.size)
}
console.log('TOTAL',JSON.stringify({...summary,lines:[...summary.lines],models:[...summary.models]}))
