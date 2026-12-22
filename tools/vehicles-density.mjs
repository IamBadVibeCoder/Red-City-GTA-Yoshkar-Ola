// Fixed first-person observers near the densest active yard fences, and
// traffic controls in the city centre. Timings are local Node step costs,
// not frame times. --seconds=35 --q=0,2 --count=5
import {junction} from './vehicles-queue.mjs'
import {World} from '../src/geo/index.js'
import {localModel} from '../src/life/index.js'
import {distance2} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const args=Object.fromEntries(process.argv.slice(2).map(s=>s.replace(/^--/,'').split('=')))
const world=new World(map),dt=1/30,seconds=+(args.seconds??30)
// Optional main-thread CPU time is useful while unrelated rendering
// tasks share the host. Keep wall time visible to expose contention.
const measureCPU='cpu' in args
if(measureCPU&&!process.threadCpuUsage)throw Error('Use Node with process.threadCpuUsage for --cpu')
const rank=[]
for(let i=0;i<world.buildings.length;i+=11){
  const b=world.buildings[i]
  if(!b.plot?.home)continue
  let panels=0
  for(const p of world.near(b.x,b.z,142,'plotFence'))if(distance2(p,b)<142**2)panels++
  rank.push({b,panels})
}
rank.sort((a,b)=>b.panels-a.panels)
const places=[]
for(const {b} of rank){
  if(places.every(([x,z])=>distance2({x,z},b)>458**2))places.push([b.x,b.z,b.id])
  if(places.length===+(args.count??4))break
}
places.push([90,76,'pushkin'],[2436,-477,'uraeva'])

function percent(values){
  if(!values.length)return []
  values.sort((a,b)=>a-b)
  return [.5,.95,.99].map(q=>+values[Math.floor(values.length*q)].toFixed(4))
}
function run(site,quality,yards,frames=seconds/dt){
  const {id,life,fixtures,p,parking}=junction(world,site,{quality,minutes:997})
  if(!yards)life.nextYard=Infinity
  const samples=[],refresh=[],scans=[],residents=new Set()
  let threadMicros=0
  let people=0,traffic=0,first
  for(let i=0;i<frames;i++){
    const repopulate=life.refreshAt<=life.time+dt,scan=life.nextYard<=life.time+dt
    parking.update(life,p,localModel)
    const base=measureCPU?process.threadCpuUsage():null
    const start=performance.now()
    life.update(dt,p)
    const elapsed=performance.now()-start
    if(i>0&&base){
      const cost=process.threadCpuUsage(base)
      // Linux may report thread time in 1 ms increments. Accumulate
      // before dividing to resolve sub-millisecond main-thread work.
      threadMicros+=cost.user+cost.system
    }
    if(i===0)first=+elapsed.toFixed(3)
    else{
      samples.push(elapsed)
      if(repopulate)refresh.push(elapsed)
      if(repopulate&&scan)scans.push(elapsed)
    }
    for(const n of life.people)if(n.errand?.yard)residents.add(n)
    people=Math.max(people,life.people.length)
    traffic=Math.max(traffic,life.cars.length)
  }
  return {id,q:quality,yards,fixtures:fixtures.objects.size,residents:residents.size,
    people,traffic,first,step:percent(samples),cpuMean:measureCPU?+(threadMicros/1000/samples.length).toFixed(4):undefined,
    spawn:percent(refresh),scan:percent(scans)}
}

for(const q of (args.q??'0,2').split(',').map(Number)){
  run(places[0],q,true,420)
  const totals=[[],[]]
  for(let i=0;i<places.length;i++){
    for(const active of i%2?[1,0]:[0,1]){
      const r=run(places[i],q,!!active)
      totals[active].push(r)
      console.log(JSON.stringify(r))
    }
  }
  const average=(rows,key)=>[0,1,2].map(j=>
    +(rows.reduce((total,row)=>total+row[key][j],0)/rows.length).toFixed(4))
  for(const rows of totals)console.log(JSON.stringify({profile:q,active:rows[0].yards,
    residents:rows.reduce((a,r)=>a+r.residents,0),step:average(rows,'step'),
    cpuMean:measureCPU?+(rows.reduce((s,r)=>s+r.cpuMean,0)/rows.length).toFixed(4):undefined,
    spawn:average(rows,'spawn')}))
}
