// Test one physical representative per directed pair. Passenger positions
// come from the line's actual right-hand doors, including the shorter buses.
import {pathToFileURL} from 'node:url'
import {World}from '../src/geo/index.js'
import {trackWood}from '../src/geo/wood.js'
import {Life}from '../src/life/index.js'
import {connections}from '../src/life/connections.js'
import {wireAnchor}from '../src/life/transit.js'
import {platformExchange,updatePerson}from '../src/life/people.js'
import {Fixtures}from '../src/destruction.js'
import {gap}from '../src/life/math.js'
import data from '../public/data/world.json'with{type:'json'}

export function service(world,e,riders=[]){
  const line=e.line,at=e.stop.at
  return {...wireAnchor(world,line,at),line,at,riders,bus:line.bus,shortBus:line.bus&&line.ref!=='24-П',
    variant:4,doorsOpen:true,speed:0,hp:100,hold:9,transit:true,routeNumber:line.ref,
    next:line.stops[(e.i+1)%line.stops.length],lastPlatform:e.stop}
}

export function changeRider(life,from,to,variant=11){
  const w=life.world
  const rider={variant,hp:81,stops:1,shopping:'Магазин'}
  const a=service(w,from,[rider]),b=service(w,to)
  const mark=from.changes.find(q=>q.to===to)
  if(!mark)throw Error('Missing interchange')
  const p=life.player={x:a.x,z:a.z,yaw:0,speed:0,passenger:a}
  life.people=[]
  life.cars=[a]
  life.time=7
  life.journey={index:1,plan:{transfer:true,legs:[null,{to:from},mark.walk,{from:to}]}}
  const report={from:from.key,to:to.key,gap:mark.walk.distance,marked:mark.walk.marked,variant}
  platformExchange(life,a,p)
  const n=life.people[0]
  if(!n?.connection)return {...report,status:n?'declined':'busy'}
  const begin=life.time
  let crossed=false,delay=0,worst=0
  for(let i=0;i<30*(60+mark.walk.distance);i++){
    const x=n.x,z=n.z
    if(i===210)life.cars=[]
    life.time+=1/30
    updatePerson(life,n,p,1/30)
    if(n.crossing?.phase===1)delay++
    if(n.crossing?.phase===2)crossed=true
    worst=Math.max(worst,gap(n,{x,z}))
    if(!n.connection)break
  }
  Object.assign(report,{crossed,delay:Math.round(delay/3)/10,duration:Math.round(life.time-begin),worst:+worst.toFixed(3)})
  if(n.preferredStop!==to.stop)return {...report,status:'walk'}
  life.cars=[b]
  b.hold=life.time+8
  platformExchange(life,b,p)
  if(!n.board)return {...report,status:'wait'}
  for(let i=0;i<165&&!n.embarked;i++){
    life.time+=1/30
    updatePerson(life,n,p,1/30)
  }
  const r=b.riders[0]
  const ok=r&&r.hp===rider.hp&&r.variant===rider.variant&&r.shopping===rider.shopping&&n.embarked&&!a.riders.length
  return {...report,status:ok?'ok':'board'}
}

if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const w=new World(data),f=new Fixtures(w)
  const life=new Life(w,{fixture:(x,z,d)=>f.at(x,z,d)})
  const graph=connections(life),seen=new Set(),counts={}
  for(const from of graph.entries)for(const {to,walk}of from.changes){
    if(walk.distance>7.9&&!walk.marked||from.number===to.number)continue
    const pair=from.id+'/'+to.id
    if(seen.has(pair))continue
    seen.add(pair)
    const p={x:(from.wait.x+to.wait.x)*.5,z:(from.wait.z+to.wait.z)*.5}
    f.refresh(p)
    trackWood(w,p)
    const report=changeRider(life,from,to,(seen.size*7)%32)
    console.log(JSON.stringify(report))
    counts[report.status]=(counts[report.status]||0)+1
  }
  console.log(counts)
}
