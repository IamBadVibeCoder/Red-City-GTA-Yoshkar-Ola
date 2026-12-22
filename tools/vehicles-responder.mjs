// A controlled serious impact near five real streets. The game itself
// finds the vehicle, drives it there, walks to the casualty and returns.
import {World}from '../src/geo/index.js'
import {Life}from '../src/life/index.js'
import {Fixtures}from '../src/destruction.js'
import {gap,point}from '../src/life/math.js'
import {fall}from '../src/ragdoll.js'
import {besideRoad}from '../src/life/people.js'
import {collision}from '../src/life/road-space.js'
import {makeView,canEnter}from '../src/life/streaming.js'
import data from '../public/data/world.json'with{type:'json'}

const w=new World(data),fixtures=new Fixtures(w)
const stats={cases:0,entrances:0,door:0,reached:0,returned:0,injuries:0,reports:0,visible:0,contacts:0,jumps:0,evades:0}
const timeline=[]
for(const id of [17328,669,45361,59747,65068])for(const fraction of [.4,.64,.77])for(const q of [0,2])for(const traffic of [false,true]){
  const link=w.segments[id]
  let mid,at
  for(const delta of [0,.9,-.9,1.8,-1.8,2.7,-2.7]){
    const x=link.len*fraction+delta
    const site=point(link,x,link.r.width/2+.63)
    fixtures.refresh(site)
    if(w.blocked(site.x,site.z,.42)||fixtures.at(site.x,site.z,.42))continue
    at=x/link.len
    mid=site
    break
  }
  if(!mid)throw Error('Missing pavement '+id)
  const life=new Life(w,{quality:q,fixture:(x,z,d)=>fixtures.at(x,z,d),say:()=>{}})
  const p=life.player={...point(link,link.len*at+2,link.r.width*.5+3.1),yaw:Math.atan2(link.dx,-link.dz),speed:0,role:'Даня',hp:100}
  life.cameraYaw=p.yaw
  if(!traffic)life.refreshAt=Infinity
  const victim=besideRoad(life,mid,1)
  Object.assign(victim,mid,{speed:0,hp:34,hitUntil:5.2,down:2.3})
  fall(victim,0,-1,8,'car')
  life.people=[victim]
  let last,previous,doorAt=0,reached=0,evaded=false
  const start=makeView(life,p,false)
  const frames=[]
  for(let i=0;i<30*58;i++){
    life.update(1/30,p)
    const e=life.emergency
    if(!e){if(last||life.time>4)break;continue}
    const {phase,car,actor}=e
    if(!last&&!canEnter(start,car,false,1))stats.visible++
    if(previous&&gap(previous,car)>.56)stats.jumps++
    previous={x:car.x,z:car.z}
    if(life.cars.some(c=>c!==car&&gap(c,car)<11&&collision(car,car,car.yaw,c,-.045)))stats.contacts++
    if(phase==='door'&&!doorAt)doorAt=life.time
    if(phase==='assess'&&!reached)reached=life.time
    if(actor?.evadeUntil>life.time)evaded=true
    if(phase!==frames.at(-1))frames.push(phase)
    last=e
  }
  stats.cases++
  if(last)stats.entrances++
  if(doorAt)stats.door++
  if(reached){
    stats.reached++
    timeline.push(reached)
  }
  if(last?.actor?.embarked)stats.returned++
  if(victim.hp!==34||last?.actor&&last.actor.hp!==100)stats.injuries++
  if(life.wanted)stats.reports++
  if(evaded)stats.evades++
  if(process.argv.includes('--detail')||!reached||!last?.actor?.embarked)
    console.log(id,link.r.name,at.toFixed(3),q,traffic?'street':'clear',frames.join('/'),life.time.toFixed(2))
}
timeline.sort((a,b)=>a-b)
stats.median=Number(timeline[Math.floor(timeline.length*.5)]?.toFixed(2))
stats.max=Number(timeline.at(-1)?.toFixed(2))
console.log(JSON.stringify(stats))
if(stats.injuries||stats.reports||stats.visible||stats.contacts||stats.jumps||stats.reached<stats.cases*.91)
  process.exitCode=1
