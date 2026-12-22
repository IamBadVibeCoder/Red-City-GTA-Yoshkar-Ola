import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {canFit} from '../src/life/traffic.js'
import {imported} from '../src/vehicles/chassis.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const collection=()=>({count:0,foreign:0,premium:0,blocked:0,models:{}})
const street=collection(),bays=collection()
function record(bin,c){
  if(c.transit||c.police||c.cab)return
  bin.count++
  if(imported(c))bin.foreign++
  if(c.model==='importLux')bin.premium++
  if(!canFit(world,c,c,c.yaw))bin.blocked++
  const key=c.model??('base'+c.variant)
  bin.models[key]=(bin.models[key]||0)+1
}
const seen=new Set()
const parking=new Parking()
const life={world,quality:2,cars:[],people:[]}
for(const p of world.parking){
  if(seen.has(p))continue
  parking.last=null
  parking.update(life,{x:p.x+9,z:p.z},localModel)
  for(const c of parking.items.values()){
    if(!seen.has(c.slot))record(bays,c)
    seen.add(c.slot)
  }
  for(const q of world.near(p.x,p.z,164,'parking'))if((q.x-p.x)**2+(q.z-p.z)**2<=164**2)seen.add(q)
}
const main=world.segments.filter(s=>s.r.drive&&s.r.width>4.5&&s.len>28&&s.r.type!=='track')
for(let i=0;i<960;i++){
  const life=new Life(world,{quality:i%3,seed:(i+28)*523})
  life.minutes=(325+i*73)%1440
  const road=main[(i*217+103)%main.length]
  const p={...world.safe((road.a.x+road.b.x)*.5+road.dz*5,(road.a.z+road.b.z)*.5-road.dx*5),yaw:.8,speed:0,hp:100}
  life.update(1/30,p)
  for(const c of life.cars)if(!c.parked)record(street,c)
}
for(const [type,bin] of Object.entries({street,bays})){
  console.log(type,JSON.stringify(bin))
  if(bin.premium/bin.count>.013||bin.premium===0||bin.foreign/bin.count<.2||bin.foreign/bin.count>.45||bin.blocked>0)process.exitCode=1
}
