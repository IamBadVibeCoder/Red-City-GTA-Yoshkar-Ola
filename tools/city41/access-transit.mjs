// Sweep the same five discs as life/transit.blocked, including dynamic gates.
// A route preview uses wireAnchor. A dispatched bus also has braking, inertia,
// dwell times and steering limits: test both at the recorded conflict sites.
import {pathToFileURL} from 'node:url'
import {Life} from '../../src/life/index.js'
import {publicLines,wireAnchor,shortBody,stepTransit} from '../../src/life/transit.js'
import {transitLength,transitWidth} from '../../src/life/transit-doors.js'
import {Fixtures} from '../../src/destruction.js'
import {moveLift} from '../../src/lift.js'
import cases from './access-transit-cases.json' with {type:'json'}
export {cases}

function axis(l,d){
  if(d<0)d+=l.length
  if(d>=l.length)d-=l.length
  const s=l.sections.findLast(q=>q.start<=d),t=d-s.start
  return {x:s.x+s.u*t,z:s.z+s.v*t}
}
export function service(i,midibus=false){
  const line=publicLines[i]
  return {line,variant:4,transit:true,hp:100,bus:line.bus,shortBus:shortBody({midibus},line),
    speed:8,routeNumber:line.ref,hold:0,riders:[],nextLook:0,stuck:0}
}
export function measure(c){
  const w=transitWidth(c)*.5,h=transitLength(c)*.5
  return {w,h,r:w-.085,H:h-1.06}
}
export function sweep(world,row,{preview=false,hz=30,t=15,speed=8,midibus=false,step=.1,margin=0,poses,full=false}={}){
  const [i,ref,id,start,end]=row
  const car=service(i,midibus),l=car.line
  if(l.ref!==ref)throw Error('Stale route: '+ref)
  const {r,H}=measure(car)
  const fixtures=new Fixtures(world)
  const life=new Life(world,{quality:0,fixture:(...p)=>fixtures.at(...p)})
  const p=life.player={x:0,z:0,hidden:true,passenger:car}
  life.minutes=648;life.day=0;life.time=t
  const a=full?0:start-41,b=full?l.length:end+23
  const spawn=wireAnchor(world,l,a),A=axis(l,a-3.04),B=axis(l,a+3.04)
  const offset=(spawn.x-(A.x+B.x)*.5)*Math.cos(spawn.yaw)+(spawn.z-(A.z+B.z)*.5)*Math.sin(spawn.yaw)
  const next=l.stops.find(q=>q.at>a+.01)||l.stops[0]
  Object.assign(car,spawn,{next,at:a,offset,targetOffset:offset,speed})
  life.cars.push(car)
  const dt=preview?step/speed:1/hz
  const hits=[],lifts={},arrivals=[],limit=full?450:125
  let frames=0,n=0,stamp=life.time,anchor=car.at,rolled=false
  fixtures.refresh(car)
  while(car.at<b&&!rolled){
    const old=car.at,wasOpen=car.doorsOpen
    life.time+=dt
    if(preview)Object.assign(car,wireAnchor(world,l,a+(frames+1)*step),{at:a+(frames+1)*step})
    else stepTransit(life,car,p,dt)
    if(car.doorsOpen&&!wasOpen&&car.lastPlatform){
      arrivals.push([l.stops.indexOf(car.lastPlatform),car.x,car.z,car.yaw,car.offset])
    }
    rolled=car.at<old
    if(car.at-anchor>4){stamp=life.time;anchor=car.at}
    if(life.time-stamp>limit)break
    frames++
    fixtures.refresh(car)
    for(const o of fixtures.lifts){
      moveLift(o,dt,life)
      if(Math.hypot(car.x-o.x,car.z-o.z)<2)lifts[o.id]=Math.max(lifts[o.id]||0,o.lift)
    }
    if(car.at===old)continue
    n++
    const u=Math.sin(car.yaw),v=Math.cos(car.yaw)
    poses?.push({x:car.x,z:car.z,u,v,at:car.at,offset:car.offset})
    for(let k=-2;k<=2;k++){
      const x=car.x+k*H*.5*u,z=car.z-k*H*.5*v
      const o=fixtures.at(x,z,r+margin)
      if(!o)continue
      const q=hits.at(-1),at=+car.at.toFixed(3)
      if(q?.id===o.id&&at<q.to+1)q.to=at
      else hits.push({id:o.id,at,to:at,offset:+car.offset.toFixed(2),lift:o.lift,k})
      break
    }
  }
  return {i,ref,id,n,frames,complete:car.at>=b||rolled,at:+car.at.toFixed(2),lifts,hits,arrivals}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const {World}=await import('../../src/geo/index.js')
  const {readFileSync,writeFileSync,mkdirSync}=await import('node:fs')
  const w=new World(JSON.parse(readFileSync(new URL('../../public/data/world.json',import.meta.url))),{consume:true})
  const arg=(key,def)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.split('=')[1]||def
  const full=process.argv.includes('--full'),preview=process.argv.includes('--preview')
  const rows=full?publicLines.map((l,i)=>[i,l.ref]):cases
  const folder=new URL('../../../red-city-qa/city41/access/',import.meta.url)
  mkdirSync(folder,{recursive:true})
  const results=[]
  for(const row of rows){
    if(+arg('from',0)>row[0]||+arg('to',100)<row[0])continue
    const report=sweep(w,row,{full,preview,hz:+arg('hz',30),margin:+arg('margin',0)})
    results.push(report)
    console.log(report.i,report.ref,report.n,report.frames,report.complete?'ok':'STUCK@'+report.at,report.hits.length,report.hits.map(q=>q.id).join('/'))
    writeFileSync(new URL(arg('save','transit')+'.json',folder),JSON.stringify(results,null,2))
  }
}
