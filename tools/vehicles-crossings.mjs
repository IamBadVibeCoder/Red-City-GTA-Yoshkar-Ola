// Fixed fixtures, real stop approaches and the campaign drop-off, at 30 Hz.
// These are CPU measurements. A gameplay camera is not rendered.
import {Fixtures} from '../src/destruction.js'
import {World} from '../src/geo/index.js'
import {Life,signalAt} from '../src/life/index.js'
import {besideRoad,updatePerson} from '../src/life/people.js'
import {fromStop,toStop} from '../src/life/foot-trips.js'
import {gap,insideCar,point} from '../src/life/math.js'
import {readFileSync} from 'node:fs'

const args=process.argv.slice(2)
const command=(name,value)=>args.find(n=>n.startsWith('--'+name+'='))?.split('=')[1]??value
const quality=Number(command('q',0)),detail=args.includes('--detail'),dt=1/30
const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url)))),fx=new Fixtures(world)
const life=new Life(world,{quality,fixture:(x,z,r)=>fx.at(x,z,r)})
const off={x:10000,z:12000,hidden:true}
const timings=[],cycle=[]
const profile=values=>{
  values.sort((a,b)=>a-b)
  return [0.5,.95,.99,.999999].map(f=>+(values[Math.floor(values.length*f)]||0).toFixed(4))
}
function newStudy(model){
  return {model,count:0,arrived:0,interrupted:0,timeout:0,marked:0,regulated:0,entered:0,moving:0,
    violations:0,barriers:0,overlap:0,jumps:0,peakWait:0}
}
function record(stats,n){
  stats.count++
  return {x:n.x,z:n.z,stats}
}
function trace(row,n,g){
  const at=n.crossing
  const s=row.stats
  if(gap(row,n)>.19&&!row.jump){s.jumps++;row.jump=true}
  row.x=n.x
  row.z=n.z
  if(at){
    if(!row.mark){
      row.mark=at
      s.marked++
      if(at.zebra.signal)s.regulated++
    }
    if(at.phase===1){
      s.peakWait=Math.max(s.peakWait,+(g.time-at.waiting).toFixed(3))
    }
    if(at.phase===2&&!row.moving){
      s.entered++
      if(at.zebra.signal&&signalAt(g.time,at.zebra.signal,at.zebra.yaw)!=='red')s.violations++
      row.moving=true
    }
  }
  if(n.speed>0)s.moving++
  if(!row.hit&&(world.blocked(n.x,n.z,.18)||fx.at(n.x,n.z,.165))){
    s.barriers++
    row.hit=true
    if(detail)console.log(JSON.stringify({barrier:fx.at(n.x,n.z,.165)?.kind||'wall',
      x:n.x,z:n.z,phase:at?.phase,at:at?.waiting,footway:at?.footway,ground:n.ground}))
  }
  if(!row.struck&&g.cars.some(c=>insideCar(n,c,.18))){s.overlap++;row.struck=true}
}

function dryTrip(stats,n,station){
  const job=n.errand,row=record(stats,n)
  life.people=[n]
  for(let i=0;i<30*115&&n.errand;i++){
    life.time+=dt
    updatePerson(life,n,off,dt)
    trace(row,n,life)
  }
  if(gap(n,job.target)<.72&&n.rest>life.time)stats.arrived++
  else{
    if(n.errand)stats.timeout++
    else stats.interrupted++
    if(detail)console.log(JSON.stringify({direction:stats.model,station,actor:[n.x,n.z],goal:job.target,remaining:gap(n,job.target),
      zebra:job.zebra&&[job.zebra.zebra.x,job.zebra.zebra.z,job.zebra.phase]}))
  }
}

function plans(){
  const from=newStudy('platform'),to=newStudy('business')
  let within=0,safe=0
  for(const stop of world.stops){
    const q=world.nearest(stop.x,stop.z,15,r=>r.r.drive&&r.r.type!=='service')
    if(!q||!world.near(stop.x,stop.z,68,'doors').some(o=>o.tenants?.length&&gap(o,stop)<68))continue
    within++
    const side=Math.sign((stop.z-q.z)*q.s.dx-(stop.x-q.x)*q.s.dz)
    const at=point(q.s,q.t,side*(q.s.r.width*.5+.65))
    fx.refresh(at)
    if(world.blocked(at.x,at.z,.32)||fx.at(at.x,at.z,.32))continue
    safe++
    life.people=[]
    const n=Object.assign(besideRoad(life,at,9),at)
    const t0=performance.now()
    const planned=fromStop(life,n)
    timings.push(performance.now()-t0)
    if(!planned)continue
    const a=n.errand.target
    const station=[stop.name,stop.x,stop.z]
    dryTrip(from,n,station)
    life.people=[]
    const p=Object.assign(besideRoad(life,a,6),a)
    const t1=performance.now()
    const back=toStop(life,p)
    timings.push(performance.now()-t1)
    if(back)dryTrip(to,p,station)
  }
  console.log(JSON.stringify({within,safe,planMs:profile(timings),from,to}))
  if(from.violations||from.overlap||from.barriers||to.violations||to.overlap||to.barriers)process.exitCode=1
}

function ambient(){
  const spots=[[91.7,-1321.8],[-1019.9,-352.8],[2919.4,-271.8],[-714.7,65],
    [428.8,-54.1],[-2350.6,311.1],[-483.6,1291.1],[1485.6,816],[-1194.1,-1316.3],[702,-586.5]]
  const activity=newStudy('local')
  let from=0,to=0,wait=0,visits=0,total=0
  const active=new Map(),assignments=new Map()
  const seconds=Number(command('duration',72))
  for(const [x,z] of spots){
    life.cars.length=0
    life.time=0
    life.reset()
    const p={...world.safe(x+4.4,z+6.5),yaw:Math.atan2(-4.4,6.5),speed:0}
    fx.refresh(p)
    for(let i=0;i<seconds*30;i++){
      const scan=!(life.nextFoot>life.time+dt)
      const t0=performance.now()
      life.update(dt,p)
      const elapsed=performance.now()-t0
      cycle.push(elapsed)
      total+=elapsed
      if(scan)timings.push(elapsed)
      for(const n of life.people){
        if(n.errand&&!assignments.has(n)){
          const route=n.errand
          assignments.set(n,route)
          if(route.toStop)to++;else from++
        }
        if(!n.crossing)continue
        if(!active.has(n))active.set(n,record(activity,n))
        trace(active.get(n),n,life)
      }
      for(const [n,row] of active)if(!life.people.includes(n)||!n.crossing){
        if(row.mark?.phase===3)activity.arrived++
        else{
          activity.interrupted++
          if(detail)console.log(JSON.stringify({kind:'crosswalk',x,z,phase:row.mark.phase,
            at:[row.x,row.z],wait:life.time-(row.mark.waiting||life.time),
            present:life.people.includes(n),zebra:[row.mark.zebra.x,row.mark.zebra.z],
            cars:life.cars.filter(c=>gap(c,row.mark.zebra)<12).map(c=>[c.variant,c.speed,c.x,c.z])}))
        }
        active.delete(n)
      }
      for(const [n,plan] of assignments)if(!life.people.includes(n)||!n.errand){
        if(gap(n,plan.target)<.72&&n.rest>life.time){
          if(plan.toStop)wait++
          else visits++
        }else if(detail)console.log(JSON.stringify({kind:'trip',x,z,at:[n.x,n.z],goal:plan.target,
          toStop:plan.toStop,present:life.people.includes(n),elapsed:life.time-plan.since}))
        assignments.delete(n)
      }
    }
    active.clear();assignments.clear()
  }
  console.log(JSON.stringify({quality,seconds,spots:spots.length,steps:cycle.length,meanMs:total/cycle.length,
    stepMs:profile(cycle),scanningMs:profile(timings),from,to,wait,visits,activity}))
  if(activity.violations||activity.jumps)process.exitCode=1
}

async function wedding(){
  const {Run}=await import('../src/run.js')
  const {fareScenes}=await import('./vehicles-boardings.mjs')
  const setup=fareScenes().find(n=>n.id==='d41-g3')
  const stats=newStudy('d41')
  for(let start=0;start<32;start++){
    const g=new Run({world,mobile:!quality,settings:{quality,aim:true,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(false,{story:structuredClone(setup.data)})
    g.life.time=start
    g.step(dt,{})
    const m=g.life.meeting,n=m.person
    const row=record(stats,n)
    g.ride()
    fx.refresh(n)
    let offset=0,i=0
    for(;i<60*30;i++){
      g.step(dt,{})
      trace(row,n,g.life)
      if(n.crossing?.phase===2){
        const x=n.crossing.zebra
        offset=Math.max(offset,Math.abs((n.x-x.x)*x.s.dx+(n.z-x.z)*x.s.dz))
      }
      if(gap(n,m.target)<.33)break
    }
    if(i===60*30)stats.timeout++
    else if(!row.moving)stats.interrupted++
    else stats.arrived++
    if(detail)console.log(JSON.stringify({start,duration:i/30,offset,x:n.x,z:n.z,crossed:row.moving}))
  }
  console.log(JSON.stringify({quality,stats}))
  if(stats.arrived!==32||stats.violations||stats.overlap||stats.barriers||stats.jumps)process.exitCode=1
}

if(args.includes('--ambient'))ambient()
else if(args.includes('--wedding'))await wedding()
else plans()
