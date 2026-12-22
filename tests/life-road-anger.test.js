import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life/index.js'
import {makeCar} from '../src/life/traffic.js'
import {World} from '../src/geo/index.js'
import {driveCar} from '../src/vehicles/handling.js'
import {driverVariant} from '../src/life/fleet.js'
import {doorPoint} from '../src/life/door-room.js'
import {takeDriver} from '../src/life/motorists.js'

function town(priority,{busy=false,urgent=false,bridge=false}={}){
  const world=new World({
    bounds:[-400,-900,400,-900,400,400,-400,400],buildings:[],areas:[],lights:[],
    roads:[{type:'secondary',width:13.4,bridge,p:[0,300,0,-800]}],
  })
  let horns=0
  const life=new Life(world,{quality:0,busy:()=>busy,urgent:()=>urgent,roadHorn:()=>horns++})
  life.refreshAt=life.nextRoad=Infinity
  const car=makeCar(life,world.segments[0],300,1,0)
  Object.assign(car,{style:1,priority,speed:0})
  const own=makeCar(life,world.segments[0],295.551,1,0)
  Object.assign(own,{owned:true,driven:true,speed:0})
  const player=life.player={x:own.x,z:own.z,yaw:own.yaw,hp:100,speed:0,car:own}
  life.cars.push(car,own)
  const tick=seconds=>{
    for(let i=0;i<Math.round(30*seconds);i++)life.update(1/30,player)
  }
  return {life,car,player,own,tick,horns:()=>horns,hit:(impact,approach=impact)=>life.contactCar(car,impact,approach)}
}

test('Contact keeps trivial nudges, rear impacts and protected vehicles out of roadside arguments',()=>{
  for(const flags of [{transit:true},{police:true},{emergency:true},{chase:true},{hired:true},{parked:true},
    {slot:0},{driven:true},{owned:true},{borrowed:true},{uncrewed:true},{parkingMove:{}},{production:true},{bike:true}]){
    const {hit,car,life,horns}=town(1)
    Object.assign(car,flags)
    hit(9)
    assert.equal(horns(),0,JSON.stringify(flags))
    assert.equal(life.roadEvent,null)
    assert.ok(!car.pullOff)
  }
  const {hit,life,horns}=town(1)
  hit(.4);hit(2.94);hit(7,.5);hit(19,3.8)
  assert.equal(horns(),0)
  assert.equal(life.roadEvent,null)
})

test('Independent bumps can provoke a second reaction. One sustained push cannot loop the horn',()=>{
  const {life,car,hit,horns}=town(.53)
  hit(5)
  assert.equal(life.roadEvent.mode,'settle')
  for(let i=0;i<32;i++){life.time+=.06;hit(5)}
  assert.equal(life.roadEvent.mode,'settle')
  life.time+=1.2
  hit(5)
  assert.equal(life.roadEvent.mode,'argue')
  assert.equal(life.roadEvent.hits,2)
  assert.equal(horns(),1)
  assert.ok(car.pullOff)
})

test('Same impact can startle, send a driver on their way or make them stop and exit',()=>{
  const freeze=town(.035),away=town(.47),angry=town(.97,{busy:true})
  for(const h of [freeze,away,angry])h.hit(9)
  assert.equal(freeze.life.roadEvent.mode,'freeze')
  assert.equal(away.life.roadEvent,null)
  assert.ok(away.car.escapeUntil>0)
  assert.equal(angry.life.roadEvent.mode,'argue')
  for(const h of [freeze,away,angry])h.tick(1.05)
  assert.ok(away.car.speed>2)
  assert.equal(freeze.car.speed,0)
  assert.equal(angry.car.speed,0)
  assert.ok(angry.car.pickupDoors[0]&&angry.car.uncrewed)
  const driver=angry.life.roadDriver.n
  assert.ok(driver.ride?.driver)
  assert.equal(driver.variant,driverVariant(angry.car))
  angry.tick(.93)
  assert.ok(driver.confront)
  assert.equal(driver.ride,null)
  assert.equal(angry.life.wanted,0)
  assert.equal(angry.life.pending,null)
  freeze.tick(1.6)
  assert.ok(freeze.car.speed>0&&!freeze.car.pullOff&&!freeze.car.hazard)
  assert.equal(freeze.life.people.length,0)
  angry.tick(12)
  assert.ok(!angry.life.roadDriver&&!angry.car.parked&&!angry.car.hazard)
  assert.equal(angry.life.people.length,0)
  assert.equal(angry.car.driverVariant,driver.variant)
  assert.ok(angry.car.speed>0&&angry.car.route)
})

test('A driver retreats from a drawn weapon and never takes a stolen car back from the player',()=>{
  const {life,player,car,hit,tick}=town(.96)
  hit(9)
  tick(2)
  const driver=life.roadDriver.n
  assert.ok(driver.confront?.fight)
  Object.assign(player,{car:null,armed:true})
  tick(.3)
  assert.ok(!driver.confront&&driver.alarm>life.time&&!driver.ride)
  assert.ok(takeDriver(life,car))
  car.driven=true
  Object.assign(player,{car,armed:false,x:car.x,z:car.z})
  tick(9)
  assert.ok(!life.roadDriver&&!car.driverTrip&&!car.route&&car.driven)
})

test('A real contact from driveCar uses the incoming speed and keeps the driver seated until stopped',()=>{
  const {life,player,own,car,tick}=town(.94)
  own.speed=player.speed=10
  const impact=driveCar(own,{gas:0,steer:0},1/30,life.world,life)
  assert.ok(impact>9)
  assert.equal(own.hitCar,car)
  assert.equal(life.roadEvent.impact,impact)
  own.speed=player.speed=0
  tick(.4)
  assert.ok(car.speed>0)
  assert.equal(life.people.length,0)
  tick(1.9)
  assert.equal(car.speed,0)
  assert.ok(car.uncrewed)
})

test('Door stays shut on a bridge, by a passing vehicle, at gunpoint, on a timed job and with passengers',()=>{
  for(const flag of ['bridge','lane','reverse','gun','shots','timer','riders','moving']){
    const {life,hit,player,car,tick}=town(.99,{urgent:flag==='timer',bridge:flag==='bridge'})
    if(flag==='riders'){car.civilianSeats=true;car.passengers=1}
    hit(9)
    if(flag==='gun')Object.assign(player,{car:null,armed:true})
    if(flag==='shots')life.gunfire(player)
    if(flag==='moving')player.speed=7
    if(flag==='lane'||flag==='reverse'){
      const door=doorPoint(car,0,.72)
      const speed=flag==='lane'?12:-12
      life.cars.push({...door,z:door.z+speed,speed,yaw:0,driven:true,variant:0,hp:100})
    }
    tick(4.5)
    assert.ok(!car.uncrewed&&!car.driverTrip&&!car.pullOff,flag)
    assert.ok(!life.roadDriver&&life.people.length===0,flag)
  }
})
