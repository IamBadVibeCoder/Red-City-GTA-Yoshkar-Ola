import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {driveable,drive,makeCar,canFit,collision} from '../src/life/traffic.js'
import {gap,distance2} from '../src/life/math.js'
import {crossingLook,watching} from '../src/vehicles/road-watch.js'
import {indicatorOn,bothIndicators} from '../src/vehicles/flasher.js'
import {readFileSync} from 'node:fs'

// Start one driver in a queue on a through road and another easing out
// from the adjacent side road. Let the road graph choose both turns.
// Test only the cases in which the cars use the same outbound lane.
const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
export function* merges(w){
  for(const s of w.segments){
    if(!driveable(s)||s.len<18||s.r.width<4.2||s.r.width>8||
       !['service','residential','living_street'].includes(s.r.type))continue
    for(const dir of s.r.oneway?[1]:[1,-1]){
      const node=dir>0?s.b:s.a
      if(node.links.length<3||(!node.x&&!node.z))continue
      const u=s.dx*dir,v=s.dz*dir
      let arrive,depart
      for(const q of node.links){
        if(q===s||!driveable(q)||q.len<25||q.r.width<5.4||q.r.width>8.5||
           !['residential','tertiary','secondary','primary'].includes(q.r.type))continue
        const d=q.a===node?1:-1
        const right=(u*q.dz-v*q.dx)*d
        if(right>.958&&(!q.r.oneway||d>0))depart={q,d}
        if(right<-.958&&(!q.r.oneway||d<0))arrive={q,d:-d}
      }
      if(!arrive||!depart||s.r.type==='residential'&&depart.q.r.type==='residential')continue
      if(['lights','crossings','stops'].some(key=>
        w.near(node.x,node.z,19,key).some(a=>distance2(a,node)<18**2)))continue
      yield {s,dir,node,arrive,depart}
    }
  }
}

function trial(world,{s,dir,node,arrive,depart},seed,noise){
  const dt=1/30,fixtures=new Fixtures(world),p={x:node.x,z:node.z,yaw:0,hidden:true}
  fixtures.refresh(p)
  const l=new Life(world,{quality:1,fixture:(x,z,r)=>fixtures.at(x,z,r),seed})
  Object.assign(l,{player:p,rain:noise?.87:0,time:1.074})
  const c=makeCar(l,s,dir<0?8.21:s.len-8.21,dir,seed%2)
  const a=arrive.q
  const b=makeCar(l,a,arrive.d<0?9.72:a.len-9.72,arrive.d,1)
  Object.assign(b,{speed:0,wait:.72,brake:true})
  c.speed=1.1
  if(!canFit(world,b,b,b.yaw)||!canFit(world,c,c,c.yaw)||collision(b,b,b.yaw,c))return null
  l.cars.push(b,c)
  // Establish the queued driver's actual route first.
  drive(l,b,p,dt)
  if(b.route?.s!==depart.q)return null
  drive(l,c,p,dt)
  if(c.route?.s!==depart.q)return null
  let wave=false,thanks=0,lit=false,contact=0,halt=0,passed=false,yielded=false
  for(let i=0;i<30*10;i++){
    l.time+=dt
    drive(l,c,p,dt)
    drive(l,b,p,dt)
    crossingLook(b,l,p,l.time)
    if(c.merging)yielded=true
    if(watching.get(b)?.lastWave===c)wave=true
    if(c.thankFor>0){
      const on=bothIndicators(c)&&indicatorOn(c,l.time)
      if(!lit&&on)thanks++
      lit=on
    }
    const progress=q=>((q.x-node.x)*depart.q.dx+(q.z-node.z)*depart.q.dz)*depart.d
    if(progress(c)>11&&progress(b)>3)passed=true
    if(collision(b,b,b.yaw,c))contact++
    if(b.speed<.17&&c.speed<.17)halt++
    if(passed&&!c.thankFor)break
  }
  return {s:s.id,a:a.id,q:depart.q.id,x:node.x,z:node.z,seed,wave,yielded,thanks,passed,contact,halt}
}

// Independently exercise the courtesy interaction with an occupied
// private car before the user presses the accelerator. No scripted
// input is given to that car during a check.
function playerTrial(world,{s,dir,node,arrive,depart},seed){
  const dt=1/30,fixtures=new Fixtures(world),p={x:node.x,z:node.z,yaw:0}
  fixtures.refresh(p)
  const l=new Life(world,{quality:1,fixture:(x,z,r)=>fixtures.at(x,z,r),seed})
  Object.assign(l,{player:p,time:.472})
  const c=makeCar(l,s,dir<0?6.7:s.len-6.7,dir,0)
  Object.assign(c,{driven:true,turn:1,owned:true,speed:0})
  Object.assign(p,{car:c,x:c.x,z:c.z,yaw:c.yaw})
  const a=arrive.q,b=makeCar(l,a,arrive.d<0?10.32:a.len-10.32,arrive.d,1)
  Object.assign(b,{speed:2.73,wait:0,brake:false})
  if(!canFit(world,b,b,b.yaw)||!canFit(world,c,c,c.yaw)||collision(b,b,b.yaw,c))return null
  l.cars.push(b,c)
  drive(l,b,p,dt)
  if(b.route?.s!==depart.q)return null
  let wave=false,contact=0,halt=0,delay=0,passed=false,moved=false,brake=0
  for(let i=0;i<30*10;i++){
    const v=b.speed
    l.time+=dt
    drive(l,c,p,dt)
    drive(l,b,p,dt)
    brake=Math.max(brake,(v-b.speed)/dt)
    crossingLook(b,l,p,l.time)
    if(watching.get(b)?.lastWave===c)wave=true
    if(b.speed<.17)halt++
    if(b.speed<.17&&i>104)delay++
    if(collision(b,b,b.yaw,c))contact++
    if(c.x!==p.x||c.z!==p.z||c.yaw!==p.yaw||c.speed!==0||c.turn!==1)moved=true
    if(((b.x-node.x)*depart.q.dx+(b.z-node.z)*depart.q.dz)*depart.d>5){
      passed=true;break
    }
  }
  return {s:s.id,a:a.id,q:depart.q.id,x:node.x,z:node.z,seed,wave,yielded:!!b.letUntil,
    thanks:0,passed,contact,halt,delay,moved,brake:+brake.toFixed(2)}
}
const player=process.argv.includes('--driver')
const total={cases:0,waves:0,promises:0,flashes:0,passed:0,contact:0,partial:0,delays:0,changedInput:0,hard:0}
for(const option of merges(world)){
  for(let i=0;i<7;i++){
    const seed=2937*option.s.id+1387*i
    const r=player?playerTrial(world,option,seed):trial(world,option,seed,option.s.id%2)
    if(!r)continue
    total.cases++
    if(r.wave)total.waves++
    if(r.yielded)total.promises++
    if(r.thanks===2)total.flashes++
    if(![0,2].includes(r.thanks))total.partial++
    if(r.passed)total.passed++
    if(r.contact)total.contact++
    if(player?r.delay>18:r.halt>45)total.delays++
    if(r.moved)total.changedInput++
    if(r.yielded&&r.brake>4.5)total.hard++
    if(process.argv.includes('--detail'))console.log(JSON.stringify(r))
    break
  }
  if(total.cases>=Number(process.argv[2]||80))break
}
console.log(JSON.stringify(total))
if(total.contact||total.partial||!total.cases||!total.waves||!player&&!total.flashes||total.changedInput)process.exitCode=1
