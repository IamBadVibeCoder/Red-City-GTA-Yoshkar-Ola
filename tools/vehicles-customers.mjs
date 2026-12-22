// Sweep the dispatch kerbs in both directions. Count real approaches,
// no-shows and obstacles separately. Keep the standing actor as ground truth.
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {canFit} from '../src/life/traffic.js'
import {insideCar,gap,sin,cos} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}
import stops from '../src/cab-stops.json' with {type:'json'}

const arg=(key,alt)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]??alt
const traffic=process.argv.includes('--traffic'),detail=process.argv.includes('--detail')
const quality=+arg('q',0),rain=+arg('rain',0),start=+arg('start',0),stride=+arg('stride',1)
const world=new World(map),fixtures=new Fixtures(world),dt=1/30
function trial(i,shift,reverse){
  const goal=stops[i],variant=i%24
  const p={x:goal.x+sin(goal.yaw)*shift,z:goal.z-cos(goal.yaw)*shift,
    yaw:goal.yaw+(reverse?Math.PI:0),speed:0,hp:100}
  fixtures.refresh(p)
  const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  Object.assign(life,{rain,player:p,minutes:985})
  const c={...p,variant:0,cab:true,owned:true,driven:true}
  p.car=c
  const record={i,shift,reverse,name:goal.name}
  const out=status=>({...record,status})
  if(!canFit(world,c,c,c.yaw))return out('car')
  life.cars.push(c)
  if(!traffic)life.refreshAt=Infinity
  else new Parking().update(life,p,localModel)
  const n=life.customerAt(goal,variant)
  life.update(dt,p)
  if(!n)return out('missing')
  record.start=gap(n,c)
  if(!life.taxiStop(c,1,[variant]))return out('blocked')
  if(!n.ride||life.people.filter(t=>t.ride?.car===c).length!==1)return out('identity')
  record.key=n.ride.key
  record.arc=n.ride.path.length
  record.hold=c.waitForFares
  for(let f=0;f<300;f++){
    life.customerAt(null)
    const at={x:n.x,z:n.z}
    life.update(dt,p)
    record.t=(f+1)*dt
    if(life.customerLost)return out('lost')
    if(gap(n,at)>.18||insideCar(n,c,.25))return out('contact')
    if(n.embarked){
      if(life.people.includes(n)||c.pendingSeats||c.waitForFares||c.waitingPassengers)return out('seat')
      return out(record.late?'late':'ok')
    }
    if(!c.waitForFares)record.late??=record.t
  }
  return out('timeout')
}

for(const mode of arg('modes','0').split(',')){
  const all=[],count={}
  for(let i=start;i<stops.length;i+=stride){
    const t=trial(i,+mode.replace('r',''),mode.includes('r'))
    all.push(t)
    count[t.status]=(count[t.status]||0)+1
    if(detail||t.status!=='ok')console.log(JSON.stringify(t))
  }
  const times=all.filter(t=>t.status==='ok').map(t=>t.t).sort((a,b)=>a-b)
  console.log(JSON.stringify({summary:mode,traffic,quality,rain,count,t:[.5,.95,1].map(q=>times[Math.round(q*(times.length-1))])}))
}
