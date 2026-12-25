import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join as path} from 'node:path'
import {Arena} from '../online/arena.mjs'
import {store} from '../online/store.mjs'
import {weapons} from '../src/activities.js'
import {World} from '../src/geo/index.js'
import {zones as city,spawns as home} from '../src/net/world.js'
import map from '../public/data/world.json' with {type:'json'}

const flat={extent:{left:-1000,right:1000,top:-1000,bottom:1000},solid:()=>false,blocked:()=>false,
  wet:()=>false,floor:()=>0,safe:(x,z)=>({x,z}),nearest:()=>null}
const game=(opts={})=>new Arena({world:flat,now:0,random:()=>0,
  zones:[{id:'east',name:'Бульвар',x:0,z:0,radius:14}],weapons,
  spawns:{r:[{x:0,z:0,yaw:0}],s:[{x:0,z:-12,yaw:Math.PI}]},...opts})
const creds=(i,team='r')=>({token:i.toString(16).padStart(64,'0'),team,name:'Сосед '+i})
function player(g,i,team='r',t=0){
  const messages=[]
  const p=g.join(creds(i,team),m=>messages.push(m),t)
  assert.ok(p,messages[0]?.text)
  p.messages=messages
  return p
}
function move(g,p,fields={},now=7000){
  g.receive(p,{t:'move',x:p.x,z:p.z,yaw:p.yaw,weapon:1,...fields},now)
}

test('Both teams use clear spawns in the right neighbourhood. Every point is reachable.',()=>{
  const world=new World(map,{consume:true})
  const g=game({world,zones:city,spawns:home})
  for(const a of [...home.r,...home.s,...city]){
    assert.equal(world.blocked(a.x,a.z,.42),false)
    assert.ok(!world.wet(a.x,a.z))
  }
  for(let i=0;i<32;i++){
    const p=player(g,i,i%2?'s':'r')
    assert.ok(home[p.team].some(a=>Math.hypot(p.x-a.x,p.z-a.z)<10))
    assert.ok(!world.blocked(p.x,p.z,.4)&&!world.wet(p.x,p.z))
  }
  assert.equal(g.join(creds(33),()=>{},0),null)
  const state=g.state()
  assert.equal(state.players.length,32)
  assert.equal(state.minutes,840)
  assert.ok(state.players.every(p=>!('uuid' in p)&&!('token' in p)))
  assert.equal(new Set(state.players.map(p=>p.id)).size,32)
  const b=world.buildings[29040]
  assert.equal(g.clear({x:b.x-140,z:b.z,y:0},{x:b.x+140,z:b.z,y:0}),false)
})

test('Tokens are unique. Team chat is private and the shared channel reaches both sides.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s'),c=player(g,3)
  assert.equal(g.join({...creds(1),name:'Клон'},()=>{},0),null)
  assert.equal(g.join({...creds(4),name:'СОСЕД 1'},()=>{},0),null)
  g.receive(a,{t:'chat',scope:'team',text:'  Сбор\nу <парка> '},1)
  assert.equal(c.messages.at(-1).text,'Сбор у парка')
  assert.equal(b.messages.at(-1).t,'welcome')
  g.receive(a,{t:'chat',scope:'all',text:'Спам'},100)
  assert.equal(b.messages.at(-1).t,'welcome')
  g.receive(a,{t:'chat',scope:'all',text:'Командам привет'},1400)
  assert.equal(b.messages.at(-1).text,'Командам привет')
  assert.equal(a.messages.at(-1).name,'Сосед 1')
})

test('Spawn protection, range, aim, walls and rate of fire are enforced server side.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s')
  Object.assign(b,{x:0,z:-10})
  move(g,a,{},1000)
  const fire=t=>g.receive(a,{t:'hit',id:b.id,weapon:1,damage:10000},t)
  fire(3000)
  assert.equal(b.hp,100)
  b.z=-76;fire(6100)
  b.z=15;fire(6500)
  b.z=-10
  g.world={...flat,solid:(x,y,z)=>z< -5}
  fire(6900)
  assert.equal(b.hp,100)
  g.world=flat
  fire(7300);fire(7310)
  assert.equal(b.hp,61)
  fire(7700);fire(8100);fire(8500)
  assert.equal(b.hp,0)
  assert.equal(a.profile.rep,5)
  assert.equal(a.profile.kills,1)
  assert.equal(b.profile.deaths,1)
  g.tick(13200)
  assert.equal(b.hp,100)
  assert.equal(b.messages.at(-1).t,'spawn')
  assert.ok(g.state().players[1].shield)
  move(g,a,{x:800,z:-200},13200)
  assert.equal(a.messages.at(-1).t,'correct')
  assert.equal(a.x,0)
})

test('Shared police pursue both shooters. A bystander stays neutral.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s'),c=player(g,3)
  move(g,a);move(g,b)
  for(const p of [a,b])g.receive(p,{t:'fire',weapon:'1'},7200)
  g.tick(11500)
  const state=g.state()
  assert.equal(state.cops.length,6)
  assert.deepEqual(state.players.map(p=>p.wanted),[3,3,0])
  for(const u of g.patrols.units.values())assert.ok(u.target!==c.id)
  for(let i=0;i<71;i++)g.tick(11600+i*100)
  assert.ok(a.hp<100||b.hp<100)
  assert.equal(c.hp,100)
  const officer=Array.from(g.patrols.units.values())[0]
  Object.assign(officer,{x:c.x,z:c.z-4})
  move(g,c,{weapon:8,yaw:0},19200)
  g.receive(c,{t:'hit',id:officer.id,weapon:'8'},19200)
  assert.equal(officer.hp,0)
  assert.equal(c.profile.rep,0)
})

test('A teammate kill subtracts respect. Scores survive restarts without including chat or tokens in the scoreboard.',t=>{
  const dir=mkdtempSync(path(tmpdir(),'red-city-score-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const db=store(dir),g=game(db),a=player(g,1),b=player(g,2)
  Object.assign(b,{x:0,z:-4})
  move(g,a,{weapon:8},7000)
  g.receive(a,{t:'chat',scope:'all',text:'не хранить'},7300)
  g.receive(a,{t:'hit',id:b.id,weapon:8},7400)
  assert.equal(a.profile.rep,-10)
  assert.equal(a.profile.kills,0)
  g.leave(a,7500)
  db.flush()
  const file=readFileSync(path(dir,'scores-v1.json'),'utf8')
  assert.ok(!file.includes(creds(1).token)&&!file.includes('не хранить'))
  const next=game(store(dir))
  assert.equal(next.join(creds(1,'s'),()=>{},7600),null)
  const q=player(next,1,'r',7600)
  assert.equal(q.profile.rep,-10)
  next.leave(q,8000)
  assert.equal(player(next,1,'s',68100).team,'s')
})

test('Contested points pause. Winner gains hot-zone respect and a recurring team score.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s')
  Object.assign(b,{x:0,z:-12})
  for(let i=1;i<=200;i++){
    move(g,a,{},i*100);move(g,b,{},i*100)
    g.tick(i*100)
  }
  assert.equal(g.state().zones[0].progress,0)
  g.leave(b,20000)
  for(let i=201;i<=501;i++){
    move(g,a,{},i*100)
    g.tick(i*100)
  }
  assert.equal(g.state().zones[0].owner,'r')
  assert.equal(a.profile.rep,20)
  assert.equal(g.state().scores.r,2)
  assert.equal(g.data.owners.east,'r')
})

test('Abandoned cars can change hands, but two players cannot drive the same car.',()=>{
  const g=game(),a=player(g,1),b=player(g,2)
  const driving={car:'retro',vehicle:753,paint:0x001122,drop:true}
  move(g,a,driving)
  move(g,b,driving)
  assert.equal(b.messages.at(-1).t,'taken')
  assert.equal(b.car,'')
  move(g,a,{},7400)
  assert.equal(g.state().cars[0].id,753)
  move(g,b,driving,7600)
  assert.equal(g.state().cars.length,0)
  assert.equal(b.vehicle,753)
  move(g,b,{},7800)
  assert.equal(g.state().cars.length,1)
  g.tick(98000)
  assert.equal(g.state().cars.length,0)
})

test('Indoor fights stay inside a single unit, including residential floors. Healing is capped.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s')
  move(g,a,{room:'2040:7',x:0,z:0})
  move(g,b,{room:'2042:22',x:0,z:-5})
  const shoot=t=>g.receive(a,{t:'hit',id:b.id,weapon:1},t)
  shoot(7300)
  assert.equal(b.hp,100)
  move(g,b,{room:'2040:7'},7500)
  shoot(7900)
  assert.equal(b.hp,61)
  shoot(8400)
  assert.equal(b.hp,22)
  g.receive(b,{t:'heal',amount:9999},8600)
  assert.equal(b.hp,82)
  move(g,a,{room:'300:-1:2'},9300)
  move(g,b,{room:'300:-1:3'},9300)
  shoot(9700)
  assert.equal(b.hp,82)
  assert.equal(g.state().cops.length,0)
})

test('A reported gunshot brings one crew. Only the shooter is wanted.',()=>{
  const g=game(),a=player(g,1),b=player(g,2,'s')
  move(g,a,{weapon:1})
  g.receive(a,{t:'fire',weapon:'1',witness:true},7500)
  g.tick(8600)
  assert.equal(g.state().cops.length,0)
  g.tick(9510)
  assert.equal(g.patrols.units.size,2)
  g.tick(12100)
  assert.equal(g.state().cops.length,2)
  assert.equal(g.state().players.find(p=>p.id===b.id).wanted,0)
  assert.ok(g.state().players.find(p=>p.id===a.id).wanted>0)
})

test('Passenger seat is relayed only for occupied hired taxis and clears on exit or a legacy packet',()=>{
  const g=game(),p=player(g,1)
  const view=()=>g.state().players[0].ridingCab
  move(g,p,{car:'taxi',ridingCab:true})
  assert.equal(view(),true)
  move(g,p,{car:'taxi'})
  assert.equal(view(),undefined)
  for(const car of ['bus','sedan','']){
    move(g,p,{car,ridingCab:true})
    assert.equal(view(),undefined)
  }
  move(g,p,{car:'taxi',ridingCab:'yes'})
  assert.equal(view(),undefined)
  move(g,p,{car:'taxi',ridingCab:true,drop:true})
  assert.equal(view(),undefined)
  move(g,p,{car:'taxi',ridingCab:true})
  assert.equal(view(),true)
  g.spawn(p,9000)
  assert.equal(view(),undefined)
})

test('Reconnect restores the last accepted outdoor point, even when leaving inside, and does not store a route',t=>{
  const dir=mkdtempSync(path(tmpdir(),'red-city-return-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const db=store(dir),g=game(db),p=player(g,1)
  move(g,p,{x:41.32,z:55.1,yaw:.33,car:'sedan'},7000)
  g.tick(15001)
  assert.deepEqual(p.profile.location,{x:41,z:55,yaw:.33})
  db.flush()
  assert.deepEqual(player(game(store(dir)),1,'r',15002).profile.location,p.profile.location)
  move(g,p,{x:60.2,z:53.4,yaw:1.04},15500)
  move(g,p,{x:0,z:0,room:'42:2'},15900)
  move(g,p,{x:1,z:2,room:'42:2'},16200)
  g.leave(p,16600)
  db.flush()
  const restored=game(store(dir)),next=player(restored,1,'r',17000)
  assert.deepEqual(next.profile.location,{x:60,z:53,yaw:1.04})
  assert.equal(next.room,'')
  assert.equal(next.car,'')
  assert.equal(next.messages[0].x,next.x)
  assert.equal(next.messages[0].z,next.z)
  assert.ok(Math.hypot(next.x-60,next.z-53)<2)
  assert.ok(!JSON.stringify(restored.state()).includes('location'))
  restored.leave(next,18000)
  const switched=player(restored,1,'s',80000)
  assert.equal(switched.profile.location,undefined)
  assert.equal(switched.z,-12)
})
test('Disconnect in a moving cab, walk back on foot. Rejected moves and deaths cannot override respawn.',()=>{
  const g=game(),p=player(g,1)
  move(g,p,{car:'taxi',ridingCab:true,x:200,z:15},8000)
  move(g,p,{x:400,z:15},8100)
  g.leave(p,8150)
  const next=player(g,1,'r',9000)
  assert.equal(next.x,200)
  assert.equal(next.z,15)
  assert.equal(next.car,'')
  assert.equal(next.ridingCab,false)
  g.damage(next,100,null,16000)
  assert.equal(next.profile.location,undefined)
  g.leave(next,16010)
  const after=player(g,1,'r',16020)
  assert.equal(after.x,0)
  assert.equal(after.z,0)
})
