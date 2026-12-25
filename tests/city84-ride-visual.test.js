import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {OnlineVisuals} from '../src/net/visuals.js'
import {peerVariant,syncRideSeats} from '../src/net/ride-crew.js'
import {Cast} from '../src/render/people.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {busPeople} from '../src/vehicles/bus-people.js'
import {streetOccupants,cabinOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}

const driver=(extra={})=>({id:1,name:'Водитель',team:'s',x:0,z:0,y:0,yaw:0,speed:5,hp:100,car:'0',...extra})
const rider=(seat,extra={})=>driver({id:seat+1,name:'Пассажир '+seat,ridingWith:1,team:'r',seat,...extra})

function scene(t,mobile=false){
  const camera=new T.PerspectiveCamera(88,2,.04,300)
  const view={camera,cast:new Cast(library),scene:new T.Scene(),sky:{night:0,lamps:0},
    q:mobile?0:2,mobile,box:new T.Frustum(),shadow(){}}
  const previous=globalThis.document
  let online
  try{
    globalThis.document={createElement:()=>({getContext(){
      return {canvas:this,fillText(){},fillRect(){},clearRect(){},measureText(){return {width:140}}}
    }})}
    online=new OnlineVisuals(view)
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
  t.after(()=>online.dispose())
  const net={id:99,team:'r',cops:[]},player={},game={player,net}
  function draw(rows,distance=7){
    camera.position.set(0,1.3,-distance)
    camera.lookAt(0,1.3,0)
    camera.updateMatrixWorld()
    view.box.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    net.players=rows
    net.peers=rows.filter(q=>q.id!==net.id)
    syncRideSeats(net,player)
    online.draw(game,1/30)
    return online.slots.get(1)
  }
  return {draw,online,net,player,view}
}

for(const mobile of [false,true])test('A group shares one car and faction-coloured labels, mobile='+mobile,t=>{
  const {draw,online}=scene(t,mobile)
  const a=driver(),b=rider(1),c=rider(3,{team:'s'})
  const slot=draw([c,a,b])
  assert.equal(online.slots.size,1)
  const data=slot.model.userData.vehicle
  assert.equal(data.crew[0].person.variant,peerVariant(a))
  assert.equal(data.crew[1].person.variant,peerVariant(b))
  assert.equal(data.crew[2],undefined)
  assert.equal(data.crew[3].person.variant,peerVariant(c))
  assert.ok(data.crew[0].actor.position.x<0&&data.crew[1].actor.position.x>0)
  assert.ok(data.crew[3].actor.position.z>data.crew[1].actor.position.z)
  const labels=online.plates
  assert.equal(labels.slots.get(1).nick,'#ff716b')
  assert.equal(labels.slots.get(2).nick,'#6aff9a')
  assert.equal(labels.slots.get(4).nick,'#ff716b')
  assert.equal(labels.used,12)
  const rear=data.crew[3]
  assert.equal(draw([a,c]),slot)
  assert.equal(data.crew[1].actor.visible,false)
  assert.equal(data.crew[3],rear)
  draw([a,c],24)
  assert.equal(data.crew,null)
  assert.equal(data.riders,1)
  assert.equal(data.driver.visible,true)
  draw([a,c])
  assert.equal(data.crew[1],undefined)
  assert.ok(data.crew[3].actor.visible)
  draw([a,{...c,ridingWith:0,seat:0,car:'',x:2.5}])
  assert.equal(online.slots.size,2)
  assert.equal(data.crew.length,1)
  draw([c]) // Missing host must not turn a stranded rider into another vehicle.
  assert.equal(online.slots.size,0)
})

test('Local passenger is seated in the remote vehicle and has no duplicate nameplate',t=>{
  const {draw,online,net,player}=scene(t)
  net.id=3
  player.passenger={netRide:true,driverId:1,seat:2}
  const slot=draw([driver(),rider(1),rider(2)])
  const data=slot.model.userData.vehicle
  assert.equal(online.slots.size,1)
  assert.equal(data.crew[2].person.appearance,'Даня')
  assert.equal(online.plates.slots.has(3),false)
  assert.equal(online.plates.used,8)
})

test('Hired cab keeps the driver, owner in front and remote passengers at the back',t=>{
  const {draw,online}=scene(t)
  const host=driver({car:'taxi',ridingCab:true})
  const slot=draw([host,rider(2,{car:'taxi'}),rider(3,{car:'taxi'})])
  const data=slot.model.userData.vehicle
  assert.equal(online.slots.size,1)
  assert.equal(data.crew.length,4)
  assert.ok(data.crew[0].person.motorist)
  assert.equal(data.crew[1].person.variant,peerVariant(host))
  assert.equal(data.crew[2].person.variant,peerVariant(rider(2)))
  assert.equal(data.crew[3].person.variant,peerVariant(rider(3)))
})

test('Local driver sees shared passengers outside and inside without changing NPC seats',t=>{
  const {draw,online,net,player,view}=scene(t)
  const car=player.car={x:0,z:0,yaw:0,speed:0,variant:0,hp:100,driven:true,passengers:1,fares:[4]}
  net.id=1
  const group=makeCar(car),data=group.userData.vehicle
  t.after(()=>disposeCar(group))
  draw([driver(),rider(1),rider(3)])
  assert.equal(online.slots.size,0)
  assert.equal(online.plates.used,8)
  const outside=()=>{
    poseCar(group,car,1)
    streetOccupants(group,car,view.cast,1,.03,view.camera,2,player)
  }
  outside()
  assert.equal(data.crew[1].person.variant,peerVariant(rider(1)))
  assert.equal(data.crew[2],undefined)
  assert.equal(data.crew[3].person.variant,peerVariant(rider(3)))
  poseCar(group,car,1.2,0,true)
  cabinOccupants(group,car,view.cast,1.2,.03)
  assert.equal(data.cabin.occupants[0].person.variant,peerVariant(rider(1)))
  assert.equal(data.cabin.occupants[1],undefined)
  assert.equal(data.cabin.occupants[2].person.variant,peerVariant(rider(3)))
  syncRideSeats(net,null)
  assert.equal(car.netSeats,undefined)
  assert.deepEqual(car.fares,[4])
  assert.equal(car.passengers,1)
  outside()
  assert.equal(data.crew[1].person.variant,4)
})

for(const type of ['bus','trolley'])test('Service '+type+' keeps its NPC driver and uses numbered seats for peers',t=>{
  const {draw,online,player,net}=scene(t)
  const host=driver({car:type,transitRider:true,routeNumber:'22К',shortBus:true})
  const a=rider(2,{car:type}),b=rider(3,{car:type})
  net.id=3
  player.passenger={netRide:true,driverId:1,seat:2}
  const slot=draw([a,b,host],11)
  assert.equal(online.slots.size,1)
  assert.equal(slot.car.routeNumber,'22К')
  assert.equal(slot.car.shortBus,true)
  const state=slot.model.userData.vehicle.busPeople
  assert.equal(state.crew.size,4)
  assert.ok(state.crew.get(slot.car).n.transportDriver)
  assert.equal(state.crew.get(slot.car.netSeats[1]).n.variant,peerVariant(host))
  assert.equal(state.crew.get(slot.car.netSeats[2]).n.appearance,'Даня')
  assert.equal(state.crew.get(slot.car.netSeats[3]).n.variant,peerVariant(b))
  assert.equal(state.places.get(slot.car.netSeats[2]),state.layout.seats[1])
  const previous=slot.car.netSeats[3]
  draw([{...host},{...b}],11)
  assert.equal(slot.car.netSeats[3],previous)
  assert.equal(state.crew.size,3)
  assert.equal(state.places.get(previous),state.layout.seats[2])
  const seized=draw([{...host,transitRider:false},b],11)
  assert.notEqual(slot,seized)
  assert.equal(seized.model.userData.vehicle.busPeople.crew.get(seized.car).n.variant,peerVariant(host))
  assert.equal(slot.model.parent,null)
})

test('A network rider displaces a local bus NPC without duplicating seats or editing the route',t=>{
  const {draw,player,net,view}=scene(t)
  const car=player.passenger={x:0,z:0,yaw:0,variant:4,transit:true,bus:false,speed:0,hp:100,routeNumber:'11',
    riders:Array.from({length:9},(_,i)=>({variant:i}))}
  const group=makeCar(car)
  t.after(()=>disposeCar(group))
  const seats=()=>busPeople(group,car,view.cast,1,.03,null,2,player)
  const state=seats()
  const original=car.riders.slice()
  net.id=1
  draw([driver({car:'trolley',transitRider:true}),rider(9)],11)
  seats()
  assert.equal(state.places.get(car.netSeats[9]),state.layout.seats[8])
  assert.equal(state.places.size,9)
  assert.equal(new Set(state.places.values()).size,9)
  draw([driver({car:'trolley',transitRider:true})],11)
  seats()
  assert.deepEqual(car.riders,original)
  assert.ok(car.riders.every(n=>state.places.has(n)))
})

test('A full 19-seat city bus keeps one body, one driver and one marker for each rider',t=>{
  const {draw,online}=scene(t,true)
  const host=driver({car:'bus',transitRider:false,shortBus:false,routeNumber:'11'})
  const rows=[host,...Array.from({length:19},(_,i)=>rider(i+1,{car:'bus'}))]
  const slot=draw(rows,13)
  assert.equal(online.slots.size,1)
  const state=slot.model.userData.vehicle.busPeople
  assert.equal(state.crew.size,20)
  assert.equal(new Set(state.places.values()).size,19)
  assert.equal(online.plates.used,20*4)
  draw(rows,24)
  assert.equal(state.crew.size,0)
  assert.ok(state.low)
  draw(rows,13)
  assert.equal(state.low,null)
  assert.equal(state.crew.size,20)
})
