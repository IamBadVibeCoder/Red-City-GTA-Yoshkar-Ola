// Exercise actual Run stop transitions using the authored passenger
// rosters, the city street widths, parked cars, moving traffic and fixtures.
// The preceding journey is deliberately skipped at each checkpoint.
import {pathToFileURL} from 'node:url'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Campaign} from '../src/story/driver.js'
import {fareAt,seatedFares} from '../src/fares.js'
import {vehicleEntry} from '../src/garage.js'
import {Fixtures} from '../src/destruction.js'
import {canFit} from '../src/life/traffic.js'
import {besideRoad} from '../src/life/people.js'
import {landing} from '../src/life/car-access.js'
import {gap,insideCar,vehicleLength,vehicleWidth} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const arg=(name,alt)=>process.argv.find(a=>a.startsWith('--'+name+'='))?.split('=')[1]??alt
const modes=arg('mode','normal,skip,foot,combat,patrol,fight').split(',')
const q=Number(arg('q',0)),dt=1/30,filter=new RegExp(arg('filter',''))
const details=process.argv.includes('--detail')
const world=new World(map),fixtures=new Fixtures(world)
const entry=vehicleEntry(arg('car','cab')),base=entry.shape
const sound={fx(){},speak(){},stopVoice(){}}
function game(){
  return new Run({world,mobile:q===0,sound,hint(){},settings:{quality:q,aim:true,auto:false}})
}
const stops=new Map()
function at(goal,before,save){
  if(goal.kind!=='stop'||goal.passengers==null)return before
  const after=seatedFares(before,goal)
  const id=goal.id+' / '+JSON.stringify([before,after])
  if(filter.test(goal.id)&&!stops.has(id))stops.set(id,{goal,before,after,save})
  return after
}
for(const wedding of [false,true])for(const branch of [0,1]){
  const c=new Campaign(undefined,{wedding})
  let before=[]
  while(!c.done){
    if(c.goal){
      before=at(c.goal,before,{campaign:c.snapshot(),wedding})
      c.complete()
    }else c.next(c.dialogue.choice?branch:undefined)
  }
}
for(const [index,job] of game().jobs.entries()){
  let before=[]
  for(const [step,goal] of job.goals.entries())before=at(goal,before,{side:{index,step}})
}

function local(c,x,z){
  return {x:c.x+Math.cos(c.yaw)*x-Math.sin(c.yaw)*z,z:c.z+Math.sin(c.yaw)*x+Math.cos(c.yaw)*z}
}

function pullUp(goal){
  const {s,x,z}=world.nearest(goal.x,goal.z,60,a=>a.r.drive)
  fixtures.refresh({x,z})
  const yaw=Math.atan2(s.dx,-s.dz)
  for(const dir of s.r.oneway?[1]:[1,-1]){
    const anchor={x,z,yaw:yaw+(dir===1?0:Math.PI)}
    const side=Math.max(0,s.r.width*.5-vehicleWidth(base)*.5-.29)
    for(const shift of [0,.83,-.83,2,-2,4,-4,6,-6])for(const u of [side,side*.44,0]){
      const car={...anchor,...local(anchor,u,shift),...base,hp:100,speed:0}
      if(gap(car,goal)>goal.radius-.15||!canFit(world,car,car,car.yaw))continue
      const length=vehicleLength(car)*.5-.61
      if([-length,-length*.5,0,length*.5,length].some(t=>{
        const pt=local(car,0,t)
        return fixtures.at(pt.x,pt.z,vehicleWidth(car)*.5)
      }))continue
      return car
    }
  }
}

function officer(life,c){
  for(const d of [16.8,-19.3,20.7,-17.2])for(const x of [0,2.4,-3.15]){
    const v=local(c,x,d)
    if(!landing(life,v))continue
    const n=besideRoad(life,v,0,true)
    Object.assign(n,v,{yaw:Math.atan2(c.x-v.x,v.z-c.z),rank:1,unit:'dps'})
    life.people.push(n)
    return n
  }
}

function trial(point,mode){
  const {goal,before,after,save}=point
  const errors=new Set(),roles=new Set(),actors=[]
  const record={id:goal.id,mode,before,after,first:null,finish:null,held:0,rounds:0}
  const bad=s=>errors.add(s)
  const result=()=>({...record,errors:[...errors],roles:[...roles]})
  const car=pullUp(goal)
  if(!car){bad('no stop');return result()}
  const g=game()
  const data={...structuredClone(save),car:{cab:false,...car},driving:true,passengers:before.length,fares:before}
  g.load(!!save.side,{[save.side?'explore':save.wedding?'wedding':'story']:data},!!save.wedding)
  const {life,player:p,car:c}=g
  if(g.goal?.id!==goal.id){bad('checkpoint '+g.goal?.id);return result()}
  g.step(dt,{})
  if(g.goal?.id===goal.id){bad('not reached');return result()}
  record.active=g.dialogue?.id||g.goal?.id||'paid'
  const enter=after.length>before.length
  const seats=enter?after:before
  for(const n of life.meeting?[life.meeting.person,...life.people]:life.people){
    if(!n.ride||n.ride.car!==c||n.ride.driver)continue
    const i=n.ride.seat
    const expected=fareAt(seats,i)
    if(n.variant!==expected.variant||n.appearance!==expected.appearance)bad('identity')
    actors.push({i,n})
    roles.add(n.appearance||n.variant)
  }
  if(actors.length!==Math.abs(after.length-before.length))bad('count at door')
  if(mode!=='normal'){
    for(let i=0;i<24&&g.dialogue;i++)g.advance(g.dialogue.choice?0:undefined)
  }
  const expectedHeat=life.wanted
  if(mode==='combat')life.gunfire(local(c,.7,3))
  if(mode==='foot'||mode==='patrol'||mode==='fight'){
    g.ride()
    record.foot=!p.car
    if(p.car&&!(g.enemies.length||p.ragdoll))bad('could not exit')
  }
  if(mode==='fight'){
    // Inject a short encounter on the stop coordinates to run tickFight,
    // keeping the authored story and saved checkpoints untouched.
    const threat={id:'crowd-test',kind:'fight',x:c.x,z:c.z,count:2,radius:14}
    Object.defineProperty(g,'goal',{get:()=>threat})
    g.owned[1]=true
    g.clip[1]=8
    let sounds=0
    g.sound={...sound,fx:event=>{if(event==='distantShot')record.rounds=++sounds}}
  }
  if(mode==='patrol'){
    const original=life.hooks.policeShot
    life.hooks.policeShot=(...args)=>{record.rounds++;original(...args)}
    life.report('mission',p,3,true)
    record.officer=!!officer(life,c)
  }
  let accelerated=false
  for(let i=0;i<(mode==='patrol'||mode==='fight'?122:198);i++){
    if(i===40&&mode==='foot'&&record.foot){
      g.ride()
      if(p.car!==c)bad('could not return')
    }
    if(mode==='patrol'&&i===29&&record.foot){g.owned[1]=true;g.weapon=1}
    if(c.speed>2.91)accelerated=true
    const keys=mode==='skip'?(accelerated?{handbrake:true}:{gas:1}):{}
    if(c.waitForFares>0&&!g.dialogue&&p.car===c)record.held++
    g.step(dt,keys)
    if(p.car&&p.car!==c)bad('vehicle changed')
    let active=0
    for(const {n,i:seat} of actors){
      const inWorld=life.people.includes(n)||life.meeting?.person===n
      if(n.ride){
        if(!inWorld||n.embarked)bad('invisible actor')
        if(!n.ride.trapped&&
           (world.blocked(n.x,n.z,.18)||g.fixtures.at(n.x,n.z,.149)))bad('wall')
        if(!n.ride.trapped&&life.cars.some(a=>insideCar(n,a,.149)))bad('body')
        if(enter&&!(c.pendingSeats&1<<seat))bad('duplicate seat')
        if(n.ride.progress>0&&!n.ride.trapped)record.first??=i
        active++
      }else if(enter&&inWorld&&!n.embarked)bad('left behind')
      else if(!enter&&!inWorld)bad('early retirement')
      if(n.crouch>.05)record.ducked=true
      if(n.call>life.time)record.call=true
    }
    if(!active&&!c.pendingSeats)record.finish??=i
    if(c.hp<=0||p.hp<=0)bad('casualty')
    if(mode!=='patrol'&&life.wanted>expectedHeat)bad('unexpected heat')
  }
  record.hp=c.hp
  record.player=p.hp
  if(mode==='skip'&&!accelerated)bad('could not drive')
  if(record.finish==null)bad('timeout')
  if(record.held>61)bad('long hold')
  if(c.waitForFares>0||c.waitingPassengers||c.pendingSeats||c.pickupDoors?.some(Boolean))bad('held door')
  if(c.passengers!==after.length||after.some((f,i)=>c.fares?.[i]!==f))bad('roster')
  if(g.passengers!==c.passengers||g.fares?.some((v,i)=>c.fares?.[i]!==v))bad('job')
  if(enter&&record.call)bad('fare witness')
  if(details&&errors.size){
    record.place=[c.x,c.z,c.yaw]
    record.actors=actors.map(({n,i})=>[i,n.x,n.z,n.gesture,n.ride?.key,n.ride?.part,n.ride?.door])
    record.blockers=life.cars.filter(a=>a!==c&&gap(a,c)<9).map(a=>[a.x,a.z,a.variant,a.model])
  }
  return result()
}
export function fareScenes(){
  return [...stops.values()].filter(point=>point.save.campaign&&!point.save.wedding)
    .map(({goal,before,after,save})=>({id:goal.id,after,before,data:{...save,car:{cab:false,...pullUp(goal)},
      driving:true,passengers:before.length,fares:before}}))
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url)for(const mode of modes){
  const start=performance.now()
  const rows=[]
  for(const point of stops.values()){
    const res=trial(point,mode)
    rows.push(res)
    if(res.errors.length||details)console.log(JSON.stringify(res))
  }
  const done=rows.filter(r=>!r.errors.length)
  const end=done.map(r=>r.finish).sort((a,b)=>a-b)
  const roles=new Set(rows.flatMap(r=>r.roles))
  const count=fn=>rows.filter(fn).length
  console.log(JSON.stringify({summary:mode,model:entry.key,q,total:rows.length,pass:done.length,
    stages:count(r=>r.id.startsWith('d')),orders:count(r=>r.id.startsWith('cab-')),
    pickups:count(r=>r.before.length<r.after.length),exits:count(r=>r.before.length>r.after.length),
    people:rows.reduce((n,r)=>n+Math.abs(r.before.length-r.after.length),0),
    roles:[...roles].sort(),frames:[end[Math.floor(end.length*.5)],end[Math.floor(end.length*.95)],end.at(-1)],
    rounds:rows.reduce((n,r)=>n+r.rounds,0),ducked:count(r=>r.ducked),foot:count(r=>r.foot),
    ms:Math.round(performance.now()-start)}))
  if(rows.length!==done.length)process.exitCode=1
}
