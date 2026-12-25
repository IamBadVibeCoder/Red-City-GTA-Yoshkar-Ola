import {nameColour} from '../src/net/relations.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Online,roomKey,onlineSlot,identity} from '../src/net/client.js'
import {restoreArms} from '../src/activities.js'
import {Run} from '../src/run.js'
import {skipCab} from '../src/hire.js'
import {railSkipTarget} from '../src/life/rail-ticket.js'

function client(){
  const p={x:1,z:2,hp:100,yaw:0}
  const g={player:p,life:{cars:[]},weapon:1}
  const n=g.net=new Online(g,{message(){}},{team:'r',name:'Игрок'})
  n.id=1;n.connected=true;n.lastHp=100
  const sent=[]
  n.send=msg=>sent.push(msg)
  return {p,g,n,sent}
}

test('Online profile uses a separate identity and never invokes the offline save path',()=>{
  const storage=new Map([['red-city-blues-1','story']])
  globalThis.localStorage={getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)}
  try{
    const token=identity()
    assert.match(token,/^[a-f0-9]{64}$/)
    assert.equal(token,identity())
    const {g}=client()
    const slot=onlineSlot({x:12,z:54,yaw:1,minutes:920})
    assert.deepEqual(Object.keys(slot),['explore'])
    assert.equal(slot.explore.location.z,54)
    restoreArms(g,slot.explore)
    assert.equal(g.weapon,1)
    assert.equal(g.clip[1],12)
    assert.equal(g.rounds[1],84)
    Run.prototype.save.call(g)
    assert.equal(storage.get('red-city-blues-1'),'story')
    assert.equal(storage.size,2)
  }finally{delete globalThis.localStorage}
})
test('Interior identity follows shared entrances, distinct tenants and separate floors',()=>{
  const hall={name:'Эссен',type:'mall'},shop={name:'Acoola'}
  const a={id:2040,tenants:[hall,shop]},b={id:2042,arcadeEntry:hall,tenants:[]}
  const game={door:a,tenant:hall,room:{}}
  const main=roomKey(game)
  game.door=b
  assert.equal(roomKey(game),main)
  game.room.door=a;game.tenant=shop
  assert.equal(roomKey(game),'2040:1')
  game.room.suite=true
  assert.notEqual(roomKey(game),'2040:1')
  game.room={home:{}};game.tenant={type:'residential',floor:1}
  const first=roomKey(game)
  game.tenant.floor=2
  assert.notEqual(roomKey(game),first)
  game.room=null
  assert.equal(roomKey(game),'')
})
test('Only living peers in the same scene are valid targets and stale records disappear',()=>{
  const {n,g}=client()
  const b={id:2,x:3,z:2,yaw:0,y:5.76,hp:100,room:'',team:'s'}
  const ctx=players=>{n.syncEntities({players,cops:[]});n.frame(.1)}
  ctx([b,{...b,id:3,room:'10:0'},{...b,id:4,dead:true}])
  assert.deepEqual(n.targets.map(p=>p.id),[2])
  assert.equal(n.targets[0].ground,b.y)
  assert.ok(n.targets[0].hostile)
  g.room={};g.door={id:10,tenants:[g.tenant]}
  ctx([{...b,id:3,room:'10:0'}])
  assert.deepEqual(n.targets.map(p=>p.id),[3])
  assert.equal(n.actors.size,1)
  ctx([])
  assert.equal(n.targets.length,0)
})
test('A local vehicle can be re-entered, shared taxis keep their model, malformed variants are ignored',()=>{
  const {p,n,g,sent}=client()
  const c=p.car={owned:true,hp:100,variant:1,netId:999}
  n.move()
  assert.equal(sent.at(-1).vehicle,0)
  p.car=null;n.move()
  assert.equal(c.netId,0)
  n.syncCars([{x:1,z:3,id:10,car:'taxi',paint:0x72232c},{x:1,z:3,id:11,car:'900'}])
  assert.equal(g.life.cars.length,1)
  p.car=g.life.cars[0]
  n.move()
  assert.equal(sent.at(-1).car,'taxi')
  assert.equal(sent.at(-1).vehicle,10)
  assert.equal(sent.at(-1).drop,true)
  n.syncCars([])
  assert.ok(g.life.cars.includes(p.car))
  p.car=null;n.move()
  n.syncCars([{x:1,z:3,id:10,car:'taxi',paint:0x72232c}])
  assert.equal(g.life.cars.length,1)
  n.syncCars([])
  assert.equal(g.life.cars.length,0)
})
test('Local health deltas are forwarded once and travel skips cannot debit or teleport',()=>{
  const {p,n,g,sent}=client()
  p.hp-=39;n.damage();n.damage()
  p.hp+=12;n.damage();n.damage()
  assert.deepEqual(sent,[{t:'hurt',amount:39},{t:'heal',amount:12}])
  g.money=512;g.hire={paid:true}
  assert.equal(skipCab(g),false)
  assert.equal(railSkipTarget(g),null)
  assert.equal(g.money,512)
})
test('Names are green for allies and red for enemies from either perspective',()=>{
  for(const [a,b] of [['s','r'],['r','s']]){
    assert.equal(nameColour(a,a),'#6aff9a')
    assert.equal(nameColour(a,b),'#ff716b')
  }
})

test('A hired taxi shows a rider only until exit, including a change to the same taxi as driver',()=>{
  const {p,n,sent}=client()
  const cab=p.passenger={hired:true,cab:true,color:0xffbb29,speed:9,yaw:.3}
  n.move()
  assert.equal(sent.at(-1).car,'taxi')
  assert.equal(sent.at(-1).ridingCab,true)
  assert.equal(sent.at(-1).drop,false)
  p.passenger=null
  p.car=cab
  n.move()
  assert.equal(sent.at(-1).ridingCab,undefined)
  const peer={...sent[0],id:2,team:'s'}
  n.syncEntities({players:[peer],cops:[]})
  assert.equal(n.actors.get(2).ridingCab,true)
  n.syncEntities({players:[{...sent[1],id:2,team:'s'}],cops:[]})
  assert.equal(n.actors.get(2).ridingCab,false)
})

test('RTT waits for the opening frames, excludes stale replies and retries a missed send',()=>{
  const {n,sent}=client()
  n.ui.update=()=>{}
  n.last=performance.now()
  n.lastSent=Infinity
  n.targets=[]
  n.resetPing()
  n.tick()
  n.frame(0.1)
  n.tick()
  assert.equal(sent.length,0)
  n.frame(0.1)
  const deliver=n.send
  n.send=()=>false
  n.tick()
  assert.equal(n.probe,null)
  n.send=deliver
  n.tick()
  assert.equal(sent[0].t,'ping')
  n.receive({t:'pong',n:sent[0].n-1})
  assert.equal(n.ping,null)
  n.receive({t:'pong',n:sent[0].n})
  assert.ok(Number.isFinite(n.ping))
  n.resetPing()
  n.receive({t:'pong',n:sent[0].n})
  assert.equal(n.ping,null)
})

test('A full player car cannot accept an extra passenger, but can change drivers',()=>{
  const {p,n,g,sent}=client()
  const peer={id:2,x:3,z:2,y:0,yaw:0,car:'sport',hp:100,speed:0,vehicle:108,share:true}
  n.peers=[peer]
  const hints=[]
  g.hint=s=>hints.push(s)
  n.rideSeats=new Map([[2,[null,{id:5}]]])
  assert.equal(n.rideTarget.canBoard,false)
  assert.equal(n.rideTarget.canSeize,true)
  n.boardPassenger()
  assert.equal(hints.length,1)
  assert.equal(sent.length,0)
  n.seizeCar()
  assert.deepEqual(sent.at(-1),{t:'seize',id:2,vehicle:108})
  n.receive({...peer,t:'seized',paint:0x707070})
  assert.equal(p.car.model,'sport')
  assert.equal(p.car.netId,108)
  assert.equal(g.life.cars.length,1)
  assert.deepEqual(sent.at(-2),{t:'rideAck',vehicle:108})
  assert.equal(sent.at(-1).car,'sport')
  n.receive({t:'ejected',driver:true,vehicle:108,x:4,z:5,yaw:0})
  assert.equal(p.car,null)
  assert.equal(g.life.cars.length,0)
  assert.deepEqual([p.x,p.z],[4,5])
  assert.equal(sent.at(-1).car,'')
})

test('A late passenger cancellation does not eject a new local driver',()=>{
  const {p,n,g,sent}=client()
  g.hint=()=>{}
  const car=p.car={variant:0,x:1,z:2,owned:true,driven:true}
  g.life.cars.push(car)
  n.receive({t:'ejected',driver:false,vehicle:106,x:9,z:5,yaw:0})
  assert.equal(p.car,car)
  assert.deepEqual(g.life.cars,[car])
  assert.deepEqual([p.x,p.z],[1,2])
  assert.deepEqual(sent.at(-2),{t:'rideAck',vehicle:106})
})
