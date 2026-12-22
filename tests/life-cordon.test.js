import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {gap,insideCar,point} from '../src/life/math.js'
import {canEnter,makeView} from '../src/life/streaming.js'
import {canFit,collision} from '../src/life/traffic.js'
import {roadblock,stepCordon} from '../src/life/response.js'
import {driveCar} from '../src/vehicles/handling.js'

function town({stars=5,quality=2,width=13.4,road={},traffic=false}={}){
  const world=new World({bounds:[-300,-1500,300,-1500,300,1500,-300,1500],
    buildings:[],areas:[],lights:[],roads:[
      {type:'primary',width,p:[0,1400,0,-1400],...road},
      {type:'footway',width:1.9,p:[8.1,1400,8.1,-1400]},
    ]})
  const lines=[]
  const life=new Life(world,{quality,say:(n,s)=>lines.push(s)})
  const p={x:0,z:0,speed:14,ground:0,yaw:0,hp:100}
  p.car={...p,owned:true,driven:true,variant:0,cab:true}
  life.player=p
  life.cameraYaw=0
  life.cars.push(p.car)
  if(!traffic)life.refreshAt=Infinity
  life.report('mission',p,stars)
  life.seen=true
  life.dispatchAt=life.scanAt=Infinity
  life.blockAt=0
  life.lastContact=0
  return {life,p,world,lines}
}
function frame(life){
  life.lastContact=life.time
  life.update(1/30,life.player)
}
function posts(life){
  return life.cars.filter(c=>c.blockade)
}

test('Two staggered posts on wide avenues preserve a through lane for a tandem truck',()=>{
  for(const stars of [3,4,5])for(const quality of [0,1,2])for(const width of [11,12.5,13.4,16.7]){
    const {life,p,world}=town({stars,quality,width})
    const view=makeView(life,p,false)
    frame(life)
    const pair=stars>=4&&width>=12.5
    assert.equal(posts(life).length,pair?2:1,JSON.stringify({width,quality,stars}))
    const q=life.cordon
    assert.ok(q)
    assert.equal(life.people.length,2*q.cars.length)
    for(const c of q.cars){
      assert.ok(canEnter(view,c))
      assert.ok(c.uncrewed&&c.siren)
      assert.ok(canFit(world,c,c,c.yaw))
    }
    for(const n of life.people)assert.ok(canEnter(view,n,true))
    if(pair)assert.deepEqual(q.cars.map(c=>c.unit),[stars===5?'special':'dps','patrol'])
    const heavy={variant:2,model:'tipper'}
    for(let d=-10;d<10;d+=.14){
      const car={...heavy,x:q.x,z:q.z-d,yaw:q.yaw}
      assert.ok(canFit(world,car,car,q.yaw))
      for(const b of q.cars)assert.ok(!collision(car,car,q.yaw,b))
      for(const n of life.people)assert.ok(!insideCar(n,car,.34),'officer on escape lane')
    }
  }
})

test('No new blockade on bridges, in an arch, inside an alley, in search or without contact',()=>{
  for(const road of [{bridge:true},{passage:true},{type:'service'},{width:6.5}]){
    const {life,p}=town({road})
    assert.equal(roadblock(life,p),null)
    assert.equal(life.cordon,null)
  }
  for(const changes of [{search:13},{seen:false},{wanted:2}]){
    const {life,p}=town()
    Object.assign(life,changes)
    assert.equal(roadblock(life,p),null)
  }
  const {life}=town({road:{oneway:true}})
  frame(life)
  assert.equal(posts(life).length,1)
})

test('Radio call cannot place a roadblock on a disconnected street or an adjoining slip road',()=>{
  const primary=p=>({type:'primary',width:10.2,p})
  const main=primary([0,1400,0,-1400])
  for(const [roads,expect] of [
    [[primary([0,1400,0,-120]),primary([11,-120,11,-1400])],false],
    [[primary([0,1400,0,-120]),primary([0,-120,0,-1400])],true],
    [[main,{type:'residential',width:4,p:[-6,1400,-6,-1400]}],false],
    [[main,{type:'residential',width:4,p:[-9,1400,-9,-1400]}],true],
  ]){
    const {life,p}=town({quality:0})
    life.world=new World({bounds:[-300,-1500,300,-1500,300,1500,-300,1500],
      buildings:[],areas:[],lights:[],roads})
    assert.equal(!!roadblock(life,p),expect)
  }
})

test('The crew remains physically present beyond the camera cut, then both cars stand down together',()=>{
  for(const quality of [0,1,2]){
    const {life}=town({quality,traffic:true})
    life.refreshAt=Infinity
    frame(life)
    const q=life.cordon,crew=life.people.slice()
    assert.equal(q.cars.length,2)
    assert.equal(crew.length,4)
    for(let i=0;i<5;i++){
      life.refreshAt=0
      frame(life)
      assert.ok(crew.every(n=>life.people.includes(n)))
    }
    for(let i=0;i<33;i++)frame(life)
    assert.ok(q.cars.every(c=>c.uncrewed&&c.blockade))
    life.search=33
    stepCordon(life)
    assert.equal(life.cordon,null)
    assert.ok(crew.every(n=>n.returning))
    assert.ok(q.cars.every(c=>!c.blockade))
    // Far posts are beyond the pedestrian stream cut. Keep both crews
    // until the regular doorway animation has actually finished.
    life.refreshAt=0
    frame(life)
    assert.ok(crew.every(n=>life.people.includes(n)))
    for(let i=0;i<18;i++)frame(life)
    assert.ok(crew.every(n=>n.boarded))
    assert.ok(q.cars.every(c=>!c.uncrewed))
    life.dismiss()
    assert.ok(q.cars.every(c=>!c.siren))
  }
})

test('A measured drive between posts keeps the people outside the lane and emits one radio call',()=>{
  const {life,p,world,lines}=town({quality:0})
  frame(life)
  const q=life.cordon,crew=life.people.slice()
  assert.equal(q.cars.length,2)
  // A test observer keeps the initial pursuit active. Restore normal
  // sight checks as soon as the checkpoint itself can see the cab.
  for(let i=0;i<660&&life.cordon;i++){
    const c=p.car
    const impact=driveCar(c,{gas:.24,steer:0},1/30,world,life)
    assert.equal(impact,0)
    Object.assign(p,{x:c.x,z:c.z,yaw:c.yaw,speed:c.speed})
    life.lastSeen={x:c.x,z:c.z}
    if(gap(q,p)<37)life.scanAt=0
    frame(life)
    for(const n of crew)assert.ok(!insideCar(n,c,.34))
  }
  assert.equal(life.cordon,null)
  assert.ok(p.z<q.z-16)
  assert.equal(lines.filter(l=>l.event==='cordon').length,1)
  assert.equal(life.arrest,0)
})

test('An abandoned or captured post cannot indefinitely block later deployments',()=>{
  const {life}=town()
  frame(life)
  const q=life.cordon
  q.cars[0].borrowed=true
  stepCordon(life)
  assert.equal(life.cordon,null)
  assert.ok(q.cars.every(c=>!c.blockade))
  life.dismiss()
  assert.ok(!life.wanted)
})
