import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {makeCar} from '../src/life/traffic.js'
import {radioCourse,relay,secondOfficer} from '../src/life/patrol-team.js'
import {engage,outfit} from '../src/life/response.js'

function town(highway=false){
  const roads=highway?[{type:'trunk',width:11,p:[0,620,0,-710]}]:[
    {type:'primary',name:'Центральная',width:11,p:[0,620,0,9,0,-24,-10,-78,-16,-222]},
    {type:'tertiary',width:7.7,p:[80,-24,0,-24,-65,-24]},
  ]
  const world=new World({bounds:[-300,-800,300,-800,300,800,-300,800],buildings:[],areas:[],lights:[],roads})
  const shots=[],life=new Life(world,{quality:1,policeShot:n=>shots.push(n)})
  life.refreshAt=Infinity
  const p={x:1.75,z:0,yaw:0,speed:19,hp:100}
  p.car={...p,owned:true,driven:true,variant:0,cab:true}
  life.player=p
  life.cars.push(p.car)
  const c=makeCar(life,world.segments[0],551,1,3)
  Object.assign(c,{rank:2,intercept:true})
  life.cars.push(c)
  life.report('mission',p,4,true)
  life.seen=true
  life.time=7.5
  radioCourse(life,p)
  return {world,life,p,c,shots}
}

test('A relay follows the actual road across a junction, a highway crew plans a longer approach',()=>{
  const {life,p,c}=town()
  const lane=relay(life,c)
  assert.equal(lane.mode,'junction')
  assert.ok(lane.z< -24&&lane.z> -34)
  assert.equal(relay(life,c),lane)
  c.rank=1
  assert.equal(relay(life,c),null)
  c.rank=2
  life.wanted=2
  assert.equal(relay(life,c),null)
  life.wanted=4
  p.yaw=-Math.PI*.5
  radioCourse(life,p)
  assert.ok(!relay(life,c),'heading across the street')
  const road=town(true)
  const long=relay(road.life,road.c)
  assert.equal(long.mode,'highway')
  assert.ok(long.z<lane.z-12&&long.z> -58)
})

test('During search the last observed heading stays fixed as the unseen player changes course',()=>{
  const {life,p,c}=town(true)
  life.seen=false
  life.search=33
  const last={...life.lastSeen}
  const a=relay(life,c)
  p.hidden=true
  p.yaw=Math.PI*.5
  p.x=226
  life.time+=3.8
  const b=relay(life,c)
  assert.deepEqual(a,b)
  assert.deepEqual(life.lastSeen,last)
  life.time+=4.2
  assert.equal(relay(life,c),null)
  life.dismiss()
  assert.equal(life.course,null)
  assert.equal(c.plan,null)
})

test('The second officer covers a stationary stop, yields the role on a threat or a missing colleague',()=>{
  const {life,p,c}=town()
  p.speed=p.car.speed=0
  const make=(key,x,z)=>{
    const n=makePerson(life,life.world.segments[0],601,1,2,true)
    Object.assign(n,{x,z,yaw:0,rank:key,key,confirmed:true,patrol:c})
    life.people.push(n)
    return n
  }
  const a=make(0,0,6),b=make(1,3,7)
  const hold=n=>secondOfficer(life,n,p,1/30)
  assert.equal(hold(a),false)
  assert.ok(hold(b))
  assert.equal(b.gesture,'stop')
  assert.equal(b.speed,0)
  p.armed=true
  assert.equal(hold(b),false)
  p.armed=false
  a.hp=0
  assert.equal(hold(b),false)
  a.hp=100
  for(let i=0;i<3;i++){life.time+=1.3;hold(b)}
  assert.equal(hold(b),false,'no progress toward the player')
})

test('A crew member in the line of fire triggers a sidestep without firing through them',()=>{
  const {life,p,c,shots}=town()
  p.armed=true
  const guard=makePerson(life,life.world.segments[0],600,1,2,true)
  Object.assign(guard,{x:1.75,z:10,unit:'special',key:1,rank:1,patrol:c})
  const partner={...guard,x:1.78,z:6,rank:0,key:0}
  life.people.push(guard,partner)
  outfit(life,guard)
  guard.focus=true
  guard.readyAt=0
  assert.equal(engage(life,guard,p,1/30),true)
  assert.equal(shots.length,0)
  assert.ok(guard.flankUntil>life.time&&!guard.focus)
})

test('Rocking the car in a trap counts only while two officers are present and a door is reachable',()=>{
  for(const mode of ['held','moving','alone','remote']){
    const {life,p,c,world}=town()
    life.cars.splice(life.cars.indexOf(c),1)
    life.scanAt=0
    life.dispatchAt=Infinity
    life.lastContact=life.time
    for(const side of mode==='alone'?[1]:[-1,1]){
      const n=makePerson(life,world.segments[0],601,1,2,true)
      Object.assign(n,{x:p.x+side*(mode==='remote'?2.98:1.66),z:.18,yaw:0,rank:0})
      life.people.push(n)
    }
    if(mode==='remote')life.hooks.fixture=(x,z)=>Math.abs(x-p.x)<2.978?{}:null
    for(let i=0;i<510;i++){
      const sign=mode==='moving'?1:Math.floor((i+17)/34)%2?-1:1
      p.speed=p.car.speed=3.1*sign
      p.z-=p.speed/30
      p.car.z=p.z
      life.update(1/30,p)
    }
    assert.equal(life.arrest===1,mode==='held',mode)
  }
})
