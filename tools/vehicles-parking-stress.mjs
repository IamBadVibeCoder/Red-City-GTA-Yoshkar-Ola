import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {collision,canFit} from '../src/life/traffic.js'
import {gap,insideCar} from '../src/life/math.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const sites=[[2390,541],[2356,553],[-4494,-509],[-2371,-906],[-2863,-758],[2631,-637],[-5338,84],[1079,-345]]
const frames=Math.round(30*Number(process.argv[2]||45))
const moving=!process.argv.includes('--static')

for(const quality of [0,1,2]){
  const ms=[]
  const summary={quality,moving,started:0,maxConcurrent:0,parked:0,departed:0,aborted:0,ongoing:0,blocked:0,
    collisions:0,pedestrians:0,duplicates:0,teleports:0}
  for(const [x,z] of sites){
    const fixtures=new Fixtures(world),p={x,z,yaw:0,speed:0},parking=new Parking()
    fixtures.refresh(p)
    const l=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    l.rain=x<0?1:0
    const active=new Map()
    // End the measurement at the requested time, then give already
    // admitted drivers up to 45 seconds to complete their manoeuvre.
    for(let i=0;i<frames+45*30&&(i<frames||active.size);i++){
      const before=performance.now()
      parking.update(l,p,localModel)
      if(!moving||i>=frames)l.lotNext=Infinity
      l.update(1/30,p)
      if(i&&i<frames)ms.push(performance.now()-before)
      summary.maxConcurrent=Math.max(summary.maxConcurrent,l.lotJobs.length)
      for(const j of l.lotJobs){
        const c=j.car,prev=active.get(j)
        if(!prev)summary.started++
        else if(gap(prev,c)>.23)summary.teleports++
        active.set(j,{x:c.x,z:c.z})
        if(!canFit(world,c,c,c.yaw))summary.blocked++
        if(l.cars.some(q=>q!==c&&collision(c,c,c.yaw,q)))summary.collisions++
        if(l.people.some(n=>n.hp>0&&n.gesture!=='down'&&insideCar(n,c,.22)))summary.pedestrians++
        if(c.slot!=null||parking.items.get(j.key)||l.cars.filter(v=>v===c).length!==1)summary.duplicates++
      }
      for(const j of active.keys())if(!l.lotJobs.includes(j)){
        if(j.arrival&&j.car.slot!=null&&j.ride?.done==='walk')summary.parked++
        else if(!j.arrival&&j.car.route&&j.ride?.done==='seated')summary.departed++
        else {
          summary.aborted++
          if(process.env.DETAIL)console.error(JSON.stringify({quality,x,z,arrival:j.arrival,
            phase:j.phase,walk:j.ride?.done,retry:!!j.retry,wait:j.wait,parked:j.car.parked}))
        }
        active.delete(j)
      }
    }
    summary.ongoing+=active.size
  }
  ms.sort((a,b)=>a-b)
  const pct=t=>+ms[Math.floor(ms.length*t)].toFixed(3)
  console.log(JSON.stringify({...summary,frames:ms.length,median:pct(.5),p99:pct(.99),p999:pct(.999)}))
  if(summary.collisions||summary.pedestrians||summary.teleports||summary.duplicates||summary.blocked||summary.ongoing)process.exitCode=1
}
