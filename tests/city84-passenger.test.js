import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {followPassenger,resetPassenger,syncPassenger} from '../src/net/passenger.js'
import {rideTarget} from '../src/net/car-actions.js'
import {Online} from '../src/net/client.js'
import {ridePhone,tickRidePhone} from '../src/ride-phone.js'
import data from '../public/data/world.json' with {type:'json'}

function fixture(){
  const calls=[]
  const host={id:3,name:'Саша',share:true,car:'wagon',vehicle:17,x:4,z:5,y:1,yaw:.55,speed:0}
  const me={id:8,ridingWith:3,seat:1,x:4,z:5,y:1,yaw:.55}
  const net={actors:new Map([[host.id,{...host}]]),connected:true,peers:[host],
    get rideTarget(){return rideTarget(this)},
    boardPassenger(){calls.push('board')},seizeCar(){calls.push('seize')},
    leavePassenger(){calls.push('leave')}}
  const g=net.g=Object.assign(Object.create(Run.prototype),{
    player:{x:4,z:6,y:0,ground:1,hp:100,yaw:0,passenger:null,car:null},
    net,free:true,enemies:[],t:20,vehicleView:'inside',life:{cars:[]},weapon:2,reloadUntil:26,
    sound:{fx(v){calls.push(v)}},input:{clear(){},arms:{},read(){assert.fail('read movement as a passenger')}},
    ui:{},hint(v){calls.push(v)},plan(){calls.push('plan')}
  })
  return {g,host,me,calls}
}

test('Boarding waits for the server and cannot accidentally seize the car on mobile or PC',()=>{
  const {g,calls,host}=fixture()
  assert.equal(g.rideTarget.host.id,host.id)
  assert.equal(g.driverTarget,null)
  g.ride()
  assert.equal(g.player.passenger,null)
  g.driveTransit()
  g.mobile=true
  assert.equal(g.interaction[0],'Угнать')
  g.action()
  g.ride()
  assert.deepEqual(calls,['board','seize','seize','board'])
  g.net.rideSeats=new Map([[host.id,[null,{},{},{}]]])
  assert.equal(g.rideTarget.host.canBoard,false)
  g.ride()
  assert.match(calls.at(-1),/нет свободных мест/i)
  host.transitRider=true;host.car='bus'
  assert.equal(g.rideTarget.kind,'bus')
  assert.equal(g.driveTransit(),false)
  g.ride()
  assert.equal(calls.at(-1),'board')
})

test('A remote ride uses the interpolated actor, leaves the local fleet alone and ignores controls',()=>{
  const {g,host,me,calls}=fixture()
  const actor=g.net.actors.get(host.id)
  actor.x=3.5
  syncPassenger(g,me,[me,host])
  const p=g.player,c=p.passenger
  assert.ok(c.netRide)
  assert.equal(c.model,'wagon')
  assert.equal(c.driverName,'Саша')
  assert.equal(c.seat,1)
  assert.equal(p.x,3.5)
  assert.equal(p.car,null)
  assert.equal(g.weapon,0)
  assert.equal(g.reloadUntil,0)
  assert.equal(g.interaction,null)
  assert.equal(g.rideTarget,null)
  assert.equal(g.driverTarget,null)
  assert.equal(g.driveTransit(),false)
  assert.equal(g.inCabin,false)
  g.changeView()
  assert.equal(g.vehicleView,'follow')
  me.seat=2
  syncPassenger(g,me,[me,host])
  assert.equal(p.passenger,c)
  assert.equal(c.seat,2)
  assert.deepEqual(calls,['enter'])
  Object.assign(actor,{x:21,z:45,y:7,yaw:1.75,speed:13})
  g.t+=2
  g.step=(dt,keys)=>assert.deepEqual(keys,{})
  g.advanceFrame(.07)
  followPassenger(g,.07)
  assert.ok(g.cameraYaw>.55)
  for(const a of [c,p])assert.deepEqual([a.x,a.z,a.ground,a.yaw,a.speed],[21,45,7,1.75,13])
  assert.deepEqual(g.life.cars,[])
  g.ride()
  assert.equal(calls.at(-1),'leave')
  assert.equal(p.passenger,c)
  assert.equal(resetPassenger(g,{x:23,z:41,y:6,yaw:2}),true)
  assert.equal(g.vehicleView,'inside')
  assert.equal(p.passenger,null)
  assert.deepEqual([p.x,p.z,p.ground,p.yaw,p.speed],[23,41,6,2,0])
  followPassenger(g,.1)
  assert.equal(p.x,23)
  assert.equal(resetPassenger(g),false)
})

test('Death, missing host, reconnect and stale state leave no synthetic vehicle or phone overlay',()=>{
  for(const event of ['dead','missing','restart','ended']){
    const {g,me,host}=fixture()
    syncPassenger(g,me,[me,host])
    let closed=0
    g.phoneOnRide=true
    g.ui.close=()=>closed++
    if(event==='restart')resetPassenger(g)
    else {
      if(event==='dead')me.dead=true
      if(event==='ended')me.ridingWith=0
      syncPassenger(g,me,event==='missing'?[me]:[me,host])
    }
    assert.equal(g.player.passenger,null)
    assert.equal(closed,1)
    assert.deepEqual(g.life.cars,[])
  }
})

test('A late admission cannot take over a local taxi, transit trip or driver seat',()=>{
  for(const key of ['car','passenger']){
    const {g,me,host,calls}=fixture()
    const c=g.player[key]={x:0,z:1}
    syncPassenger(g,me,[me,host])
    assert.deepEqual(calls,['leave'])
    assert.equal(resetPassenger(g),false)
    syncPassenger(g,{...me,ridingWith:0},[me,host])
    assert.equal(g.player[key],c)
  }
})

test('Client sends a seat request then follows the driver until server exit, with no passenger movement packets',()=>{
  const {g,me,host}=fixture()
  const net=g.net=new Online(g,{message(){}},{team:'r',name:'Игрок'})
  const sent=[]
  Object.assign(net,{id:me.id,lastHp:100,connected:true,send(msg){sent.push(msg);return true}})
  Object.assign(host,{room:'',hp:100})
  const state=local=>net.receive({t:'state',players:[{...local,room:'',hp:100},host],cops:[],minutes:600,zones:[]})
  state({...me,ridingWith:0})
  g.ride()
  assert.deepEqual(sent.at(-1),{t:'ride',id:host.id,vehicle:host.vehicle})
  state(me)
  assert.ok(g.player.passenger.netRide)
  sent.length=0
  host.x+=6;host.speed=7
  state(me)
  net.frame(.04)
  assert.ok(g.player.x>4&&g.player.x<10)
  assert.equal(g.player.x,net.actors.get(host.id).x)
  net.move()
  net.attack(host,1)
  assert.equal(sent.length,0)
  g.ride()
  assert.deepEqual(sent,[{t:'exitRide'}])
  net.receive({t:'ejected',x:10,z:7,y:1,yaw:.3,vehicle:host.vehicle})
  assert.equal(g.player.passenger,null)
  assert.equal(g.player.x,10)
  assert.equal(sent.at(-1).car,'')
  assert.deepEqual(g.life.cars,[])
})

test('A passenger can use the phone and request exit from a shared trolleybus without a local ticket',()=>{
  const {g,me,host,calls}=fixture()
  Object.assign(host,{car:'trolley',routeNumber:'12',transitRider:true})
  me.seat=2
  syncPassenger(g,me,[me,host])
  assert.equal(g.player.passenger.trolley,true)
  const fields={b:{},span:{}}
  const row={isConnected:true,querySelector:k=>fields[k],lastElementChild:{disabled:true}}
  const ui={g,layer:{querySelector(){},classList:{toggle(){}}}}
  ridePhone(ui,'phone')
  assert.equal(g.phoneOnRide,true)
  ui.tripStrip=row
  tickRidePhone(ui)
  assert.equal(fields.b.textContent,'№ 12')
  assert.match(fields.span.textContent,/Саша/)
  assert.equal(row.lastElementChild.disabled,false)
  g.bus()
  assert.equal(calls.at(-1),'leave')
  assert.ok(g.player.passenger.netRide)
})

test('World simulation continues under a passenger phone without AI, fares or local motion taking over',()=>{
  const g=new Run({world:new World(data),mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.net={connected:true,targets:[],damage(){},actors:new Map()}
  g.load(true,null)
  g.ui={}
  g.input={clear(){},arms:{open:false},read(){assert.fail('read controls as a passenger')}}
  const {me,host}=fixture(),p=g.player,balance=g.money
  Object.assign(host,{x:p.x,z:p.z,y:p.ground||0,car:'taxi',ridingCab:true,speed:8})
  g.net.actors.set(host.id,host)
  me.seat=2
  syncPassenger(g,me,[me,host])
  const c=p.passenger,start=g.t
  for(const menu of [null,'phone','map']){
    g.menu=menu
    for(let i=0;i<20;i++){
      host.x+=.1
      followPassenger(g,1/30)
      g.advanceFrame(1/30)
    }
  }
  assert.ok(g.t>start+1.9)
  assert.equal(p.passenger,c)
  assert.equal(p.x,host.x)
  assert.equal(p.speed,8)
  assert.ok(!g.hire&&!c.hired&&c.cab)
  assert.equal(g.money,balance)
  assert.ok(!g.life.cars.includes(c))
})
