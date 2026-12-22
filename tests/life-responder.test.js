import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {makeView,canEnter} from '../src/life/streaming.js'
import {makeCar as makeTraffic,drive}from '../src/life/traffic.js'
import {takeDriver} from '../src/life/motorists.js'
import {World}from '../src/geo/index.js'
import {Life}from '../src/life/index.js'
import {besideRoad}from '../src/life/people.js'
import {gap}from '../src/life/math.js'
import {approachSite}from '../src/life/responder.js'
import {fall}from '../src/ragdoll.js'
function aidGrid(width,lateral,extra={},yaw=0){
  const roads=[{type:'primary',name:'A',width,lanes:width>10?4:2,p:[0,238,0,-238]},
    {type:'footway',width:2.4,p:[width*.5+1,180,width*.5+1,-180]}]
  const world=new World({bounds:[-180,-250,180,-250,180,250,-180,250],areas:[],buildings:[],roads})
  const lines=[]
  const life=new Life(world,{quality:1,say:(n,l)=>lines.push(l.index),...extra})
  const p=life.player={x:width*.5+2.7,z:4,yaw,speed:0}
  life.cameraYaw=yaw
  life.refreshAt=Infinity
  const n=besideRoad(life,{x:lateral,z:0},1)
  Object.assign(n,{x:lateral,z:0,hp:34,hitUntil:5.2,down:2.3})
  fall(n,0,-1,8,'car')
  life.people=[n]
  return {life,n,p,lines}
}

// All input uses fixed simulation time. Do not rely on render ticks,
// loaded assets, or a call to the response planner between game frames.
function advance(life,until,frames=30*58,hz=30){
  for(let i=0;i<frames;++i){
    life.update(1/hz,life.player)
    if(until())return true
  }
  return false
}

test('A serious traffic injury brings one actual crew from an unseen road and it drives off again',()=>{
  for(const [width,lateral,hz] of [[7,3.8,30],[10,.84,60],[13.4,8,30],[7,18,30]]){
    const {life,p,n,lines}=aidGrid(width,lateral)
    const view=makeView(life,p,false)
    const path=approachSite(life,n)
    assert.ok(path)
    assert.ok(canEnter(view,path.path.p,false,1))
    life.update(1/hz,p)
    assert.equal(life.emergency?.phase,'drive')
    const e=life.emergency,car=e.car
    const stages=[]
    let steps=0,previous={...car},treated=false
    assert.ok(advance(life,()=>{
      assert.equal(life.cars.filter(c=>c.emergency).length,1)
      assert.ok(gap(car,previous)<.59,'van followed the road without a position jump')
      previous={x:car.x,z:car.z}
      if(!life.emergency)return true
      if(stages.at(-1)!==e.phase)stages.push(e.phase)
      if(e.phase==='drive')assert.equal(car.siren,true)
      if(e.actor?.treating>.9){
        treated=true
        assert.ok(gap(e.actor,n)<1.5)
        assert.ok(e.actor.crewVest&&e.actor.responder)
        assert.ok(!car.siren&&car.beacons&&car.uncrewed)
      }
      if(e.actor?.speed>1)steps++
      return false
    },hz*55,hz))
    assert.ok(steps>24&&treated)
    assert.deepEqual(stages,['drive','door','unload','approach','assess','return','seat'])
    assert.equal(n.hp,34)
    assert.equal(life.wanted,0)
    assert.equal(car.driverVariant,18)
    assert.ok(e.actor.embarked&&!life.people.includes(e.actor))
    assert.ok(car.route&&!car.uncrewed&&!car.siren&&!car.beacons&&!car.parked)
    assert.equal(lines.at(-1),1)
    assert.ok(lines.includes(2))
    assert.ok(advance(life,()=>car.speed>2,90))
    assert.equal(life.emergency,null)
  }
})

test('A crew stays out of an alley, a visible approach, a scripted job and an active shooting',()=>{
  for(const reason of ['width','view','job','shot','passenger','ordinary','police','slope']){
    const {life,p,n}=aidGrid(reason==='width'?4.7:7,3.8,{busy:()=>reason==='job'},reason==='view'?Math.PI:0)
    if(reason==='shot')life.shots={x:0,z:0,until:20}
    if(reason==='passenger')p.passenger={x:0,z:0}
    if(reason==='ordinary')n.hp=73
    if(reason==='police')n.police=true
    if(reason==='slope')n.ground=-3.2
    life.update(1/30,p)
    assert.equal(life.emergency,null,reason)
  }
})

test('A player impact keeps its original health and wanted outcomes while crews attend only serious cases',()=>{
  for(const [speed,stars,serious]of [[7,1,false],[12,1,true],[20,2,true]]){
    const {life,p,n}=aidGrid(12,2.4)
    Object.assign(n,{gesture:'idle',hp:100,down:0,hitUntil:0,ragdoll:null})
    const c=p.car={x:n.x,z:2.2,speed,yaw:0,variant:0,hp:100,driven:true}
    Object.assign(p,{x:c.x,z:c.z,speed})
    life.cars=[c]
    let stage
    for(let i=0;i<30*36;i++){
      c.speed=p.speed=i<=27?speed:0
      c.z=p.z=c.z-p.speed/30
      life.update(1/30,p)
      if(life.emergency)stage=life.emergency
      else if(stage)break
    }
    assert.equal(life.wanted,stars)
    assert.equal(n.hp,Math.max(0,100-(4.3*speed+.15*speed*speed)))
    assert.equal(!!stage,serious)
    if(serious)assert.ok(stage.actor.embarked)
  }
})

test('Following traffic stops short of an injured person, including a casualty under an active crew',()=>{
  for(const hp of [0,34]){
    const {life,p,n}=aidGrid(7,1.75)
    n.hp=hp
    n.gesture='down'
    const c=makeTraffic(life,life.world.segments[0],220,1,1)
    c.speed=10
    life.cars=[c]
    if(!hp)life.emergency={person:n}
    for(let i=0;i<30*9;i++){
      life.time+=1/30
      drive(life,c,p,1/30)
      assert.ok(gap(c,n)>2.47)
    }
    assert.ok(c.speed<.18&&c.z>2.47)
  }
})

test('A step aside for an approaching vehicle interrupts the foot route and the crew resumes it safely',()=>{
  const {life}=aidGrid(10,4.7)
  assert.ok(advance(life,()=>life.emergency?.phase==='approach'))
  const e=life.emergency,n=e.actor
  n.evadeUntil=life.time+.44
  n.evade=Math.PI/2
  life.update(1/30,life.player)
  assert.ok(e.yieldAt&&e.car.beacons&&n.gesture==='flee')
  assert.ok(advance(life,()=>e.phase==='assess'))
  assert.ok(advance(life,()=>e.actor.embarked))
})

test('A stolen van, violent threat and reset release the scene without replacing its occupants',()=>{
  for(const reason of ['stolen','danger','reset']){
    const {life}=aidGrid(10,4.7)
    assert.ok(advance(life,()=>life.emergency?.phase==='assess'))
    const {car,actor}=life.emergency
    if(reason==='stolen'){
      assert.ok(takeDriver(life,car))
      car.heroAtDoor=true
    }else if(reason==='danger')life.shots={until:life.time+2,x:actor.x,z:actor.z}
    else life.reset()
    life.update(1/30,life.player)
    assert.equal(life.emergency,null)
    if(reason==='reset')continue
    assert.ok(!car.siren&&!car.beacons&&!car.pullOff)
    assert.equal(life.people.filter(n=>n.crewVest).length,1)
    assert.ok(!actor.roadRole&&!actor.treating&&!actor.responder)
    if(reason==='stolen')assert.equal(car.route,null)
  }
})

test('A fatal accident is never reversed by the scene or reported as a recovery',()=>{
  const {life,n,lines}=aidGrid(7,3.8)
  n.hp=0
  assert.ok(advance(life,()=>life.emergency?.phase==='assess'))
  advance(life,()=>!life.emergency)
  assert.equal(n.hp,0)
  assert.ok(!lines.includes(1))
  assert.equal(life.wanted,0)
})

test('The van retains markings after reload but the player cannot keep the response lights',()=>{
  const c={variant:2,color:0xe6eade,emergency:true,x:0,z:0,yaw:0,speed:5,hp:100,siren:true}
  const group=makeCar(c)
  const {blue,text}=group.userData.vehicle.aid
  assert.ok(blue[0].material.isMeshBasicMaterial)
  poseCar(group,c,.318,1)
  assert.ok(blue[1].material.isMeshBasicMaterial&&!blue[0].material.isMeshBasicMaterial)
  c.hp=8
  poseCar(group,c,.33,1)
  assert.equal(text.visible,false)
  disposeCar(group)
  const reloaded=makeCar({...c,emergency:false,siren:false,driven:true,hp:100})
  const restored=reloaded.userData.vehicle.aid
  assert.ok(restored.text.visible&&restored.blue.every(m=>!m.material.isMeshBasicMaterial))
  disposeCar(reloaded)
})
