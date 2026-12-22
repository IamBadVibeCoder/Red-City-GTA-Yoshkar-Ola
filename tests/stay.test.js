import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {venue} from '../src/indoors/index.js'
import {rest,restLimit,advanceTime,leftInRoom} from '../src/stay.js'
import {forecast} from '../src/render/sky.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const hotels=world.doors.flatMap(d=>d.tenants.filter(t=>venue(t).category==='hotel').map(t=>[d,t]))
const [azimut,t]=hotels.find(([d])=>d.id===2166)
function make(door=azimut,saved=null){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{explore:{location:{x:door.x+door.nx,z:door.z+door.nz,yaw:0},hp:31,minutes:1362}})
  return g
}
function desk(g,d=azimut,tenant=t){
  g.enter(d,tenant)
  Object.assign(g.player,g.room.counter)
}
function pay(g){
  const lobby=g.room
  g.transaction()
  assert.ok(g.room?.suite,g.tenant.name)
  assert.equal(g.reception.room,lobby)
  return g.room.suite
}
test('Гостиницы дают отдельный номер на сутки. Вахты студенческих общежитий работают отдельно',()=>{
  assert.ok(hotels.length>=20)
  for(const [d,tenant] of hotels){
    assert.notEqual(tenant.type,'dormitory')
    const g=make(d)
    desk(g,d,tenant)
    const lobby=g.room
    const suite=pay(g)
    assert.equal(g.money,1470)
    assert.ok(leftInRoom(g)===1440)
    assert.equal(g.player.hp,31)
    assert.equal(g.room.clerk,null)
    assert.ok(!g.room.blocked(g.player.x,g.player.z,.33))
    Object.assign(g.player,suite.bed)
    assert.equal(g.interaction[1],'rest',tenant.name)
    Object.assign(g.player,g.room.exit)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.equal(g.room,lobby)
    assert.ok(dist(g.room.counter,g.player)<.51)
    pay(g)
    assert.equal(g.money,1470)
    g.leave(false,true)
    assert.equal(g.reception,null)
    assert.equal(g.room,null)
  }
  assert.equal(venue(world.doors[102].tenants[0]).category,'government')
  assert.equal(venue(world.doors[1195].tenants[0]).category,'temple')
})
test('Одна вода за бронь, восстановление этажа, подъём после полуночи, окончание брони',()=>{
  const g=make()
  desk(g)
  const {pickup,bed}=pay(g)
  assert.equal(rest(g,2),false)
  Object.assign(g.player,pickup)
  assert.equal(g.interaction[1],'water')
  g.action()
  assert.equal(g.inventory['Вода'],1)
  assert.notEqual(g.interaction?.[1],'water')
  Object.assign(g.player,bed)
  assert.ok(!g.room.blocked(bed.x,bed.z,.33))
  g.save()
  const b=make(azimut,structuredClone(g.runs))
  assert.equal(b.room?.suite?.label,g.room.suite.label)
  assert.equal(b.money,1470)
  assert.equal(b.interaction[1],'rest')
  assert.equal(rest(b,0),false)
  assert.equal(rest(b,2),true)
  assert.equal(b.day,1)
  assert.equal(b.minutes,42)
  assert.deepEqual(b.weather,forecast(42,1))
  assert.equal(b.player.hp,61)
  assert.equal(leftInRoom(b),1320)
  Object.assign(b.player,b.room.suite.pickup)
  assert.notEqual(b.interaction?.[1],'water')
  b.leave()
  advanceTime(b,1275)
  pay(b)
  Object.assign(b.player,b.room.suite.bed)
  assert.equal(restLimit(b),1)
  assert.equal(rest(b,12),false)
  assert.equal(rest(b,1),true)
  assert.equal(b.player.hp,72)
  assert.equal(b.reception,null)
  assert.equal(leftInRoom(b),0)
  pay(b)
  assert.equal(b.money,740)
  advanceTime(b,1440)
  b.step(.01,{})
  assert.equal(b.reception,null)
  assert.equal(b.tenant.name,t.name)
  b.leave()
  g.leave(false,true)
})
test('Нельзя получить номер без денег, под розыском, с пассажирами или до окончания срочной поездки',()=>{
  for(const key of ['money','wanted','passengers','remaining']){
    const g=make()
    desk(g)
    if(key==='wanted')g.life.report('mission',g.outside,1,true)
    else g[key]=1
    const money=g.money
    g.transaction()
    assert.equal(g.reception,null,key)
    assert.equal(g.money,money)
    g.leave()
  }
})
