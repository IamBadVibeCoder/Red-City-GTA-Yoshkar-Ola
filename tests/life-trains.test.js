import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {gap} from '../src/life/math.js'
import {openStep} from '../src/life/people.js'
import {trainSize,railPoint,stationRoute,trainImpact,touchesTrain} from '../src/life/trains.js'
import {driveCar} from '../src/vehicles/index.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const station={x:-609,z:1367,yaw:-1.64,speed:0}
const track=stationRoute(world)
function trial(){
  const horns=[]
  const life=new Life(world,{quality:0,trainHorn:(t,msg)=>horns.push([msg,t.at])})
  life.refreshAt=Infinity
  const p={...station}
  const run=(time,fn)=>{
    for(let i=0;i<Math.round(time*30);i++){
      life.update(1/30,p)
      fn?.()
    }
  }
  return {life,p,run,train:life.trains[0],horns}
}
const side=(coach,dist,d=0)=>({x:coach.x-coach.uz*dist+coach.ux*d,z:coach.z+coach.ux*dist+coach.uz*d})

test('Station rail uses the mapped line and leaves the road at Карла Маркса unobstructed',()=>{
  assert.equal(stationRoute({}),null)
  assert.ok(track.length>1100&&track.length<1120)
  assert.ok(gap(station,railPoint(track,track.station))<14)
  for(let d=track.east-23;d<=track.west+23;d+=.66){
    const p=railPoint(track,d)
    assert.ok(world.rail(p.x,p.z,.47))
    const near=world.nearest(p.x,p.z,13)
    assert.ok(!near||near.d>near.s.r.width*.5+trainSize.width*.5)
  }
})

test('A complete two-platform-call rotation stays on the tracks, clear of the bridge and buildings',()=>{
  const {train:t,run,horns}=trial()
  const opened=new Set()
  let at=t.at,maxSpeed=0
  run(317,()=>{
    if(t.doors>.02){
      assert.equal(t.speed,0)
      assert.ok(t.available)
      assert.ok(Math.abs(t.at-track.station)<.01)
      opened.add(t.stage)
    }
    assert.ok(Math.abs(at-t.at)<.46)
    at=t.at
    maxSpeed=Math.max(t.speed,maxSpeed)
    assert.equal(t.coaches.filter(c=>c.front).length,1)
    const [a,b]=t.coaches
    assert.ok(gap(a,b)>22.67&&gap(a,b)<22.94)
    assert.ok(Math.abs(a.ux*b.ux+a.uz*b.uz+1)<.021)
    for(const c of t.coaches)for(const d of [-11.2,-7.43,0,7.43,11.2]){
      const p=side(c,0,d)
      assert.ok(world.rail(p.x,p.z))
      assert.ok(!world.blocked(p.x,p.z,1.56))
    }
  })
  assert.ok(maxSpeed>12)
  assert.deepEqual([...opened],[0,2])
  assert.deepEqual(horns.slice(0,4).map(q=>q[0]),['approach','depart','approach','depart'])
})

test('Train brakes for a pedestrian on its path, sounds the warning, and resumes once clear',()=>{
  const {p,train:t,run,horns}=trial()
  Object.assign(p,railPoint(track,t.at+134))
  run(20,()=>assert.ok(!touchesTrain({trains:[t]},p.x,p.z)))
  assert.equal(t.speed,0)
  assert.equal(t.doors,0)
  assert.ok(t.at<track.station-37)
  assert.ok(horns.some(([key])=>key==='alert'))
  Object.assign(p,station)
  run(19)
  assert.equal(t.doors,1)
  assert.ok(t.available)
})

test('A person or car cannot pass through a stationary coach but can go above it',()=>{
  const {life,p,train:t,run}=trial()
  run(22)
  assert.equal(t.doors,1)
  const c=t.coaches[0],q=side(c,1.77)
  assert.ok(touchesTrain(life,q.x,q.z,.34))
  assert.ok(!touchesTrain(life,q.x,q.z,.34,7.28))
  assert.ok(!openStep(life,{...side(c,1.93)},q,p))
  const car={...side(c,7),variant:0,hp:100,yaw:c.yaw-Math.PI/2,driven:true,speed:10}
  life.cars.push(car)
  let impact=0
  for(let j=0;j<90&&!impact;j++){
    impact=driveCar(car,{gas:1},1/60,world,life)
    assert.ok(!trainImpact(life,car))
  }
  assert.ok(impact>7)
  assert.ok(car.hp<100&&car.dents?.length)
  assert.equal(car.hitCar,null)
  for(let j=0;j<150;j++)driveCar(car,{gas:-1},1/60,world,life)
  assert.ok(gap(c,car)>6)
})

test('A loaded game on a track starts clear of the train body',()=>{
  const {life,p,train:t,run}=trial()
  Object.assign(p,side(t.coaches[0],0))
  run(.1)
  assert.ok(!touchesTrain(life,p.x,p.z))
  assert.ok(gap(t,p)>240)
})

test('A station call unloads through active doors and accepts waiting passengers in sequence',()=>{
  const {life,p,train:t,run}=trial()
  Object.assign(p,{x:-632,z:1344,yaw:2.83})
  life.refreshAt=0
  run(.1)
  const waiting=life.people.filter(n=>n.rail?.waiting)
  assert.ok(waiting.length>=2)
  const arrived=new Set()
  run(34,()=>{
    for(const n of life.people){
      assert.ok(!touchesTrain(life,n.x,n.z,.314,n.ground))
      if(!n.rail?.aim||arrived.has(n))continue
      assert.equal(t.speed,0)
      assert.ok(t.doors>.93)
      assert.ok(gap(n,n.rail.door)<.12)
      arrived.add(n)
    }
  })
  assert.ok(arrived.size>=2)
  assert.ok(waiting.every(p=>p.embarked&&!life.people.includes(p)))
  for(const p of waiting)assert.ok(t.riders.some(n=>n.variant===p.variant&&n.hp===p.hp))
})

test('The driver sees a vehicle on a curve and respects a parked personal car off camera',()=>{
  for(const offCamera of [false,true]){
    const {life,p,train:t,run}=trial()
    // Leave the cab where a turning line approaches the station.
    const car={...railPoint(track,t.at+114),owned:true,variant:1,yaw:.72,speed:0,hp:100,parked:true}
    life.cars.push(car)
    if(offCamera)Object.assign(p,{x:1128,z:-271})
    run(22,()=>assert.ok(!trainImpact(life,car)))
    assert.equal(t.speed,0)
    assert.equal(t.doors,0)
    assert.ok(gap(car,t)>24&&gap(car,t)<29)
    Object.assign(car,{x:1143,z:-285})
    run(22)
    assert.equal(t.doors,1)
  }
})
