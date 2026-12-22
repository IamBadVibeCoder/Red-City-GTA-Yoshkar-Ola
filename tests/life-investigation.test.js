import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {makeCar} from '../src/life/traffic.js'
import {sees} from '../src/life/police.js'
import {npcLine} from '../src/story/index.js'

function town(stars=2,{water=false,wall=true}={}){
  const world=new World({
    bounds:[-360,-400,360,-400,360,400,-360,400],
    buildings:wall?[{p:[5,-90,5.27,-90,5.27,70,5,70],h:8}]:[],
    areas:water?[{type:'water',p:[-80,1.3,80,1.3,80,6.1,-80,6.1]}]:[],
    lights:[],roads:[{type:'primary',width:8,p:[0,330,0,-330]},
      {type:'footway',width:2,p:[-1,330,-1,-330]}],
  })
  const speech=[],shots=[]
  const life=new Life(world,{
    say:(person,s)=>speech.push({...s,person,line:npcLine(s.event,s.gender,s.index)}),
    policeShot:(n,aim,hit)=>shots.push({n,aim,hit}),
  })
  life.cameraYaw=0
  const p={x:0,z:0,speed:0,yaw:0,car:null,hidden:false,hp:100,armed:false}
  if(stars)life.report('mission',p,stars)
  life.dispatchAt=life.refreshAt=Infinity
  function person(x,z,police){
    const n=makePerson(life,world.segments[1],330-z,1,police?2:7,police)
    Object.assign(n,{x,z,yaw:0,rank:0,walk:null})
    life.people.push(n)
    return n
  }
  function run(seconds,check){
    for(let i=0;i<Math.round(30*seconds);i++){
      life.update(1/30,p)
      check?.(life)
    }
  }
  return {life,p,run,person,speech,shots,world}
}

test('Voluntary surrender at one or two stars requires an unobstructed approach and a living officer',()=>{
  for(const stars of [1,2]){
    const {life,p,run,person,speech,shots}=town(stars)
    const n=person(0,13,true)
    run(.1)
    assert.ok(life.canSurrender())
    assert.ok(life.surrender())
    assert.ok(life.yielding)
    assert.equal(life.yieldTo,n)
    assert.ok(!life.canSurrender())
    run(1.6)
    assert.ok(life.arrest>0&&life.arrest<1)
    run(2.1)
    assert.equal(life.arrest,1)
    assert.ok(life.yielding)
    assert.equal(shots.length,0)
    const calls=speech.filter(s=>s.event==='surrender')
    assert.equal(calls.length,2)
    assert.ok(calls[0].index<2&&calls[1].index>=2)
    life.dismiss()
    assert.ok(!life.yielding&&!life.wanted&&!life.arrest)
    assert.equal(life.yieldTo,null)
  }
  const {life,run,p,person}=town()
  const n=person(0,8,true)
  run(.1)
  life.firedAt=life.time
  assert.ok(!life.surrender(p))
  life.firedAt=null
  assert.ok(life.surrender(p))
  n.hp=0
  run(.5)
  assert.ok(!life.yielding&&!life.arrest)
  assert.equal(life.wanted,2)
})

test('Recent violence, distance, vehicles and higher stars block surrender',()=>{
  for(const kind of ['high','shot','far','van','train','wall','car']){
    const {life,p,run,person}=town(kind==='high'?3:1)
    person(kind==='wall'?9:0,kind==='far'?24:11,true)
    run(.01)
    if(kind==='shot')life.firedAt=life.time
    if(kind==='car')p.car={x:0,z:0,yaw:0,variant:0}
    if(kind==='van')life.cars.push({x:0,z:5,yaw:0,hp:100,variant:2,parked:true})
    if(kind==='train')life.trains=[{x:0,z:5,coaches:[{x:0,z:5,ux:1,uz:0}]}]
    assert.equal(life.canSurrender(),false,kind)
    assert.equal(life.surrender(),false,kind)
  }
})

test('The search of the last known place includes only an eyewitness and does not expose a concealed destination',()=>{
  const {life,p,run,person,speech}=town(2)
  const officer=person(0,6,true),witness=person(2.2,1.8,false)
  const beyond=person(8,-5,false)
  run(.46)
  assert.ok(witness.statement)
  assert.ok(!beyond.statement)
  p.x=14
  const stages=new Set(),at={...life.lastSeen}
  let was=Infinity
  run(13.4,()=>{
    if(!life.search)return
    assert.deepEqual(life.lastSeen,at)
    assert.ok(life.search<was)
    was=life.search
    const q=life.inquiry
    if(q.witness)assert.equal(q.witness,witness)
    stages.add(q.phase)
    assert.ok(!officer.focus)
  })
  assert.ok(stages.has('inspect')&&stages.has('question')&&stages.has('answer')&&stages.has('done'))
  assert.ok(!witness.interview&&!beyond.interview)
  const heard=speech.filter(q=>['inspect','question','testimony'].includes(q.event))
  assert.deepEqual(heard.map(q=>q.event),['inspect','question','testimony'])
  assert.ok(heard.every(q=>q.line?.voice.endsWith('.mp3')))
  assert.equal(heard[2].person,witness)
  assert.ok(heard[2].index<2)
  run(8.4)
  assert.equal(life.wanted,0)
  assert.equal(life.inquiry,null)
  assert.equal(witness.statement,null)
})

test('A vehicle crew dismounts to inspect a reported location without acquiring a hidden player',()=>{
  const {life,p,run,world}=town(2)
  p.hidden=true
  p.x=119
  const car=makeCar(life,world.segments[0],299,1,3)
  life.cars.push(car)
  const visited=new Set()
  run(13,()=>{
    if(life.inquiry)visited.add(life.inquiry.phase)
    assert.equal(life.seen,false)
    assert.equal(life.arrest,0)
    assert.deepEqual(life.lastSeen,{x:0,z:0})
  })
  assert.ok(visited.has('inspect'))
  assert.ok(car.uncrewed&&life.people.some(n=>n.patrol===car))
  let boarding=false
  run(39,()=>{
    const officer=life.people.find(n=>n.patrol===car)
    if(officer?.enterAt){
      const side=(officer.x-car.x)*Math.cos(car.yaw)+(officer.z-car.z)*Math.sin(car.yaw)
      assert.ok(Math.abs(side)>1.21)
      assert.ok(car.pickupDoors?.[officer.key])
      boarding=true
    }
  })
  assert.ok(boarding)
  assert.ok(!life.wanted)
  assert.ok(!car.uncrewed)
})

test('An interior shelter continues the outdoor search at the doorway and never feeds local room coordinates to police',()=>{
  const {life,person,p,run}=town(3)
  person(0,7,true)
  run(.24)
  assert.equal(life.canHide(),false)
  p.x=11
  run(2.4)
  assert.equal(life.canHide(),true)
  const last={...life.lastSeen},outside={x:p.x,z:p.z}
  p.x=0
  assert.equal(life.canHide(),false)
  p.z=-109
  const before=life.search
  for(let i=0;i<30*10;i++)life.shelter(1/30,outside)
  assert.ok(Math.abs(before-life.search-6.7)<1e-6)
  assert.ok(life.player.hidden)
  assert.equal(life.player.x,11)
  assert.equal(life.player.z,0)
  assert.deepEqual(life.lastSeen,last)
  assert.equal(life.arrest,0)
  for(let i=0;i<30*32;i++)life.shelter(1/30,outside)
  assert.equal(life.wanted,0)
  assert.ok(life.canHide())
  for(const level of [4,5]){
    const h=town(level)
    h.run(3.1)
    assert.ok(h.life.search>0&&!h.life.canHide())
  }
  const quiet=town(0)
  quiet.life.report('shot',quiet.p)
  assert.equal(quiet.life.canHide(quiet.p),false)
})

test('Officers can see across open water but cannot walk through it, handcuff from the opposite bank, or see through a train',()=>{
  const {life,p,person,run,world}=town(1,{water:true,wall:false})
  const n=person(0,9,true)
  assert.equal(sees(life,n,p),true)
  assert.equal(life.canSurrender(p),false)
  run(8,()=>{
    assert.ok(n.z>=6.1&&!world.wet(n.x,n.z))
    assert.equal(life.arrest,0)
  })
  n.yaw=Math.atan2(p.x-n.x,n.z-p.z)
  const z=(n.z+p.z)/2
  life.trains=[{x:0,z,coaches:[{x:0,z,ux:1,uz:0}]}]
  assert.equal(sees(life,n,p),false)
  n.ground=p.ground=7.28
  assert.equal(sees(life,n,p),true)
})

test('A van hides the player, a sedan permits seeing a standing head but intercepts a round at chest height',()=>{
  const {life,p,person,run,shots}=town(4)
  p.armed=true
  const n=person(0,15,true)
  n.unit='special'
  const car={x:0,z:7.5,hp:100,yaw:0,variant:2,parked:true,speed:0}
  life.cars.push(car)
  assert.equal(sees(life,n,p),false)
  car.variant=0
  assert.equal(sees(life,n,p),true)
  p.crouch=1
  assert.equal(sees(life,n,p),false)
  p.crouch=0
  run(1.64)
  assert.ok(shots.length)
  assert.ok(car.hp<100&&car.dents.length>0)
})

test('A stationary driver can only be detained by an officer reaching a side door, even when the wheels are spinning',()=>{
  const {p,life,person,run,shots}=town(3,{wall:false})
  p.car={x:0,z:0,yaw:0,variant:0,hp:100,driven:true,speed:4.7}
  p.speed=p.car.speed
  life.cars.push(p.car)
  const n=person(0,4,true)
  run(1.7)
  assert.equal(life.arrest,0)
  run(6.7,()=>{
    if(life.arrest>.014)assert.ok(Math.abs(n.x)>1.21)
  })
  assert.equal(life.arrest,1)
  assert.ok(Math.abs(n.z)<1.36)
  assert.equal(shots.length,0)
})

test('A storefront alarm sends real crews from a distance, protects the interior and does not add a second report on exit',()=>{
  const {life,world,p,shots,run}=town(0)
  const door={x:5,z:0,nx:-1,nz:0}
  const exterior=world.safe(3.26,0,.4)
  Object.assign(p,{x:200,z:120})
  let damage=0
  life.hooks.damage=()=>damage++
  assert.ok(life.alarmAt(exterior,2,door))
  const alarm=life.alarm
  assert.ok(life.alarmAt(exterior,2,door))
  assert.equal(life.alarm,alarm)
  assert.equal(life.wanted,2)
  assert.equal(life.canHide(),false)
  const last=new Map()
  for(let i=0;i<30*36;i++){
    life.shelter(1/30,exterior)
    assert.equal(life.player.hidden,true)
    assert.equal(life.player.x,3.26)
    assert.equal(life.wanted,2)
    assert.equal(life.search,0)
    assert.equal(life.arrest,0)
    assert.equal(life.seen,false)
    for(const c of life.cars.filter(c=>c.police)){
      if(!last.has(c))assert.ok(Math.hypot(c.x-exterior.x,c.z-exterior.z)>50)
      else assert.ok(Math.hypot(c.x-last.get(c).x,c.z-last.get(c).z)<1)
      last.set(c,{x:c.x,z:c.z})
      assert.ok(Math.hypot(c.x-exterior.x,c.z-exterior.z)>5)
    }
  }
  assert.ok(last.size>=1)
  assert.ok(life.people.some(n=>n.police&&n.patrol))
  assert.equal(damage,0)
  assert.equal(shots.length,0)
  Object.assign(p,life.exitPoint(exterior,door))
  run(.1)
  assert.equal(life.alarm,null)
  assert.equal(life.wanted,2)
  assert.ok(!life.pending)
  assert.equal(life.arrest,0)
  life.dismiss()
  assert.ok(life.canHide())
})

test('A blocked door can be left beside the parked car without crossing the wall',()=>{
  const {life,world,person}=town(0)
  const door={x:5,z:0,nx:-1,nz:0}
  const preferred={x:3.26,z:0}
  const c={...preferred,variant:2,parked:true,hp:100,yaw:0}
  life.cars.push(c)
  const witness=person(1.55,0,false)
  const q=life.exitPoint(preferred,door)
  assert.ok(q.x<5&&!world.blocked(q.x,q.z,.37))
  assert.ok(Math.abs(q.x-c.x)>1.3||Math.abs(q.z-c.z)>2.94)
  assert.ok(Math.hypot(q.x-witness.x,q.z-witness.z)>.85)
})
