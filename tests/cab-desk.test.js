import {run} from '../src/pace.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {offers,collect,cabGrade,cabCar} from '../src/cab-desk.js'
import {cabLines,customers} from '../src/story/cab-stories.js'
import points from '../src/cab-stops.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const make=(saved={explore:{driving:true,car:{x:1228,z:-47,yaw:.351}}})=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  return g
}
function frames(g,n){
  for(let f=0;f<n;f++)g.step(1/30,{})
}
function driveTo(g,stop,back=0){
  const pos={x:stop.x-Math.sin(stop.yaw)*back,z:stop.z+Math.cos(stop.yaw)*back,yaw:stop.yaw,speed:0}
  Object.assign(g.player,pos)
  Object.assign(g.car,pos)
}
function board(g,j){
  assert.ok(collect(g,j))
  assert.equal(g.canTravel,false)
  driveTo(g,g.goal,12);frames(g,4)
  const n=g.life.customer.actor
  assert.ok(n)
  assert.equal(n.variant,j.client.variant)
  driveTo(g,g.goal)
  frames(g,7)
  assert.equal(g.side?.step,0)
  frames(g,10)
  assert.equal(g.side?.step,1)
  assert.ok(n.ride?.car===g.car)
  assert.equal(n.variant,g.car.fares[0])
  frames(g,205)
  assert.equal(g.car.pendingSeats,0)
  assert.equal(g.fareCar,g.car)
}
test('Cab offers use nearby pickups, measured one-way routes and distinct passenger profiles',()=>{
  const g=make()
  const areas=[g.location,...points.filter((_,i)=>!(i%17))]
  for(const a of areas){
    Object.assign(g.player,{x:a.x,z:a.z})
    const asks=offers(g)
    assert.equal(asks.length,3,a.name)
    assert.equal(new Set(asks.map(j=>j.client.name)).size,3)
    assert.equal(new Set(asks.map(j=>j.goals[1].name)).size,3)
    for(const job of asks){
      assert.ok(job.meters>270)
      assert.equal(job.meters,Math.round(job.path.slice(1).reduce((sum,p,i)=>sum+dist(p,job.path[i]),0)))
      assert.ok(dist(job.path[0],job.goals[0])<1.6)
      assert.ok(dist(job.path.at(-1),job.goals[1])<1.6)
    }
  }
})
test('Each customer has an unbroken three-line exchange with the driver',()=>{
  assert.equal(customers.length,20)
  for(const c of customers){
    const lines=cabLines[c.id]
    assert.deepEqual(lines.map(q=>q.speaker),[c.name,'Даня',c.name])
    for(const q of lines){
      assert.ok(q.duration>.4&&q.duration<9,q.id)
      assert.ok(existsSync('public/'+q.voice),q.voice)
    }
  }
})
test('Cab pickup, passenger boarding, save and courteous delivery pay exactly once',()=>{
  const g=make(),j=offers(g)[0],cash=g.money
  board(g,j)
  const saved=structuredClone(g.runs)
  const h=make(saved)
  assert.equal(h.goal.name,j.goals[1].name)
  assert.equal(h.cabJob.pay,j.pay)
  assert.equal(h.rideChat.id,j.client.id)
  assert.equal(h.passengers,1)
  driveTo(h,h.goal)
  frames(h,15)
  assert.equal(h.goal,null)
  assert.equal(h.cabStats.rides,1)
  assert.equal(h.cabStats.points,5)
  assert.ok(h.cabStats.tips>0)
  assert.equal(h.money,cash+j.pay+h.cabStats.tips)
  assert.equal(h.passengers,0)
  assert.equal(h.player.car.passengers,0)
  frames(h,45)
  assert.equal(h.cabStats.rides,1)
  const k=make(structuredClone(h.runs))
  assert.equal(k.cabStats.income,h.money-cash)
  assert.equal(k.cabStats.log.length,1)
  assert.equal(k.cabJob,null)
  assert.ok(offers(k).every(b=>b.client.id!==j.client.id))
})
test('Rough rides lose tips, the agreed price remains unchanged',()=>{
  const g=make(),j=offers(g)[1],cash=g.money
  board(g,j)
  g.car.hp-=16
  frames(g,2)
  assert.equal(cabGrade(g),3)
  driveTo(g,g.goal)
  frames(g,16)
  assert.equal(g.money,cash+j.pay)
  assert.equal(g.cabStats.tips,0)
  assert.equal(g.cabStats.points,3)
})
test('Customers can leave, road orders are separate from campaign and hand-written side jobs',()=>{
  const g=make(),j=offers(g)[2]
  assert.ok(cabCar(g))
  g.setSide(3)
  assert.equal(collect(g,j),false)
  g.setSide(null)
  assert.ok(collect(g,j))
  driveTo(g,g.goal,14)
  frames(g,3)
  g.life.customer.actor.hp-=2
  frames(g,3)
  assert.equal(g.goal,null)
  assert.equal(g.cabStats.rides,0)
  assert.equal(g.life.customer,null)
  assert.equal(g.passengers,0)
  assert.deepEqual(g.completeJobs,[])
  assert.ok(g.canTravel)
})
test('The promenade is a pedestrian start. A booking arranges a car and navigates to it before the fare',()=>{
  const g=make(null)
  const j=offers(g)[0]
  assert.ok(collect(g,j))
  assert.ok(g.pin?.vehicle)
  assert.ok(dist(g.car,g.player)<116)
  assert.ok(g.world.nearest(g.pin.x,g.pin.z,8))
  assert.ok(dist(g.car,j.pickup[0])<1.6)
  const p=g.player
  assert.ok(g.vehicleTurn)
  for(let i=0;i<Math.ceil(200*30/run)&&!g.nearCar;i++){
    const dest=g.vehicleTurn||g.pin||g.car
    g.cameraYaw=Math.atan2(dest.x-p.x,p.z-dest.z)
    g.step(1/30,{forward:1,sprint:true})
  }
  assert.ok(g.nearCar===g.car,JSON.stringify([p.x,p.z,dist(p,g.car)]))
  g.ride()
  assert.ok(p.car===g.car)
  assert.equal(g.pin,null)
  assert.equal(g.target.id,g.goal.id)
  assert.equal(g.side.step,0)
})
test('A destination just after a lane split on Leninsky still receives a turning arc',()=>{
  const start={x:2730.09,z:1050.03},end={x:2573.64,z:1112.85}
  const path=world.path(start,end)
  assert.ok(path.some(p=>p.x<2553))
  assert.ok(dist(path.at(-1),end)<.04)
})
test('Lavrovka does not require an 8 km run for a pickup',()=>{
  const g=make()
  const a=points.find(p=>p.name==='Лавровка')
  Object.assign(g.player,{x:a.x,z:a.z})
  for(const turn of [0,5,30,87]){
    g.cabStats.turn=turn
    const list=offers(g)
    assert.equal(list.length,3)
    assert.ok(list.every(j=>j.approach<=1750))
  }
})
