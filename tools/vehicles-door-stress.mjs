import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {doorPoint} from '../src/life/taxi.js'
import {landing} from '../src/life/car-access.js'
import {tickDoor} from '../src/life/car-door.js'
import {distance2,gap,insideCar,vehicleLength} from '../src/life/math.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const sites=[[2390,541],[2356,553],[-4494,-509],[-2371,-906],[-2863,-758],[2631,-637],[-5338,84],[1079,-345]]
const dt=1/30
const stats=()=>({count:0,noAccess:0,walkIn:0,body:0,step:0,badLanding:0,duplicate:0,held:0,late:0,timeouts:0,blocked:0})
const near=stats(),end=stats(),take=stats(),switches=stats(),fires=stats()
const timings=new Map([near,end,take,switches,fires].map(s=>[s,[]]))
const work=[],boarding=[],service=[]
const size=Number(process.argv[2]||18)
const detail=process.env.DETAIL
const diagnosis=(counter,reason,name,info)=>{
  if(++counter[reason]<8&&detail)console.error(JSON.stringify({name,reason,...info}))
}
const clean=c=>({...c,space:undefined,slot:undefined,parked:true,uncrewed:true,owned:false,pickupDoors:null})
function local(c,forward){
  return {x:c.x+forward*Math.sin(c.yaw),z:c.z-forward*Math.cos(c.yaw)}
}

function runDriver(life,c,at,stats,name){
  const p=life.player={...at,hp:100,role:'Даня',speed:0,yaw:c.yaw}
  life.people.length=0
  c.parked=c.uncrewed=stats!==take
  c.borrowed=c.driven=false
  c.owned=!c.parked?false:true
  stats.count++
  const begin=performance.now()
  const ok=life.carDoor(p,c,true)
  work.push(performance.now()-begin)
  if(!ok){stats.noAccess++;return}
  Object.assign(p,{car:c,x:c.x,z:c.z})
  Object.assign(c,{driven:true,borrowed:!c.owned,parked:false,uncrewed:false})
  if(stats===take){
    life.pending=null
    life.wanted=0
    life.report('theft',c)
  }
  const r=p.ride
  let prev=at,bad=false
  const started=performance.now()
  for(let i=0;i<148&&p.ride;i++){
    if(stats===take)life.update(dt,p)
    else tickDoor(life,p,dt)
    const v=r.pose
    if(!bad&&life.cars.some(a=>insideCar(v,a,.19))){stats.body++;bad=true}
    if(!bad&&gap(v,prev)>.232){diagnosis(stats,'step',name,{c:[c.x,c.z],key:r.key,d:gap(v,prev)});bad=true}
    prev={x:v.x,z:v.z}
  }
  if(stats===take){life.pending=null;life.wanted=0}
  if(stats===near)boarding.push((performance.now()-started)/(r.duration*30))
  if(p.ride||r.fraction<1)stats.timeouts++
  if(life.people.length>1)stats.duplicate++
  if(!landing(life,r.door,.22))diagnosis(stats,'badLanding',name,{c:[c.x,c.z,c.yaw],exit:r.door,
    person:life.people.map(n=>[n.x,n.z,gap(n,r.door),n.gesture])})
  if(r.duration>1.25)stats.late++
  timings.get(stats).push(r.duration)
  stats.walkIn++
}

function transfer(life,a,b,point,stats){
  stats.count++
  const prior=life.cars
  const p=life.player={...a,hp:100,speed:0,role:'Даня',car:a}
  life.people.length=0
  life.fareWalk=null
  life.doorActor=null
  const seats=stats.count%3+1
  const fares=['Соня',4,'Грач'].slice(0,seats)
  Object.assign(a,{owned:true,parked:false,uncrewed:false,driven:true,passengers:seats,fares})
  if(stats===fires){
    a.fire=true;a.hp=8
    for(let i=0;i<54;i++)life.update(dt,p)
  }
  Object.assign(p,point,{car:null,yaw:b.yaw})
  Object.assign(a,{driven:false,parked:true,uncrewed:true})
  const ok=life.carDoor(p,b,true)
  if(!ok){stats.noAccess++;return}
  Object.assign(b,{driven:true,borrowed:true,parked:false,uncrewed:false,passengers:seats,fares})
  life.seatFares(b)
  Object.assign(p,{car:b,x:b.x,z:b.z})
  const ids=new Set(life.people)
  let hit=false,over=false,gaps=false,held=false,wait=0
  if(ids.size!==seats)diagnosis(stats,'duplicate','initial',{seats,actors:ids.size})
  let i=0
  for(;i<300&&life.fareWalk;i++){
    const start=performance.now()
    life.update(dt,p)
    service.push(performance.now()-start)
    if(b.waitForFares>0){held=true;wait+=dt}
    if(life.people.length>seats)over=true
    for(const n of life.people){
      if(!ids.has(n)||!(b.pendingSeats&1<<n.ride?.seat))over=true
      if(n.ride?.trapped)continue
      if(prior.some(car=>insideCar(n,car,.165)))hit=true
      if(world.blocked(n.x,n.z,.18)||life.hooks.fixture(n.x,n.z,.173))gaps=true
    }
  }
  if(held)stats.held++
  if(wait>2.01)stats.late++
  if(hit)diagnosis(stats,'body','transfer',{from:[a.x,a.z],to:[b.x,b.z]})
  if(over)diagnosis(stats,'duplicate','transfer',{from:[a.x,a.z],to:[b.x,b.z]})
  if(gaps)diagnosis(stats,'blocked','transfer',{from:[a.x,a.z],to:[b.x,b.z]})
  if(life.fareWalk||b.pendingSeats){
    diagnosis(stats,'timeouts',stats===fires?'fire':'change',{from:[a.x,a.z,a.yaw],to:[b.x,b.z,b.yaw],seats,
      riders:life.people.map(n=>[n.x,n.z,n.ride?.seat,n.ride?.part,n.ride?.door,n.ride?.trapped,n.ride?.path?.length])})
  }else{
    stats.walkIn++
    timings.get(stats).push(i/30)
  }
}

for(const [x,z] of sites){
  const fixtures=new Fixtures(world),origin={x,z,yaw:0,speed:0}
  fixtures.refresh(origin)
  const life=new Life(world,{quality:0,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  life.refreshAt=life.lotNext=Infinity
  life.trains.length=0
  life.scooters.length=0
  const parking=new Parking()
  parking.update(life,origin,localModel)
  life.parking=null
  const all=[...parking.items.values()].filter(c=>gap(c,origin)<76)
  all.sort((a,b)=>a.slot-b.slot)
  for(const a of all.slice(0,size)){
    const c=clean(a)
    const localCars=all.filter(o=>o!==a&&gap(o,c)<19)
    life.cars=[c,...localCars]
    const len=vehicleLength(c)/2+.497
    for(const at of [doorPoint(c,0,.679),doorPoint(c,1,.679),local(c,len),local(c,-len)]){
      life.people.length=0
      if(!landing(life,at,.28))continue
      const frontal=gap(at,c)>2.17
      runDriver(life,c,at,frontal?end:near,frontal?'end':'near')
      if(!frontal)runDriver(life,c,at,take,'take')
    }
    const candidate=localCars.filter(b=>gap(a,b)>3.6&&gap(a,b)<10)
    if(!candidate.length)continue
    for(const stats of [fires,switches]){
      const old=clean(a),b=clean(candidate[stats.count%candidate.length])
      life.cars=[old,b,...localCars.filter(o=>o.x!==b.x||o.z!==b.z)]
      life.people.length=0
      const point=[doorPoint(b,0,.67),doorPoint(b,1,.67),doorPoint(b,0,.456),doorPoint(b,1,.456)].find(v=>landing(life,v,.307))
      if(point)transfer(life,old,b,point,stats)
    }
  }
}
function sample(values){
  const v=values.sort((a,b)=>a-b)
  const f=p=>v.length?Math.round(v[Math.floor(p*v.length)]*10000)/10000:null
  return {n:v.length,median:f(.5),p95:f(.95),p99:f(.99),max:f(.999999)}
}
for(const [name,value] of Object.entries({near,end,take,switches,fires})){
  console.log(JSON.stringify({name,...value,duration:sample(timings.get(value))}))
  if(value.body||value.step||value.duplicate||value.timeouts||value.blocked)process.exitCode=1
}
console.log(JSON.stringify({planMs:sample(work),poseMs:sample(boarding),stepMs:sample(service)}))
