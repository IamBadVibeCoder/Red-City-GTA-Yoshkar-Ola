import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Arena} from '../online/arena.mjs'
import {weapons} from '../src/activities.js'

const flat={extent:{left:-500,right:500,top:-500,bottom:500},solid:()=>false,blocked:()=>false,
  wet:()=>false,floor:()=>0,safe:(x,z)=>({x,z}),nearest:()=>null}
const driving={car:'sedan',vehicle:313,paint:0x74a55a,share:true,drop:true,anim:'drive'}
function move(g,p,fields={},now=7000){
  g.receive(p,{t:'move',x:p.x,z:p.z,yaw:0,...fields},now)
}
function setup(fields={},count=3){
  const g=new Arena({world:flat,now:0,random:()=>0,zones:[],weapons,
    spawns:{r:[{x:0,z:0}],s:[{x:3,z:0}]}})
  const players=Array.from({length:count},(_,i)=>{
    const messages=[]
    const p=g.join({token:i.toString(16).padStart(64,'0'),team:i?'s':'r',name:'Игрок '+i},
      m=>messages.push(m),0)
    p.messages=messages
    move(g,p,i?{x:2,z:0}:{...driving,...fields})
    return p
  })
  const ask=(p,t='ride',now=7100,host=players[0])=>g.receive(p,{t,id:host.id,vehicle:host.vehicle},now)
  const view=p=>g.state().players.find(q=>q.id===p.id)
  return {g,players,ask,view}
}

test('Seats are exclusive, passenger movement and attacks are ignored, and the last position follows the driver',()=>{
  const {g,players:[host,a,b,c,d],ask,view}=setup({},5)
  for(const p of [a,b,c,d])ask(p)
  assert.deepEqual([a,b,c,d].map(p=>p.seat),[1,2,3,0])
  assert.equal(d.messages.at(-1).t,'error')
  assert.equal(view(a).ridingWith,host.id)
  assert.equal(view(a).car,'')
  assert.equal(view(a).vehicle,0)
  move(g,a,{x:10,z:10,room:'6',car:'taxi',vehicle:5},7200)
  g.receive(a,{t:'hit',id:host.id,weapon:'fist'},7300)
  assert.equal(host.hp,100)
  assert.equal(a.x,0)
  assert.equal(a.room,'')
  assert.equal(a.car,'')
  move(g,host,{...driving,x:20.3,z:-5.2,y:.5,yaw:1.75,speed:14},7600)
  g.receive(host,{t:'hit',id:b.id,weapon:'car'},7650)
  assert.equal(b.hp,100)
  assert.deepEqual([a.x,a.z,a.y,a.yaw,a.speed],[20.3,-5.2,.5,1.75,14])
  g.leave(a,7700)
  assert.deepEqual(a.profile.location,{x:20,z:-5,yaw:1.75})
  assert.equal(g.parked.size,0)
  move(g,host,{...driving,x:2,z:0},8000)
  ask(d,'ride',8100)
  assert.equal(d.seat,1)
  g.leave(host,8200)
  assert.equal(g.parked.size,1)
  for(const p of [b,c,d]){
    assert.equal(p.messages.at(-1).t,'ejected')
    assert.equal(p.ridingWith,0)
    assert.equal(p.profile.location.x,p.x)
    assert.ok(Math.hypot(p.x-host.x,p.z-host.z)>2)
  }
  assert.equal(new Set([b,c,d].map(p=>p.x+','+p.z)).size,3)
})

test('Taxi and transit passengers reserve the first seat and cannot be displaced. Bus model sets capacity',()=>{
  for(const [car,routeNumber,shortBus,limit] of [
    ['taxi',undefined,undefined,3],['bus','2А',true,10],['bus','22К',false,14],
    ['bus','22К',undefined,9],['bus','24-П',false,19],['trolley','М8',false,9]
  ]){
    const {players:[host,...others],ask,view}=setup({car,routeNumber,shortBus,
      ridingCab:car==='taxi',transitRider:car!=='taxi',drop:false},limit+1)
    assert.equal(view(host).routeNumber,routeNumber)
    assert.equal(view(host).shortBus,shortBus)
    assert.equal(view(host).share,true)
    assert.ok(view(host).ridingCab||view(host).transitRider)
    for(let i=0;i<others.length;i++){
      ask(others[i])
      assert.equal(others[i].seat,i===limit-1?0:i+2)
    }
    ask(others.at(-1),'seize',7700)
    assert.equal(others.at(-1).messages.at(-1).t,'error')
    assert.equal(host.car,car)
  }
})

test('Stealing transfers the same vehicle and its full cabin exactly once, including non-droppable buses and trucks',()=>{
  for(const car of ['sedan','bus','trolley','lorry','tipper','taxi']){
    const transit=car==='bus'||car==='trolley'
    const info={car,drop:car==='sedan',routeNumber:transit?'М11':undefined,shortBus:transit?false:undefined}
    const {g,players:[old,guest,next,third],ask,view}=setup(info,4)
    ask(guest)
    ask(next,'seize')
    const out=old.messages.at(-1),inbound=next.messages.at(-1)
    assert.equal(out.t,'ejected')
    assert.equal(out.driver,true)
    assert.equal(out.vehicle,313)
    assert.equal(inbound.t,'seized')
    assert.equal(inbound.vehicle,313)
    assert.equal(inbound.car,car)
    assert.equal(inbound.routeNumber,info.routeNumber)
    assert.equal(inbound.shortBus,info.shortBus)
    assert.equal(inbound.paint,driving.paint)
    assert.equal(view(guest).ridingWith,next.id)
    assert.equal(view(guest).seat,1)
    assert.equal(view(old).vehicle,0)
    assert.equal(view(next).vehicle,313)
    // Both clients had a move in flight when the snapshot changed.
    move(g,old,{...driving,...info},7150)
    move(g,next,{},7150)
    assert.equal(next.vehicle,313)
    assert.equal(old.car,'')
    assert.equal(g.parked.size,0)
    for(const p of [old,next])g.receive(p,{t:'rideAck',vehicle:313},7200)
    ask(third,'seize',7250,next)
    assert.equal(third.messages.at(-1).t,'error')
    move(g,next,{...driving,...info,x:6},7400)
    assert.equal(guest.x,6)
    g.leave(old,7500)
    assert.equal(g.parked.size,0)
    move(g,next,{},7800)
    assert.equal(g.parked.size,info.drop?1:0)
    assert.equal(guest.messages.at(-1).t,'ejected')
    assert.equal(guest.messages.at(-1).driver,false)
    assert.equal(guest.ridingWith,0)
  }
})

test('No boarding through walls, from rooms, at speed, in restricted vehicles or with stale IDs',()=>{
  for(const [fields,guest,wall=false] of [
    [{share:false},{}],[{share:1},{}],[{car:'train'},{}],[{car:'boat'},{}],
    [{car:'scooter'},{}],[{car:'constructor'},{}],[{speed:-4},{}],[{room:'22'},{}],
    [{},{room:'31'}],[{},{car:'van'}],[{},{x:8}],[{},{y:4}],[{},{anim:'swim'}],[{},{},true]
  ]){
    const {g,players:[host,p],ask}=setup(fields)
    move(g,p,guest,7050)
    if(wall)g.world={...flat,solid:()=>true}
    ask(p)
    ask(p,'seize',7700)
    assert.deepEqual(p.messages.slice(-2).map(m=>m.t),['error','error'])
    assert.equal(p.ridingWith,0)
    assert.equal(host.vehicle,313)
  }
  const {g,players:[host,p],ask,view}=setup({car:'bus',routeNumber:{endsWith:0},shortBus:'true'})
  assert.equal(view(host).routeNumber,undefined)
  assert.equal(view(host).shortBus,undefined)
  g.receive(p,{t:'seize',id:host.id,vehicle:312},7100)
  assert.equal(p.messages.at(-1).t,'error')
  ask(p,'ride',7101)
  assert.equal(p.ridingWith,0)
  move(g,host,{...driving,car:'bus',routeNumber:'arbitrary',speed:2.5},7500)
  assert.equal(view(host).routeNumber,undefined)
  ask(p,'seize',7700)
  assert.equal(host.car,'bus')
  ask(p,'ride',8300)
  assert.equal(p.ridingWith,host.id)
})

test('Exit works while moving, avoids obstacles, and late packets are ignored until matching ACK or timeout',()=>{
  const {g,players:[host,p,q],ask}=setup()
  ask(p);ask(q)
  move(g,host,{...driving,x:10,speed:24},7500)
  g.world={...flat,wet:x=>x>=10,blocked:(x,z)=>z>=0}
  for(const guest of [p,q]){
    ask(guest,'exitRide',7550)
    assert.equal(guest.messages.at(-1).t,'ejected')
    assert.ok(guest.x<10&&guest.z<0)
    g.receive(guest,{t:'rideAck',vehicle:312},7600)
    move(g,guest,{yaw:1},7700)
    assert.equal(guest.yaw,0)
  }
  g.receive(p,{t:'rideAck',vehicle:313},7800)
  move(g,p,{yaw:1},7900)
  move(g,q,{yaw:1},10600)
  assert.equal(p.yaw,1)
  assert.equal(q.yaw,1)
  assert.equal(g.parked.size,0)
})

test('A crowded bus can unload through either door when the centre lacks a clear pavement',()=>{
  const {g,players:[host,p,q],ask}=setup({car:'bus',drop:false})
  ask(p);ask(q)
  g.world={...flat,blocked:(x,z)=>x!==3||Math.abs(z)!==5}
  g.leave(host,7200)
  assert.deepEqual([p.x,p.z,q.x,q.z],[3,-5,3,5])
})

test('Death, room changes and vehicle swaps never leave ghost passengers',()=>{
  for(const change of [{car:'van'},{vehicle:999},{room:'10'},{share:false},null]){
    const {g,players:[host,p,q],ask}=setup()
    ask(p);ask(q)
    g.damage(p,100,null,7300)
    assert.equal(p.ridingWith,0)
    assert.equal(p.profile.location,undefined)
    assert.equal(host.riders.size,1)
    if(change)move(g,host,{...driving,...change},7400)
    else g.damage(host,100,null,7400)
    assert.equal(q.ridingWith,0)
    assert.equal(q.messages.at(-1).t,'ejected')
    assert.equal(host.riders,null)
    assert.equal(g.parked.size,change?0:1)
  }
})
