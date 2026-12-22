import {test} from 'node:test'
import assert from 'node:assert/strict'
import {RoadDriver,roadCourse} from '../src/life/road-driver.js'

// Straight section of the trip with an occupied taxi and no junctions.
function stretch(){
  const cab={x:0,z:0,speed:0,yaw:0,variant:0,hired:true}
  const rider={x:0,z:0,car:null,passenger:cab}
  const world={path:(a,b)=>[a,b],blocked:()=>false}
  const life={world,cars:[cab],people:[],hooks:{}}
  const driver=new RoadDriver(roadCourse(world,[cab,{x:0,z:-100}]))
  const tick=()=>driver.controls(life,cab,rider,1/30,12)
  return {driver,cab,rider,life,tick}
}

test('A passenger does not force the cab onto the shoulder after an overtake',()=>{
  const {life,driver,tick}=stretch()
  life.cars.push({x:.5,z:-12,variant:0,yaw:0,parked:true})
  tick()
  assert.ok(driver.side<0&&driver.side>=-2.52)
  life.cars.pop()
  driver.clock=driver.passUntil
  tick()
  assert.equal(driver.side,0)
})

test('The taxi still checks a post on the passing side and walkers on the way back',()=>{
  const {life,driver,tick}=stretch()
  life.cars.push({x:.5,z:-12,variant:0,yaw:0,parked:true})
  life.hooks.fixture=(x,z)=>x<0&&z<-6
  tick()
  assert.ok(driver.side>0)
  life.cars.pop()
  life.people.push({x:0,z:-9,hp:100})
  driver.clock=driver.passUntil
  tick()
  assert.ok(driver.side>0)
  life.people.pop()
  driver.clock=driver.passUntil
  tick()
  assert.equal(driver.side,0)
})

test('A stalled taxi can reverse away from a fixed object without treating null as the player vehicle',()=>{
  const {driver,cab,tick}=stretch()
  driver.clock=4
  driver.stall=2
  cab.hired=false
  assert.notEqual(tick().gas,-1)
  cab.hired=true
  assert.equal(tick().gas,-1)
})

test('A stationary pedestrian in front permits a retreat only once the rear is clear',()=>{
  const {life,driver,tick}=stretch()
  driver.clock=5
  driver.stall=4
  life.people.push({x:0,z:-3,hp:100},{x:0,z:4,hp:100})
  assert.notEqual(tick().gas,-1)
  life.people.pop()
  assert.equal(tick().gas,-1)
})

test('On a narrow two-way residential road the cab keeps right only if the shoulder is clear',()=>{
  const {life,cab,tick}=stretch()
  const s={dx:0,dz:-1,r:{width:3.8,type:'residential',drive:true}}
  life.world.nearest=(x,z,r,test)=>test(s)?{x:0,z,s}:null
  cab.speed=9
  const controls=tick()
  assert.ok(controls.steer>0&&controls.gas<0)
  life.hooks.fixture=x=>x>1
  assert.equal(tick().steer,0)
  life.hooks.fixture=null
  s.r.oneway=true
  assert.equal(tick().steer,0)
  s.r.oneway=false
  cab.hired=false
  assert.equal(tick().steer,0)
})

test('Meeting a motorcycle at a bend slows the cab before the front wheel enters the lane',()=>{
  const {life,cab,tick}=stretch()
  const bike={x:-1.9,z:-13,yaw:Math.PI,bike:true}
  const n={...bike,hp:100,scooter:{ai:{proxy:bike}}}
  life.people.push(n)
  cab.speed=7
  assert.ok(tick().gas<0)
  n.yaw=0
  assert.ok(tick().gas>0)
  n.yaw=Math.PI
  n.ground=5
  assert.ok(tick().gas>0)
  n.ground=0
  n.x=0
  n.z=-3.4
  cab.speed=0
  assert.ok(tick().handbrake)
})
