import {crashReport} from '../src/life/crime.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import { Life } from '../src/life/index.js'
import { World } from '../src/geo/index.js'
import { makeCar, collision } from '../src/life/traffic.js'
import { makePerson } from '../src/life/people.js'
import { driveCar } from '../src/vehicles/handling.js'
import { point, insideCar } from '../src/life/math.js'

function town(options={}){
  const road={type:'secondary',width:13.4,p:[0,300,0,-800],...options}
  const world=new World({
    bounds:[-400,-900,400,-900,400,400,-400,400],buildings:[],areas:[],lights:[],roads:[road],
  })
  let busy=false
  const lines=[]
  const life=new Life(world,{
    quality:0,busy:()=>busy,notify:t=>lines.push(t),roadNoise:()=>lines.push('crash'),
    say:(n,s)=>lines.push(s.event),
  })
  const player={x:-10,z:-35,speed:0,yaw:1.75}
  life.refreshAt=Infinity
  life.nextRoad=0
  const s=world.segments[0]
  function car(z,speed,variant=0){
    const c=makeCar(life,s,300-z,1,variant)
    c.speed=speed
    life.cars.push(c)
    return c
  }
  function run(seconds,check){
    for(let i=0;i<Math.round(30*seconds);i++){
      life.update(1/30,player)
      check?.(life)
    }
  }
  function pedestrian(){
    const n=makePerson(life,s,318,1,1)
    n.walk.offset=road.width/2+1.3
    Object.assign(n,point(s,318,n.walk.offset))
    life.people.push(n)
    return n
  }
  return {life,player,car,pedestrian,run,lines,task:()=>{busy=true}}
}

test('Two moving cars bump at the kerb, inspect the damage and rejoin without obstructing the passing lane',()=>{
  const {life,car,pedestrian,run,lines}=town()
  const lead=car(0,7,2),rear=car(16,9,1),passing=car(44,11),tail=car(59,12)
  const helper=pedestrian()
  const seen=new Set()
  run(22,()=>{
    const e=life.roadEvent
    if(!e)return
    assert.deepEqual(e.cars,[lead,rear])
    if(e.at&&lead.hazard&&rear.hazard)seen.add('hazards')
    if(lead.pickupDoors?.[0]&&lead.uncrewed)seen.add('driver')
    if(helper.roadRole&&helper.gesture==='call')seen.add('help')
    if(passing.z<lead.z-5&&rear.speed===0&&tail.x<1.88)seen.add('pass')
    for(const c of life.cars){
      assert.ok(life.cars.every(o=>o===c||!collision(c,c,c.yaw,o)))
      assert.ok(life.people.every(p=>!insideCar(p,c,.21)))
    }
    assert.equal(life.wanted,0)
    assert.equal(life.pending,null)
  })
  assert.deepEqual([...seen].sort(),['driver','hazards','help','pass'])
  // At this distance the crash is audible, the driver's voice is not.
  assert.deepEqual(lines,['crash'])
  assert.equal(lead.dents.length,1)
  assert.ok(lead.dents[0].z>0&&rear.dents[0].z<0)
  assert.equal(life.people.length,1)
  assert.equal(life.roadEvent,null)
  for(const c of [lead,rear,passing,tail]){
    assert.ok(c.speed>2&&c.z<-26,[c.speed,c.z,c.parked].join("/"))
    assert.ok(!c.pullOff&&!c.uncrewed&&!c.hazard&&!c.pickupDoors?.some(Boolean))
  }
})

test('There are no staged contacts in a narrow lane, an arch, near transit, during a task or pursuit',()=>{
  for(const flags of [{width:7.6},{passage:true},{bridge:true},{type:'service'},
    {bus:true},{task:true},{police:true},{owner:true},{chase:true},{parked:true},{wanted:true},{signal:true}]){
    const {life,car,run,task}=town(flags)
    const a=car(0,7,flags.police?3:0),b=car(16,9,1)
    if(flags.task)task()
    if(flags.owner)b.owned=true
    if(flags.parked)b.parked=true
    if(flags.chase)b.chase=true
    if(flags.wanted)life.report('mission',a,1,true)
    if(flags.bus)life.cars.push({x:-10,z:-28,hp:100,transit:true,driven:true,variant:4,yaw:0,speed:0})
    if(flags.signal)life.world.layers.lights.insert({x:1,z:-23},1,-23)
    run(.08)
    assert.equal(life.roadEvent,null,JSON.stringify(flags))
    assert.ok(!a.pullOff&&!b.pullOff)
  }
})

test('Starting a job during the manoeuvre or inspection releases cars and pedestrians',()=>{
  for(const time of [1,6.45]){
    const {life,car,pedestrian,task,run}=town()
    const c=car(0,7,2),b=car(16,9,1)
    pedestrian()
    run(time)
    assert.ok(life.roadEvent)
    task()
    run(3.55)
    assert.equal(life.roadEvent,null)
    assert.ok(!c.pullOff&&!b.pullOff&&!life.people.some(p=>p.roadRole))
    assert.equal(life.wanted,0)
    assert.ok(c.speed>1&&b.speed>0)
  }
})

function impact(speed,busy=false){
  const test=town()
  const {player,life,run,car,task}=test
  const front=car(0,0),own=car(4.449,speed)
  own.owned=own.driven=true
  Object.assign(player,{x:own.x,z:own.z,yaw:own.yaw,speed,car:own})
  if(busy)task()
  life.nextRoad=Infinity
  run(1/30)
  const hit=driveCar(own,{gas:0,steer:0},1/30,life.world,life)
  assert.ok(hit>3.5)
  assert.equal(own.hitCar,front)
  crashReport(life,front,hit,own)
  return {...test,front,own,hit}
}

test('Driving on after a minor bump never escalates it into a police pursuit',()=>{
  const h=impact(4.92)
  assert.equal(h.life.pending,null)
  assert.ok(h.front.hazard)
  h.player.speed=h.own.speed=0
  h.run(6)
  assert.equal(h.life.wanted,0)
  assert.ok(h.lines.some(s=>s.includes('договорились')))
  assert.ok(h.front.speed>1&&!h.front.hazard)
  const flee=impact(4.62)
  flee.player.x=flee.own.x=32
  flee.run(.1)
  assert.equal(flee.life.pending,null)
  assert.ok(!flee.front.pullOff)
  flee.run(3.3)
  assert.equal(flee.life.wanted,0)
  const standard=impact(10.27)
  assert.equal(standard.life.pending,null)
  const severe=impact(18.61)
  assert.equal(severe.life.pending.event,'collision')
  severe.run(3.3)
  assert.equal(severe.life.wanted,1)
  const mission=impact(4.62,true)
  assert.equal(mission.life.pending,null)
  assert.equal(mission.life.roadEvent,null)
})

test('A collision initiated by another driver cannot implicate a nearly stationary player',()=>{
  const {life,car,player,run}=town()
  const front=car(0,5),own=car(6,.3)
  own.driven=true
  Object.assign(player,{car:own,x:own.x,z:own.z,speed:.3})
  run(1/30)
  life.contactCar(front,7.2,.3)
  Object.assign(own,{hitCar:front,hitApproach:.3})
  crashReport(life,front,7.2,own)
  player.x=own.x=36
  run(5)
  assert.equal(life.wanted,0)
  assert.equal(life.pending,null)
})

test('Taking a car during the inspection releases its driver without moving the player car',()=>{
  const {life,player,car,run}=town()
  const a=car(0,7)
  car(16,9,1)
  run(6.6)
  assert.ok(a.uncrewed)
  const {x,z}=a
  a.driven=true
  Object.assign(player,{x,z,car:a})
  life.report('theft',a)
  run(.1)
  assert.equal(life.roadEvent,null)
  assert.ok(!a.uncrewed&&!a.pullOff)
  assert.ok(!life.people.some(n=>n.roadRole))
  assert.equal(a.x,x)
  assert.equal(a.z,z)
  assert.ok(life.pending||life.wanted)
})

test('Seeing a disturbance interrupts the inspection and makes its drivers witnesses',()=>{
  const {life,player,car,run}=town()
  const a=car(0,7)
  car(16,9,1)
  run(6.6)
  assert.ok(a.uncrewed)
  life.report('shot',player,2)
  run(.13)
  assert.equal(life.roadEvent,null)
  assert.ok(life.people.some(n=>n.gesture==='call'))
  assert.ok(life.people.some(n=>n.gesture==='flee'))
  assert.ok(a.parked&&a.uncrewed)
  run(2.2)
  assert.equal(life.wanted,2)
})

test('Even repeated low-speed collisions in front of a patrol do not automatically issue a fine',()=>{
  for(const repeat of [false,true]){
    const {life,player,run,lines,own,front,hit}=impact(4.92)
    const cop=makePerson(life,life.world.segments[0],298,1,2,true)
    Object.assign(cop,{x:7.6,z:2.1,yaw:-Math.PI*.5,rest:life.time+3})
    life.people.push(cop)
    let paid=0
    life.hooks.ticket=(amount,reason)=>{
      assert.equal(amount,80)
      assert.equal(reason,'Мелкое ДТП')
      paid++
    }
    if(repeat)life.warnedAt=life.time-4
    // Repeated reports from the same physics contact must not create
    // a second report or a hit-and-run at the end of the grace period.
    assert.equal(crashReport(life,front,hit,own),false)
    assert.ok(life.roadEvent.user)
    player.speed=own.speed=0
    run(1.23)
    assert.equal(life.pending,null)
    assert.equal(life.wanted,0)
    assert.equal(lines.filter(t=>t.includes('Мелкое ДТП')).length,0)
    assert.equal(lines.filter(t=>t==='caution').length,repeat?0:1)
    assert.ok(!lines.includes('papers'))
    run(10.8)
    assert.equal(paid,0)
    assert.equal(life.inspection,null)
    assert.equal(life.roadEvent,null)
    assert.equal(life.pending,null)
    assert.equal(life.wanted,0)
  }
})
