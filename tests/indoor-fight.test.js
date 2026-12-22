import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {position,readyFight} from '../src/fighting.js'
import {roomSnapshot} from '../src/room-snapshot.js'
import {cameraCrowd} from '../src/indoors/occlusion.js'
import {invite} from '../src/indoors/visits.js'
import {venue} from '../src/indoors/venues.js'
import {demand,sightPerson} from '../src/hold-up.js'

function scenario(variant=2){
  const events=[],sounds=[],door={id:7,x:918,z:241,nx:1,nz:0},tenant={type:'supermarket',name:'У дома'}
  const p={x:0,z:0,yaw:0,ground:0,y:0,vy:0,hp:100}
  const n={x:0,z:-.93,yaw:Math.PI,speed:0,variant}
  const room={door,shop:venue(tenant),start:{x:0,z:2},exit:{x:0,z:4},counter:{x:0,z:-4},
    guards:[],visitors:[n],clerk:{x:0,z:-5,variant:1},blocked:()=>false,dispose(){},react(key){events.push(key)}}
  const g=Object.assign(Object.create(Run.prototype),{t:30,minutes:800,free:true,player:p,world:{safe:(x,z)=>({x,z})},
    life:{report(...args){events.push(args)},exitPoint:dest=>dest},settings:{},effects:[],
    outside:{x:921,z:241},door,tenant,room,cameraYaw:0,pitch:.06,enemies:[],weapon:0,owned:[true,true,false,false,true,true],
    nextShot:0,reloadUntil:0,robbed:{},money:550,save(){},hint(){},sound:{fx(k){sounds.push(k)}},line(){}})
  readyFight(g)
  const frame=(keys={},hz=60)=>{
    const dt=1/hz
    g.t+=dt
    g.go(dt,position(g,keys,dt))
    g.inside(dt,keys)
  }
  const play=(seconds,keys={},hz=60)=>{for(let i=0;i<Math.round(seconds*hz);i++)frame(keys,hz)}
  const strike=(hz=60)=>{frame({fire:true},hz);play(.22,{},hz)}
  return {g,p,n,room,events,sounds,frame,play,strike}
}

test('Room contact uses the melee timing, steps forward and never touches street entities',()=>{
  for(const hz of [20,30,60,120]){
    const {g,p,n,room,events,sounds,frame,play}=scenario()
    n.z=-2.03
    frame({fire:true},hz)
    assert.equal(p.swing.target,n)
    assert(!events.length&&!room.alarm)
    play(.52,{},hz)
    assert.equal(n.hp,42)
    assert(p.z<-.83&&p.z> -1.35)
    assert.deepEqual(events,['fight',['assault',g.outside,1,false]])
    assert.ok(room.brawl&&room.alarm&&!g.raid)
    assert.equal(g.money,550)
    assert.equal(g.emptyTill,false)
    assert.deepEqual(sounds,['swing','punch'])
    assert.equal(roomSnapshot(g),undefined)
  }
})
test('No accidental hits on other floors, through obstacles or after the target steps out of reach',()=>{
  for(const setup of [
    ({n})=>n.ground=3,
    ({n})=>n.z=1,
    ({n})=>n.offstage=true,
    ({n})=>n.hp=0,
    ({room})=>room.blocked=(_,z)=>z<-.35&&z>-.58,
    ({room})=>room.screens=[{x:0,z:-.58,c:1,s:0,bottom:.4,top:2.1,w:.33,d:.04}],
  ]){
    const s=scenario()
    setup(s);s.strike()
    assert(!s.room.brawl&&!s.room.alarm)
    assert.deepEqual(s.events,[])
  }
  for(const change of [s=>s.n.z=-2.9,s=>s.room.blocked=(_,z)=>z<-.35&&z>-.58]){
    const s=scenario()
    s.frame({fire:true});change(s);s.play(.5)
    assert.equal(s.n.hp,64)
    assert(!s.events.length)
  }
})
test('A guard closes the distance, a frontal block stops a punch, and turning away exposes the player',()=>{
  for(const stance of ['guard','back','open']){
    const s=scenario()
    const {n,room,g,p,play,sounds}=s
    n.security=true;n.hp=88
    room.guards=[n];room.visitors=[]
    s.strike()
    assert(n.hostile)
    if(stance==='back')g.cameraYaw=Math.PI
    play(.83,{guard:stance!=='open'})
    assert.equal(p.hp,stance==='guard'?100:90)
    if(stance==='guard'){
      assert.ok(sounds.includes('block')&&g.counterUntil>g.t)
      s.frame({guard:true,fire:true})
      assert(p.swing?.damage>40)
    }
  }
})
test('Bystanders retreat, some visitors defend themselves, a downed person never blocks the exit',()=>{
  const a=scenario(1)
  a.strike();a.play(.65)
  assert.ok(a.n.z>-.9&&!a.n.hostile)
  const b=scenario(2)
  b.strike();b.play(.65)
  assert.ok(b.n.hostile&&b.p.hp<100)
  b.g.switchTo(5)
  b.strike();b.play(.1)
  assert.equal(b.n.hp,0)
  assert.equal(b.events.at(-1)[2],2)
  assert.ok(b.g.open(b.n.x,b.n.z))
  assert.equal(cameraCrowd(b.room,b.n.x,b.n.z,1.3),false)
  assert.equal(b.g.canAimInside,true)
  Object.assign(b.p,b.room.counter)
  assert.equal(b.g.interaction[1],'force')
  Object.assign(b.p,b.room.exit)
  assert.equal(b.g.interaction[1],'exit')
  b.g.action()
  assert(!b.g.room&&!b.p.swing&&!b.p.punch&&!b.p.blocking)
  assert(b.p.x>900)
})
test('A lost fight leads to recovery and does not award robbery money',()=>{
  const {p,g,n,room,strike,play}=scenario()
  n.security=true;room.guards=[n];room.visitors=[];p.hp=3
  let reason
  g.recover=cause=>{reason=cause}
  strike();play(.93)
  assert.equal(reason,'Госпитализация')
  assert.equal(p.hp,0)
  assert.equal(g.money,550)
  assert.deepEqual(g.robbed,{})
})
test('No strike leaks through a dialogue, home, suite, projection or existing raid',()=>{
  for(const setup of [s=>s.room.home={},s=>s.room.suite={},s=>s.g.show={},s=>{s.g.free=false;s.g.campaign={dialogue:{}}},s=>s.g.cinema={},s=>s.g.raid={}]){
    const s=scenario()
    s.frame({fire:true})
    setup(s)
    assert.equal(s.g.canBrawlInside,false)
    position(s.g,{},1/30)
    assert(!s.p.swing&&!s.room.brawl)
  }
})
test('An armed demand still triggers a robbery, not a punch, and an empty swing leaves the shop open',()=>{
  const s=scenario()
  s.g.cameraYaw=Math.PI;s.strike()
  assert(!s.room.alarm&&!s.events.length)
  s.g.cameraYaw=0;s.g.switchTo(1);s.g.aiming=true
  s.g.life.alarmAt=()=>true
  assert.equal(sightPerson(s.g).n,s.n)
  demand(s.g)
  assert(s.g.raid&&!s.room.brawl&&!s.g.canBrawlInside)
  assert.deepEqual(s.events,['rob'])
})
test('Waiting seats respect the rendered count, live witness reactions stop the idle room schedule',()=>{
  const s=scenario(),r=s.room
  r.stepLight=()=>{};r.width=8;r.depth=12;r.profile={family:'sport'}
  r.clerk.variant=0
  const queue=[3,4,.93].map((d,i)=>({x:0,z:-d,variant:i,yaw:Math.PI,seated:true,phase:i}))
  invite(r,2,queue)
  s.g.graphics={q:0}
  s.strike()
  assert(!r.alarm)
  s.g.graphics.q=1;s.play(.25)
  s.strike()
  assert(r.brawl&&r.alarm&&queue[2].hp<64)
  for(let i=0;i<100;i++)assert.equal(r.update(.06,s.p),null)
  assert.equal(r.react('buy'),null)
})
