import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {restoreTrain} from '../src/life/trains.js'
import {updateRailSignals,railStop,waitForTrain} from '../src/life/railway-alert.js'
import {throughRoute} from '../src/life/railway-line.js'
import {railPoint,nearest,stationRoute} from '../src/life/railway.js'
import {moveCar} from '../src/life/traffic.js'
import {insideCar,vehicleLength} from '../src/life/math.js'
import {rideable,canPlaceStand} from '../src/life/scooter-map.js'

const world=new World(data)
const route=throughRoute(world)
const dt=1/30
function traffic(q,dir,variant=0){
  const player={x:q.x,z:q.z,hidden:true},horns=[]
  const train={route,at:q.at-116*dir,speed:14,dir,coaches:[]}
  const fixtures=new Fixtures(world)
  fixtures.refresh(player)
  const life={world,player,people:[],cars:[],scooters:[],trains:[train],
    hooks:{fixture:(x,z,r)=>fixtures.at(x,z,r),trainHorn:(t,msg,p)=>horns.push([msg,p.id])}}
  function car(d,sign=1){
    const shift=Math.min(q.width*.135,1.14)*sign
    return {variant,driven:false,hp:100,x:q.x-d*sign*q.dx-q.dz*shift,
      z:q.z-d*sign*q.dz+q.dx*shift,yaw:q.angle+(sign<0?Math.PI:0),speed:4}
  }
  function next(){
    updateRailSignals(life,dt)
    fixtures.senseLifts(dt,life)
  }
  return {train,life,fixtures,next,horns,car}
}

test('Both directions at every road crossing stop before the line and clear after the rear coach',()=>{
  const all=world.sites.railCrossings
  assert.equal(all.length,7)
  assert.equal(all.filter(c=>c.arms.length).length,1)
  for(const q of all)for(const dir of [-1,1])for(const direction of [-1,1]){
    const {life,train,car,next,horns}=traffic(q,dir,direction>0?0:2)
    const c=car(20,direction)
    life.cars=[c]
    let paused=false,crossed=false
    // Include a full reopening cycle and 13 metres beyond the tracks.
    for(let i=0;i<24/dt;i++){
      next()
      const warning=life.railSignals[q.index]
      const at=(train.at-q.at)*dir
      if(at<=q.reach+22.63)assert.ok(warning.active,q.id)
      if(i<58)assert.equal(warning.arm,0)
      if(Math.abs(at)<10)assert.equal(warning.arm,1)
      if(i===2)assert.ok(railStop(life,c)<12)
      const active=moveCar(life,c,life.player,dt,4,0)
      const proj=((q.x-c.x)*q.dx+(q.z-c.z)*q.dz)*direction
      if(!active&&warning.active){
        paused=true
        assert.ok(proj-vehicleLength(c)*.5>=q.stop-.055,q.id)
      }
      if(proj< -13){crossed=true;break}
      train.at+=train.speed*dt*dir
    }
    assert.ok(paused&&crossed,q.id)
    assert.equal(life.railWarning,false)
    assert.deepEqual(horns,[['crossing',q.id]])
  }
})

test('A station before the crossing suppresses false closure only in automatic mode',()=>{
  const q=world.sites.railCrossings[4]
  const {train,next,life}=traffic(q,1)
  train.station=route.stations[3]
  next()
  assert.equal(life.railWarning,false)
  train.manual=true
  next()
  assert.equal(life.railWarning,true)
  const vehicle={x:q.x+6*q.dx,z:q.z+6*q.dz,yaw:q.angle,speed:4,variant:0}
  assert.equal(railStop(life,vehicle),Infinity)
})

test('The full gates at Куяр clear a trapped driver and do not reopen for late arrivals',()=>{
  const q=world.sites.railCrossings[0]
  for(const dir of [-1,1]){
    const {train,next,life,fixtures,car}=traffic(q,1)
    const gates=fixtures.lifts.filter(o=>o.crossing===0)
    assert.equal(gates.length,2)
    const c=car(2,dir)
    life.cars=[c]
    train.at=q.at-27
    for(let i=0;i<118;i++)next()
    const exit=gates.find(o=>Math.cos(o.angle-c.yaw)>.5)
    assert.equal(exit.lift,1)
    assert.equal(gates.find(o=>o!==exit).lift,0)
    life.cars=[car(13,-dir)]
    for(let i=0;i<118;i++)next()
    assert.ok(gates.every(o=>o.lift===0))
    assert.ok(fixtures.at(exit.x,exit.z,.34))
    train.at=q.at+61
    for(let i=0;i<186;i++)next()
    assert.equal(life.railWarning,false)
    assert.ok(gates.every(o=>o.lift===1))
    assert.equal(fixtures.at(exit.x,exit.z,.34),null)
  }
})

test('Pedestrians wait when approaching a live track, but can leave it and cross overhead',()=>{
  const checks=world.sites.railCrossings.map(q=>[route,q.at])
  checks.push([stationRoute(world),stationRoute(world).station+58])
  for(const [path,at] of checks)for(const dir of [-1,1]){
    const centre=railPoint(path,at),b={}
    nearest(path,centre,b)
    const train={route:path,dir,at:at-dir*61,speed:10,hold:0,...railPoint(path,at-dir*61)}
    const life={world,trains:[train]}
    for(const k of [-1,1]){
      const p={x:centre.x-3.1*b.uz*k,z:centre.z+3.1*b.ux*k}
      const yaw=Math.atan2(k*b.uz,k*b.ux)
      assert.ok(waitForTrain(life,p,yaw))
      assert.ok(!waitForTrain(life,p,yaw+Math.PI))
      assert.ok(!waitForTrain(life,{...p,ground:6.4},yaw))
      assert.ok(!waitForTrain(life,centre,yaw))
    }
  }
})

test('No scooter stands on tracks and no vehicles from the other level of a bridge',()=>{
  const life={world,people:[],cars:[],scooters:[],hooks:{}}
  for(const s of world.sites.railWalks){
    assert.ok(!rideable(s))
    const p={x:(s.a.x+s.b.x)*.5,z:(s.a.z+s.b.z)*.5,yaw:0}
    assert.ok(!canPlaceStand(life,p))
  }
  const car={x:1,z:1,yaw:1,variant:2,ground:7.45}
  assert.equal(insideCar({x:1,z:1,ground:0},car),false)
  assert.equal(insideCar({x:1,z:1,ground:7.45},car),true)
})

test('Both island footways and the footbridge gangway signal before the near or far track',()=>{
  let checked=0
  for(const gate of world.sites.footCrossings){
    assert.equal(gate.panels.length,gate.axes.length*2)
    for(const a of gate.axes)for(const dir of [-1,1]){
      const path=a.through?route:stationRoute(world)
      const train={route:path,dir,at:a.at-116*dir,speed:14,hold:0}
      const life={world,trains:[train]}
      Object.assign(train,railPoint(path,train.at))
      updateRailSignals(life,dt)
      const light=life.footSignals.find(v=>v.crossing===gate)
      assert.ok(light.active)
      for(const d of [1,-1]){
        const u=d===1?-.22:gate.len+.22
        const p={x:gate.x+u*gate.dx,z:gate.z+u*gate.dz,ground:gate.ground}
        const yaw=Math.atan2(gate.dx*d,-gate.dz*d)
        assert.ok(waitForTrain(life,p,yaw))
        assert.ok(!waitForTrain(life,p,yaw+Math.PI))
      }
      train.at=a.at+31*dir
      updateRailSignals(life,dt)
      assert.ok(!light.active)
      checked++
    }
  }
  assert.equal(checked,10)
})

test('Angled crossing panels follow the rail to both kerbs',()=>{
  for(const q of world.sites.railCrossings){
    assert.equal(q.panels.length,2)
    assert.ok(q.panels[0].v*q.panels[1].v<0)
    for(const band of q.panels){
      const {t,slope,k,v}=band
      const x=q.x+(t+slope*v)*q.dx-v*q.dz,z=q.z+(t+slope*v)*q.dz+v*q.dx
      const p=railPoint(route,nearest(route,{x,z}))
      assert.ok(Math.hypot(p.x-x,p.z-z)<.013,q.id)
      assert.ok(Math.abs(k-Math.hypot(1,slope))<1e-6)
      assert.ok(Math.abs(v)>q.width*.5)
    }
  }
})

test('New traffic and riders cannot materialise between closed gates at Куяр',()=>{
  const q=world.sites.railCrossings[0]
  for(const i of [0,1,2,4,7]){
    const side=i%2?1:-1,d=22+(i*257)%84,v=q.width*.5+3.85
    const p={x:q.x-side*d*q.dx-v*q.dz,z:q.z-side*d*q.dz+v*q.dx,
      ground:0,yaw:q.angle+(side===1?0:Math.PI),hp:100,speed:0}
    const fixtures=new Fixtures(world)
    const life=new Life(world,{quality:2,seed:2781+127*i,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    life.minutes=974
    const t=life.trains.find(a=>a.route.through)
    assert.ok(restoreTrain(t,{speed:14,at:q.at-77,dir:1,manual:false,stage:2}))
    fixtures.refresh(p)
    life.update(dt,p)
    assert.ok(life.railSignals[0].active)
    assert.ok(life.people.length+life.cars.length>6)
    for(const actor of [...life.people,...life.cars]){
      const x=actor.x-q.x,z=actor.z-q.z
      assert.ok(Math.abs(x*q.dz-z*q.dx)>=q.width*.5+1||Math.abs(x*q.dx+z*q.dz)>=q.stop)
    }
  }
})
