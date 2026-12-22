import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { gap, yawTo, insideCar } from '../src/life/math.js'
import { besideRoad } from '../src/life/people.js'
import { assignVehicle } from '../src/life/response.js'
import { canEnter, makeView } from '../src/life/streaming.js'
import { collision, canFit } from '../src/life/traffic.js'
import { matchDeck } from '../src/vehicles/deck.js'

const rounded=x=>Math.round(x*1000)/1000
const approach=(b,dir)=>dir>0?-b.first:b.length+b.last
const yaws=(b,dir)=>Math.atan2(b.c*dir,-b.s*dir)
const marker=(b,dir,p)=>rounded(dir*((p.x-b.x0)*b.c+(p.z-b.z0)*b.s-approach(b,dir)))
const names=['side','onFoot','stopped','moving','return','radio','driver','search']

// Rehearse both directions on each span, retaining the actual narrow
// stairs, railings, quay and traffic network. The moving target follows
// the centre of the unobstructed deck at a measured 8.6 metres/second.
export function bridgeTrial(world,b,dir,mode,{traffic=false,quality=0,rain=0,debug=false,seed=4837}={}){
  const radio=mode==='radio'||mode==='driver'
  const moving=mode==='moving',foot=['onFoot','side','return','radio'].includes(mode)
  const base=approach(b,dir)
  const run=b.length+b.first+b.last
  const at=(d,v=0)=>b.at(base+d*dir,v*dir)
  const yaw=yaws(b,dir)
  const origin=at(-12)
  const start=mode==='side'?22:moving?17:radio?run*.5:Math.min(54,run*.42)
  const p={...at(start),yaw,speed:moving?8.6:0,hp:100,armed:false}
  p.ground=world.floor(p.x,p.z)
  const life=new Life(world,{quality,seed,damage:d=>p.hp-=d})
  life.cameraYaw=yaw
  life.rain=rain
  if(!traffic)life.refreshAt=Infinity
  if(!foot){
    p.car={...p,variant:0,hp:100,driven:true,owned:true,cab:true}
    life.cars.push(p.car)
    matchDeck(world,p.car)
  }
  if(mode==='return')p.hidden=true
  life.player=p
  if(traffic)life.update(1/30,p)
  life.report('mission',p,2)
  if(!radio)life.dispatchAt=Infinity
  let c,n
  if(!radio&&mode!=='side'){
    c=assignVehicle(life,{...origin,yaw,speed:5.4,hp:100,siren:true},0)
    life.cars.push(c)
  }
  if(mode==='return'||mode==='side'){
    const q=at(mode==='return'?25:(b.id===4557&&dir>0?-29:-18),mode==='return'?1:9)
    n=Object.assign(besideRoad(life,q,2,true),q,{yaw:yawTo(q,p),ground:world.floor(q.x,q.z),rank:0})
    life.people.push(n)
    if(c){
      c.uncrewed=c.parked=true
      c.speed=0
      n.key=0
      n.returning=true
      n.patrol=c
    }
  }
  let seen=0,arrival=0,arrest=0,contact=0,near=999,highest=0
  let invalid=0,overlap=0,pop=0,above=0,jump=0,noEyes=0
  let highestError=0,angleError=0,carSteps=0,walkSteps=0,dispatched=0
  const dt=1/30,known=new Set(life.cars.concat(life.people))
  const previous=new Map()
  const ticks=[]
  let distance=start
  for(let i=0;i<30*58;i++){
    if(moving&&distance<run-13){
      distance=Math.min(run-13,distance+dt*8.6)
      const q=at(distance)
      if(!life.cars.some(a=>a!==p.car&&collision(p.car,q,yaw,a)))Object.assign(p.car,q)
      else distance=run-13
      matchDeck(world,p.car)
      Object.assign(p,{x:p.car.x,z:p.car.z,ground:p.car.ground})
      if(distance>=run-13)p.speed=p.car.speed=0
    }
    if(mode==='search'&&i===101)p.hidden=true
    const t=performance.now()
    life.update(dt,p)
    ticks.push(performance.now()-t)
    if(life.seen&&!seen)seen=life.time
    if(life.seen&&p.hidden)noEyes++
    if(life.arrest>0&&!contact)contact=life.time
    if(life.arrest>=1)arrest=life.time
    const crew=life.cars.filter(c=>c.police&&!c.borrowed)
    const actors=life.people.filter(n=>n.police)
    dispatched=Math.max(dispatched,crew.length+actors.length)
    for(const a of [...crew,...actors]){
      if(!known.has(a)){
        known.add(a)
        if(!a.patrol&&!canEnter(makeView(life,p,false),a,actors.includes(a)))pop++
      }
      const prev=previous.get(a)
      if(prev)jump=Math.max(jump,gap(prev,a))
      previous.set(a,{x:a.x,z:a.z})
      near=Math.min(near,gap(a,p))
      highest=Math.max(highest,a.ground||0)
    }
    for(const a of actors){
      if(a.ground>.02)walkSteps++
      const floor=world.floor(a.x,a.z,a.ground)
      above=Math.max(above,Math.abs((a.ground||0)-floor))
      if(world.blocked(a.x,a.z,.3,a.ground))invalid++
      if(life.cars.some(q=>insideCar(a,q,.27)))overlap++
    }
    for(const car of crew){
      const ref={x:car.x,z:car.z,yaw:car.yaw,variant:car.variant,model:car.model}
      matchDeck(world,ref)
      if(ref.ground>.02)carSteps++
      highestError=Math.max(highestError,Math.abs((car.ground||0)-(ref.ground||0)))
      angleError=Math.max(angleError,Math.abs((car.grade||0)-(ref.grade||0)))
      if(!canFit(world,car,car,car.yaw))invalid++
      if(life.cars.some(q=>car!==q&&collision(car,car,car.yaw,q)))overlap++
    }
    if(debug&&!(i%60)){
      const stamp=a=>[marker(b,dir,a),rounded(dir*((a.z-b.z0)*b.c-(a.x-b.x0)*b.s)),rounded(a.speed),rounded(a.ground||0),rounded(a.yaw)]
      console.error(JSON.stringify([b.name,dir,mode,rounded(life.time),!!life.seen,rounded(life.search),stamp(p),crew.map(stamp),actors.map(stamp)]))
    }
    if(!arrival&&actors.some(a=>gap(a,p)<8))arrival=life.time
    if(mode==='return'&&n.boarded||arrest||!life.wanted)break
  }
  ticks.sort((a,b)=>a-b)
  return {bridge:b.id,dir,mode,seen:rounded(seen),arrival:rounded(arrival),contact:rounded(contact),arrest:rounded(arrest),
    end:rounded(life.time),near:rounded(near),highest:rounded(highest),carSteps,walkSteps,dispatched,invalid,overlap,pop,noEyes,
    jump:rounded(jump),above:rounded(above),height:rounded(highestError),grade:rounded(angleError),p99:rounded(ticks[Math.floor(ticks.length*.99)]),
    outcome:arrest?'arrest':n?.boarded?'aboard':!life.wanted?'escaped':'waiting'}
}

if(import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=process.argv.slice(2)
  const val=k=>args.find(a=>a.startsWith('--'+k+'='))?.split('=')[1]
  const opts={traffic:args.includes('--traffic'),rain:+val('rain')||0,debug:args.includes('--debug'),quality:+val('q')||0}
  const world=new World(JSON.parse(readFileSync('public/data/world.json')))
  for(const mode of names){
    if(val('mode')&&!val('mode').split(',').includes(mode))continue
    for(const b of world.sites.riverBridges){
      if(!b.walk||val('id')&&b.id!==+val('id'))continue
      for(const dir of [1,-1]){
        if(val('dir')&&dir!==+val('dir'))continue
        console.log(JSON.stringify(bridgeTrial(world,b,dir,mode,opts)))
      }
    }
  }
}
