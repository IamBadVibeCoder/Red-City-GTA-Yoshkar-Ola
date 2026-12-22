// Re-run the exact manoeuvres flagged by access-drive.mjs on v40.
// The only injected decision is which branch to take at a junction.
// Vehicles still steer, brake, follow, encounter props and check collisions
// through the normal 30 Hz traffic simulation.
import {w,fixtures,stream,site,round,cause,dist,counts,store,along,location,driveable,laneAt} from './access-core.mjs'
import cases from './access-cases.json' with {type:'json'}
import {pathToFileURL} from 'node:url'
const {drive,makeCar}=await import('../../src/life/traffic.js')
const {canFit}=await import('../../src/life/road-space.js')
const {runningLanes}=await import('../../src/life/lanes.js')
const {vehicleWidth}=await import('../../src/life/math.js')
const {Life}=await import('../../src/life/index.js')
const {roadPose}=await import('../../src/vehicles/deck.js')

const only=process.argv.find(s=>s.startsWith('--only='))?.slice(7)
const model=process.argv.find(s=>s.startsWith('--model='))?.slice(8)
const convoy=process.argv.includes('--convoy')
const prefer=process.argv.find(s=>s.startsWith('--tag='))?.slice(6)
const trace=process.argv.includes('--trace')
const player={hidden:true,speed:0,yaw:0}
// A second pass may model a lifted gate on privately controlled roads.
// Leave every other fixture active, including bollards and kerb railings.
let gatesUp=false
const life=new Life(w,{fixture:(...p)=>{
  const f=fixtures.at(...p)
  return gatesUp&&f?.kind==='barrier'?null:f
}})
life.random=()=>.49
life.player=player
const unit=(s,dir)=>({s,dir,entry:dir>0?s.a:s.b,exit:dir>0?s.b:s.a})
const project=(s,p)=>Math.max(0,Math.min(s.len,(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz))
const travel=({s,dir},p)=>dir>0?project(s,p):s.len-project(s,p)
const position=({s,dir},distance)=>along(s,dir>0?distance:s.len-distance,laneAt(life,s,dir))
const align=(a,b)=>a.dir*b.dir*(a.s.dx*b.s.dx+a.s.dz*b.s.dz)
function extend(route,previous,padding){
  for(let i=0;i<8&&padding>0;i++){
    const last=previous?route[0]:route.at(-1),node=previous?last.entry:last.exit
    let best,dot=-.15
    for(const s of node.links){
      if(!driveable(s)||route.some(link=>link.s===s))continue
      const dir=(s.a===node?1:-1)*(previous?-1:1)
      if(dir<0&&s.r.oneway)continue
      const next=unit(s,dir),a=align(last,next)
      if(a>dot){best=next;dot=a}
    }
    if(!best)break
    if(previous)route.unshift(best)
    else route.push(best)
    padding-=best.s.len
  }
  return Math.max(0,-padding)
}
function routeOf(row,count=1,approachMetres=18){
  const [id,dir,to,x,z]=row,s=w.segments[id],item=unit(s,dir),route=[item]
  if(to){
    const next=w.segments[to]
    if(next.a!==item.exit&&next.b!==item.exit)throw Error('Disconnected route '+id+','+to)
    route.push(unit(next,next.a===item.exit?1:-1))
  }
  const p={x,z},at=to?s.len:travel(item,p)
  extend(route,true,approachMetres+(count-1)*9-at)
  const approach=at+route.slice(0,route.indexOf(item)).reduce((d,leg)=>d+leg.s.len,0)
  const skip=Math.max(0,approach-approachMetres)
  const left=extend(route,false,16-(to?route.at(-1).s.len:s.len-at))
  const through=route.at(-1)
  const stop=through.s.len-left
  return {route,skip,stop,at,p}
}
function kind(c,lead){
  if(lead==='heavy'||lead==='bread'){c.model='bread';c.variant=2;c.route.freight=1}
  if(lead==='van')c.variant=2
}
function place(route,skip,lead,chooseLane){
  let k=0
  while(k+1<route.length&&skip>=route[k].s.len)skip-=route[k++].s.len
  const {s,dir}=route[k],c=makeCar(life,s,dir>0?skip:s.len-skip,dir,0)
  Object.assign(c,position(route[k],skip))
  kind(c,lead)
  const lanes=runningLanes(s)
  if(lanes){
    let range=laneAt(life,s,dir)*dir
    // At a multilane junction start a car on the requested side; the
    // ordinary lane-choice guard correctly rejects a late lane change.
    if(chooseLane)for(let i=k;i+1<route.length;i++){
       const {s:a,dir:u}=route[i],{s:b,dir:v}=route[i+1]
       if(!runningLanes(a))break
       if(align(route[i],route[i+1])<.82){
         range=(a.dx*b.dz-a.dz*b.dx)*u*v<0?lanes.left:lanes.right
         break
       }
    }
    const lane=lanes.left+Math.max(0,Math.min(lanes.count-1,Math.round((range-lanes.left)/lanes.w)))*lanes.w
    c.route.lane=lane
    Object.assign(c,along(s,dir>0?skip:s.len-skip,dir*lane))
  }
  roadPose(w,c)
  return c
}
export function replay(row,lead=model||row[6],convoys=convoy,raised=false,chooseLane=false,approachMetres=18){
  gatesUp=raised
  const [id,dir,to,x,z,source]=row
  const anchor={x,z}
  stream(anchor)
  const {route,skip,stop}=routeOf(row,convoys?3:1,approachMetres)
  const end=position(route.at(-1),stop)
  Object.assign(player,anchor)
  const c=place(route,skip,lead,chooseLane)
  life.probeBranch=(s,dir)=>{
    const index=route.findIndex(o=>o.s===s&&o.dir===dir)
    if(index<0)throw Error('Left the prescribed route at '+s.id)
    const next=route[index+1]
    return next?{s:next.s,dir:next.dir,dot:align(route[index],next)}:null
  }
  life.time=7;life.cars=[c]
  if(convoys){
    for(const shift of [9,18]){
      if(skip<shift)continue
      const other=place(route,skip-shift,'sedan',chooseLane)
      if(life.cars.every(a=>dist(a,other)>5.5)&&canFit(w,other,other,other.yaw))life.cars.push(other)
    }
  }
  const last=route.at(-1),result={s:id,dir,to,source,lead,place:location(anchor),start:site(c),end:site(end),
    path:route.map(o=>o.s.id*o.dir),vehicles:life.cars.length,initialFit:canFit(w,c,c,c.yaw)}
  if(trace)result.history=[]
  let closest=Infinity,speed=Infinity,stall=0,stopped=0,elapsed=0
  const dt=1/30
  for(let i=0;i<30*36;i++){
    life.time+=dt;elapsed+=dt
    // Remove completed trips between ticks. Parking a blocker even for a
    // single frame can make a follower initiate an unnecessary overtake.
    for(let i=life.cars.length-1;i>=0;i--){
      const car=life.cars[i]
      if(car.route&&car.route.s!==last.s)continue
      if(dist(car,end)<2.06||travel(last,car)>=stop-1.6&&dist(car,end)<5.5)life.cars.splice(i,1)
    }
    for(const car of life.cars){
      drive(life,car,player,dt)
      if(car.route)roadPose(w,car)
    }
    closest=Math.min(closest,dist(c,anchor))
    if(dist(c,anchor)<5)speed=Math.min(speed,c.speed)
    if(life.cars[0]?.speed<.12)stopped+=dt
    else stopped=0
    stall=Math.max(stall,stopped)
    if(trace&&i%10===0)result.history.push({t:round(elapsed),cars:life.cars.map(v=>({
      ...site(v),yaw:round(v.yaw),v:round(v.speed),ground:v.ground,segment:v.route?.s.id,
      goal:v.route?.points.length?site(v.route.points[0]):null,
    }))})
    if(!life.cars.length||stopped>23)break
  }
  const ok=!life.cars.length
  const pending=life.cars[0]||c
  const contact=ok?null:cause({...pending,x:pending.x+Math.sin(pending.yaw)*1.5,z:pending.z-Math.cos(pending.yaw)*1.5},vehicleWidth(pending)*.56,true)
  return {...result,ok,t:round(elapsed),closest:round(closest),stall:round(stall),lowest:round(speed),
    final:site(pending),left:round(dist(pending,end)),remaining:life.cars.length,contact}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
const rows=cases.filter(r=>!only||only.split(',').includes(String(r[0])))
const results=rows.map(r=>replay(r))
const failed=results.filter(p=>!p.ok)
const summary={runs:results.length,failed:failed.length,initial:results.filter(p=>!p.initialFit).length,stall:results.filter(p=>p.stall>4).length,
  kinds:counts(failed,r=>r.source)}
console.log(summary)
if(only)console.table(results.map(({s,dir,to,ok,stall,left,closest,place})=>({s,dir,to,ok,stall,left,closest,place})))
store('simulation-'+(prefer||'current'),{summary,results})
}
