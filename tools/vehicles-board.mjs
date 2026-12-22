// Select an explicit platform and direction after initial streaming. Look
// straight up the street so a late vehicle cannot appear in plain view.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World } from '../src/geo/index.js'
import { Life, localModel } from '../src/life/index.js'
import { Fixtures } from '../src/destruction.js'
import { Parking } from '../src/life/bays.js'
import { publicLines, dispatchTransit, wireAnchor } from '../src/life/transit.js'
import { incoming, serving } from '../src/life/departures.js'
import { canEnter, makeView } from '../src/life/streaming.js'
import { collision } from '../src/life/traffic.js'
import { gap } from '../src/life/math.js'
import { boardingPoint } from './vehicles-transit.mjs'

export function tryBoard(world,line,stop,options={}){
  const {quality=0,rain=0,wait=105,warm=1.5,quick=false,trace=false,yaw=0,seed}=options
  const key=publicLines.indexOf(line)+'/'+line.stops.indexOf(stop)
  const info={key,ref:line.ref,stop:stop.name}
  const fixtures=options.street?new Fixtures(world):null
  const parking=options.street?new Parking():null
  fixtures?.refresh(stop)
  const fixture=fixtures?(x,z,r)=>fixtures.at(x,z,r):undefined
  const p=boardingPoint(world,line,stop,fixture)
  if(!p)return {...info,result:'no-access'}
  const anchor=wireAnchor(world,line,stop.at)
  p.speed=0
  p.yaw=anchor.yaw+Math.PI+yaw
  const life=new Life(world,{quality,seed,fixture})
  life.player=p
  life.rain=rain
  const step=()=>{
    parking?.update(life,p,localModel)
    life.update(1/30,p)
  }
  if(!quick)for(let i=0;i<30*warm;i++)step()
  const q=life.nearPlatform(p)
  if(!q||!life.departures(q).some(o=>o.key===key))return {...info,result:'no-board'}
  if(!life.requestService(q,key))return {...info,result:'no-order'}
  if(quick){
    life.view=makeView(life,p,false)
    dispatchTransit(life,p)
    const car=incoming(life,life.requested)
    if(!car)return {...info,result:'no-entry'}
    const hidden=canEnter(makeView(life,p,false),car)
    return {...info,result:hidden?'ok':'visible',radius:Math.round(gap(p,car))}
  }
  const first=incoming(life,life.requested)
  let waitAt=null,conflicts=0,other=0,peak=0,forecast=null
  for(let i=0;i<30*wait;i++){
    step()
    const elapsed=i/30
    if(!life.requested)return {...info,result:'left',elapsed}
    const car=incoming(life,life.requested)
    if(car){
      waitAt??=elapsed
      if(forecast===null)forecast=life.departures(q).find(o=>o.chosen)?.seconds
      if(life.cars.some(c=>c!==car&&collision(car,car,car.yaw,c)))conflicts++
      peak=Math.max(peak,car.stuck)
    }
    if(trace&&i%60===0){
      const summary=life.cars.filter(c=>c.transit).map(c=>[
        c.routeNumber,Math.round(c.at),Math.round(c.x),Math.round(c.z),c.speed.toFixed(2),c.next.name,c.doorsOpen?c.stopName:'',Math.round(c.stuck),c.redHold||false])
      console.log('watch',elapsed,life.waitPrompt(),JSON.stringify(summary))
    }
    if(life.cars.some(c=>c!==car&&c.transit&&c.doorsOpen&&gap(c,p)<9))other++
    const bus=life.nearTransit(p)
    if(!bus)continue
    const right=serving(bus,life.requested)&&bus.line===line&&bus.lastPlatform===stop
    if(!right||life.board(p)!==bus||life.requested)return {...info,result:'wrong'}
    return {...info,result:conflicts?'conflict':'ok',seconds:+elapsed.toFixed(2),
      same:first===bus,other:other>0,peak:+peak.toFixed(2),conflicts,forecast}
  }
  const c=incoming(life,life.requested)
  const nearby=c&&[...life.cars,...life.people].filter(o=>o!==c&&gap(o,c)<10).map(o=>[
    o.parked?'park':o.transit?o.routeNumber:o.gesture?o.scooter?.model||'walk':o.model||o.variant,
    +o.x.toFixed(2),+o.z.toFixed(2),+o.speed.toFixed(2)])
  return {...info,result:waitAt===null?'never':'timeout',peak,waitAt,conflicts,
    where:c&&[c.x,c.z,c.yaw,c.at,c.redHold,c.bendHold,c.stuck],nearby}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const options={}
  for(const arg of process.argv.slice(2)){
    const [key,value]=arg.replace('--','').split('=')
    options[key]=value==null?true:key==='only'||key==='ref'?value:+value
  }
  let index=0
  const results=[]
  for(const line of publicLines)for(const stop of line.stops){
    const key=publicLines.indexOf(line)+'/'+line.stops.indexOf(stop)
    if(options.only&&!options.only.split(',').includes(key))continue
    if(options.ref&&line.ref!==options.ref)continue
    if(index++%(options.stride||1))continue
    const item=tryBoard(world,line,stop,options)
    console.log(JSON.stringify(item))
    results.push(item)
  }
  const elapsed=results.filter(r=>r.seconds!=null).map(r=>r.seconds).sort((a,b)=>a-b)
  const count=fn=>results.filter(fn).length
  const median=sorted=>sorted.length?
    +((sorted[(sorted.length-1)>>1]+sorted[sorted.length>>1])*.5).toFixed(2):undefined
  const errors=results.filter(r=>r.seconds!=null&&r.forecast!=null)
    .map(r=>Math.abs(r.seconds-r.forecast)).sort((a,b)=>a-b)
  const top=results.filter(r=>r.result!=='ok').map(r=>r.key)
  console.log('summary',JSON.stringify({platforms:results.length,passed:count(r=>r.result==='ok'),first:count(r=>r.same),
    alternate:count(r=>r.other),median:median(elapsed),p95:elapsed[Math.ceil(elapsed.length*.95)-1],
    max:elapsed.at(-1),estimated:errors.length,medianError:median(errors),failures:top}))
  if(!results.length||top.length)process.exitCode=1
}
