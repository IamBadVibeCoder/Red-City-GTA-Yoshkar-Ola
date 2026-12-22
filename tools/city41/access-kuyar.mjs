// Pass a simulated through train in both directions while a 139-П is
// approaching OSM 702031879. Drive the bus with normal braking and steering.
import {pathToFileURL} from 'node:url'
import {Life} from '../../src/life/index.js'
import {Fixtures} from '../../src/destruction.js'
import {publicLines,wireAnchor,stepTransit} from '../../src/life/transit.js'
import {updateTrains,restoreTrain,trainImpact} from '../../src/life/trains.js'
import {service,measure} from './access-transit.mjs'

export function approaches(w){
  const q=w.sites.railCrossings.find(s=>s.osm===702031879)
  const i=publicLines.findIndex(l=>l.ref==='139-П')
  const rows=[]
  for(const s of publicLines[i].sections){
    const t=Math.max(0,Math.min(s.len,s.u*(q.x-s.x)+s.v*(q.z-s.z)))
    if(Math.hypot(s.x+t*s.u-q.x,s.z+t*s.v-q.z)>.1)continue
    if(rows.length&&Math.abs(rows.at(-1).at-s.start-t)<.1)continue
    rows.push({q,i,at:s.start+t,side:s.u*q.dx+s.v*q.dz>0?1:-1})
  }
  return rows
}

export function approach(w,row,{hz=30,dir=1,advance=56,kmh=36,trainSpeed=14,onset=true}={}){
  const {q,i,at,side}=row
  const fixtures=new Fixtures(w)
  const life=new Life(w,{quality:0,fixture:(...p)=>fixtures.at(...p)})
  life.minutes=648;life.day=0;life.time=15
  const dt=1/hz
  const train=life.trains.find(t=>t.route.through)
  const distance=onset?22.63+q.reach+Math.max(58,trainSpeed*9.1+15.3)-.1:116
  if(!restoreTrain(train,{dir,speed:trainSpeed,at:q.at-dir*distance}))throw Error('Missing approach')
  life.trains=[train]
  const car=service(i),start=at-advance,line=car.line
  const p=life.player={x:q.x,z:q.z,hidden:true,passenger:car}
  const spawn=wireAnchor(w,line,start),next=line.stops.find(s=>s.at>start)
  const s=line.sections.findLast(s=>s.start<=start)
  const offset=(spawn.x-s.x)*Math.cos(spawn.yaw)+(spawn.z-s.z)*Math.sin(spawn.yaw)
  Object.assign(car,spawn,{next,at:start,offset,targetOffset:offset,speed:kmh/3.6})
  life.cars.push(car)
  fixtures.refresh(car)
  const {h}=measure(car)
  let minFront=Infinity,atStop=Infinity,collisions=0,passed=false,waited=0,frames=0
  for(let t=0;t<45;t+=dt){
    frames++
    life.time+=dt
    updateTrains(life,p,dt)
    fixtures.senseLifts(dt,life)
    stepTransit(life,car,p,dt)
    const gap=((q.x-car.x)*q.dx+(q.z-car.z)*q.dz)*side
    const front=gap-h
    if(life.railSignals[q.index].active){
      minFront=Math.min(minFront,front)
      if(car.speed<.05){
        waited+=dt
        atStop=Math.min(atStop,front)
      }
    }
    if(trainImpact(life,car))collisions++
    if(gap< -h-13){passed=true;break}
  }
  const round=x=>Number.isFinite(x)?+x.toFixed(3):null
  return {hz,side,dir,advance,kmh,trainSpeed,onset,frames,passed,collisions,waited:round(waited),minFront:round(minFront),atStop:round(atStop)}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {w,store}=await import('./access-core.mjs')
  const results=[]
  for(const entry of approaches(w))for(const hz of [15,30,60])for(const dir of [-1,1])
    for(const kmh of [18,36,40])for(const trainSpeed of [10,14,21])
      for(const onset of [true,false])for(const advance of [14,22,32,49,61])results.push(approach(w,entry,{hz,dir,advance,kmh,trainSpeed,onset}))
  const crashes=results.filter(p=>!p.passed||p.collisions)
  const errors=results.filter(p=>p.advance>=32&&(!p.waited||p.minFront<7.7))
  const summary={runs:results.length,frames:results.reduce((a,b)=>a+b.frames,0),crashes:crashes.length,errors:errors.length,
    closestStop:Math.min(...results.filter(p=>p.advance>=32).map(p=>p.minFront))}
  console.log(summary,crashes.slice(0,2),errors.slice(0,2))
  store('kuyar',{summary,crashes,errors,results})
}
