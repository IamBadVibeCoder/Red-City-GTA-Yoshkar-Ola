import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {distance2} from '../src/life/math.js'
import {crossingLook,watching} from '../src/vehicles/road-watch.js'
import {carAttention} from '../src/vehicles/attention.js'
import {indicatorOn} from '../src/vehicles/flasher.js'
import {readFileSync} from 'node:fs'
import {junction,sites} from './vehicles-queue.mjs'
const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const quality=Number(process.argv[2]||0),seconds=Number(process.argv[3]||120)
const detail=process.argv.includes('--detail'),dt=1/30
const all={cars:0,stationary:0,door:0,mirror:0,merge:0,wave:0,feet:0,car:0,thanks:0,complete:0,siren:0,alert:0}
const samples=[]
const sidewalks=[[91.7,-1321.8],[-1019.9,-352.8],[2919.4,-271.8],[-714.7,65],
 [428.8,-54.1],[-2350.6,311.1],[-483.6,1291.1],[1485.6,816],[-1194.1,-1316.3],[702,-586.5],
 [2390,541],[2356,553],[-4494,-509],[-2371,-906],[-2863,-758],[2631,-637],[-5338,84],[1079,-345]]
for(const [x,z,id] of [...sites,...sidewalks]){
  const fixtures=new Fixtures(world)
  const {p,life:l,parking}=id?junction(world,[x,z,id],{quality}):{
    life:new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)}),
    p:{...world.safe(x+4.4,z+6.5),yaw:Math.atan2(-4.4,6.5),speed:0},parking:new Parking()}
  fixtures.refresh(p)
  l.minutes=995
  const visitors=new WeakMap()
  for(let i=0;i<30*seconds;i++){
    parking.update(l,p,localModel)
    l.update(dt,p)
    const begin=performance.now()
    for(const c of l.cars){
      if(c.uncrewed||c.parked||distance2(c,p)>34**2)continue
      let record=visitors.get(c)
      if(!record){record={n:{motorist:true},q:{}};all.cars++;visitors.set(c,record)}
      crossingLook(c,l,p,l.time)
      const focus=watching.get(c)
      carAttention(record.n,c,l.time,-1,0)
      carAttention(record.q,c,l.time,0,0)
      const event=k=>{
        all[k]++
        if(detail&&k!=='stationary')console.log(JSON.stringify({id:id||[x,z],k,t:i,c:[c.x,c.z,c.yaw],v:c.speed,
          target:focus?.lastWave?[focus.lastWave.x,focus.lastWave.z,focus.lastWave.speed]:null}))
      }
      if(c.wait>.24&&!record.still){event('stationary');record.still=true}
      if(c.merging&&!record.yielded){event('merge');record.yielded=true}
      if(c.thankFor>0){
        if(!record.flashes){event('thanks');record.flashes=0}
        const lit=indicatorOn(c,l.time)
        if(lit&&!record.lit){record.flashes++;if(record.flashes===2)event('complete')}
        record.lit=lit
      }
      if(record.n.waveThrough>.51&&!record.waving){
        event('wave')
        event(focus.lastWave.crossing?'feet':'car')
        if(c.speed>.53)throw new Error('wave in moving traffic')
      }
      record.waving=record.n.waveThrough>.51
      if(focus?.start!=null&&record.alert!==focus.start){
        event(focus.siren?'siren':'alert')
        record.alert=focus.start
      }
      if(Math.abs(record.n.leanTo)>.64&&c.parkingMove){
        const mode=c.parkingMove.phase==='stop'?'door':'mirror'
        if(!record[mode])event(mode)
        record[mode]=true
      }
    }
    samples.push(performance.now()-begin)
  }
}
samples.sort((a,b)=>a-b)
console.log(JSON.stringify({quality,seconds,frames:samples.length,...all,
  frameMs:[.5,.9,.99].map(k=>+samples[Math.floor(k*samples.length)].toFixed(4))}))
