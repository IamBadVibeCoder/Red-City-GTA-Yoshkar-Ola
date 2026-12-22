import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import { makeCar, poseCar, disposeCar, driveCar, touchesCar, hurtCar, repairCar } from '../src/vehicles/index.js'
import { tickDamage } from '../src/vehicles/damage.js'
import { collision } from '../src/life/traffic.js'

const empty = { blocked: () => false }
const create = (variant = 0, setup = {}) =>
  ({ variant, x:0, z:0, yaw:0, hp:100, speed:0, parked:false, driven:true, ...setup })

function advance(c, controls, seconds, hz=30, world=empty, life={cars:[c]}) {
  let peak=0
  for (let i=0; i<Math.round(seconds*hz); i++)
    peak=Math.max(peak,driveCar(c,controls,1/hz,world,life))
  return peak
}

test('Throttle, braking and steering use metres, right-handed azimuth, and bounded time steps', () => {
  const a=create(), b=create()
  advance(a,{gas:1},5,30)
  advance(b,{gas:1},5,60)
  assert.ok(a.speed>16 && a.speed<27)
  assert.equal(a.x,0)
  assert.ok(a.z<-30)
  assert.ok(Math.abs(a.z-b.z)<1e-8)
  const before=a.z
  advance(a,{gas:-1},.1)
  assert.ok(a.brake && a.hazard>0)
  advance(a,{gas:-1},4)
  assert.ok(a.speed< -4 && a.z>before-30)
  const start=a.z
  advance(a,{gas:-1},1.6)
  assert.ok(a.z>start)
  advance(b,{gas:1,steer:1},1)
  assert.ok(b.x>0 && b.yaw>0)
  const idle=create()
  advance(idle,{steer:1},.5)
  assert.equal(idle.yaw,0)
  assert.equal(driveCar(idle,{},0,empty,{}),0)
})

test('Surface, rain, a flat tyre, handbrake and chassis affect handling', () => {
  const forward=(v,world=empty)=>{
    const c=create(v)
    advance(c,{gas:1},3,60,world)
    return c
  }
  assert.ok(forward(1).speed>forward(2).speed)
  assert.ok(forward(0).speed>forward(0,{...empty,nearest:()=>null}).speed)
  const brake=rain=>{
    const c=create(0,{speed:17})
    advance(c,{gas:-1},.85,60,empty,{cars:[c],rain})
    return c
  }
  assert.ok(brake(1).speed>brake(0).speed)
  const tyre=create()
  hurtCar(tyre,.9,-1.29,11,'shot',.32)
  advance(tyre,{gas:1},3)
  assert.ok(tyre.x>0 && tyre.speed<forward(0).speed)
  const dry=create(0,{ speed:16 }), skid={...dry}
  advance(skid,{gas:1,steer:.91,handbrake:true},.6)
  advance(dry,{gas:1,steer:.91},.6)
  assert.ok(Math.abs(skid.slide)>Math.abs(dry.slide))
  assert.ok(skid.brake && skid.speed<dry.speed)
  advance(skid,{handbrake:true},3)
  assert.equal(skid.speed,0)
})

test('Swept contacts stop at a wall, preserve escape on start overlap and localize damage', () => {
  const wall={blocked:(_x,z,r)=>z-r<=-10}
  const fast=create(0,{speed:39,z:-6.6})
  const impact=driveCar(fast,{gas:1},1/30,wall,{cars:[fast]})
  assert.ok(impact>33)
  assert.ok(fast.z>-7.8 && fast.hp<73)
  assert.ok(fast.dents[0].z<-1.7)
  const spawn=create(0,{z:-7.9})
  advance(spawn,{gas:-1},.86,60,wall)
  assert.ok(spawn.z>-7.24)
  const small=create(1,{yaw:Math.PI/2})
  assert.ok(touchesCar(small,2.1,0))
  assert.ok(!touchesCar(small,0,2.1))
  assert.ok(!touchesCar(small,2.21,1.18))
  const bus=create(4,{transit:true})
  assert.ok(touchesCar(bus,.2,-5.95))
  assert.ok(!touchesCar(bus,1.9,-6.8))
})

test('Car contacts affect both bodies without tunnelling into a parked car or a bystander', () => {
  const a=create(0,{speed:21}), b=create(1,{driven:false,parked:true,z:-4.3})
  const life={cars:[a,b],people:[{x:0,z:-6.8,hp:100}]}
  const impact=driveCar(a,{gas:1},1/30,empty,life)
  assert.ok(impact>18)
  assert.equal(a.hitCar,b)
  assert.ok(a.hp<100 && b.hp<100)
  assert.ok(!collision(a,a,a.yaw,b))
  assert.equal(b.z,-4.3)
  assert.ok(a.dents[0].z<0 && b.dents[0].z>0)
})

test('Solid and broken fixtures use the same predicted body transform', () => {
  for (const solid of [true,false]) {
    const c=create(0,{speed:20})
    let called=0
    const peak=driveCar(c,{gas:1},1/30,empty,{cars:[c],obstacle(car,x,z,yaw,speed){
      assert.equal(car,c)
      assert.ok(z<car.z && x===car.x && yaw===car.yaw && speed>19)
      called++
      return solid
    }})
    assert.ok(called)
    assert.equal(peak>10,solid)
    assert.equal(c.hp<100,solid)
    assert.equal(c.z===0,solid)
  }
})

test('Damage follows the rotated vehicle and repair restores lights, glass and tyres', () => {
  const c=create(0,{yaw:Math.PI/2})
  hurtCar(c,2.19,.61,6,'shot',.66)
  assert.equal(c.lightsOut,2)
  hurtCar(c,-1.29,-.9,8,'shot',.33)
  assert.equal(c.punctures,4)
  hurtCar(c,.51,.89,8,'shot',1.21)
  assert.equal(c.glassOut,2)
  hurtCar(c,1.9,.12,8,'shot',1.2)
  assert.equal(c.glassOut,18)
  hurtCar(c,-2,0,62,'crash')
  assert.ok(c.fire && c.smoke)
  tickDamage(c,6)
  assert.equal(c.hp,0)
  assert.equal(hurtCar(c,-2,0,33),null)
  tickDamage(c,7)
  assert.ok(!c.fire && c.smoke)
  tickDamage(c,12)
  assert.ok(!c.smoke)
  repairCar(c)
  assert.equal(c.hp,100)
  assert.deepEqual(c.dents,[])
  assert.equal(c.glassOut|c.lightsOut|c.punctures,0)
  assert.ok(!c.fire && !c.smoke)
})

test('Deformation is instance-local and all shared meshes survive disposal', () => {
  const a=create(), b=create()
  const g=makeCar(a), twin=makeCar(b)
  const data=g.userData.vehicle, copy=twin.userData.vehicle
  assert.equal(data.body.geometry,copy.body.geometry)
  const before=copy.body.geometry.attributes.position.array.slice()
  hurtCar(a,-.88,1.92,36,'crash')
  hurtCar(a,.87,.55,56,'shot',1)
  poseCar(g,a,.12,.87)
  assert.notEqual(data.body.geometry,copy.body.geometry)
  assert.notDeepEqual(data.body.geometry.attributes.position.array,before)
  assert.deepEqual(copy.body.geometry.attributes.position.array,before)
  assert.ok(data.fragments?.geometry.attributes.position.count>0)
  assert.ok(data.cloud?.visible && data.cloud.count===24)
  assert.ok(data.lamps.groups.some(p=>p.on===0x17181a))
  repairCar(a)
  poseCar(g,a,.24,1)
  assert.equal(data.body.geometry,copy.body.geometry)
  assert.ok(!data.fragments && !data.cloud.visible)
  let disposed=0
  data.lamps.geometry.addEventListener('dispose',()=>disposed++)
  data.body.geometry.addEventListener('dispose',()=>disposed++)
  disposeCar(g)
  disposeCar(g)
  assert.equal(disposed,1)
  poseCar(twin,b,.2,0)
  disposeCar(twin)
})

test('Every car has three levels, finite wheel transforms, lights, shadows and a releasable pose', () => {
  for (const variant of [0,1,2,3,4]) {
    const c=create(variant,{x:25,z:-5,speed:13,yaw:.7,transit:variant===4,siren:variant===3,routeNumber:'М12'})
    const g=makeCar(c)
    const v=g.userData.vehicle
    assert.ok(g.isGroup && v.lod.levels.length===3)
    assert.ok(v.body.castShadow && v.far.castShadow)
    assert.ok(v.far.geometry.index.count<v.body.geometry.index.count)
    const scene=new T.Scene()
    scene.add(g)
    const start=v.wheels.instanceMatrix.array.slice()
    poseCar(g,c,.18,1)
    assert.equal(g.position.x,25)
    assert.equal(g.position.z,-5)
    assert.equal(g.rotation.y,-.7)
    assert.ok(v.wheels.instanceMatrix.array.every(Number.isFinite))
    assert.notDeepEqual(v.wheels.instanceMatrix.array,start)
    if (variant===3) {
      poseCar(g,c,.23,1)
      assert.ok(v.lamps.groups.some(p=>p.key==='blue' && p.on))
    }
    if (c.transit) {
      const door=v.doors.geometry.attributes.position
      const z=door.getZ(0)
      c.doorsOpen=true
      for (let i=0;i<8;i++) poseCar(g,c,.3+.11*i,0)
      assert.ok(Math.abs(door.getZ(0)-z)>.58)
      c.doorsOpen=false
      for (let i=0;i<7;i++) poseCar(g,c,1.3+.11*i,0)
      assert.ok(Math.abs(door.getZ(0)-z)<.00001)
    }
    disposeCar(g)
    assert.equal(g.parent,null)
  }
})

test('A taxi loads passengers under reflective glass and animated doors close when moving',()=>{
  const car=create(0,{cab:true,passengers:3,waitingPassengers:3,pickupDoors:[0,1,1,0]})
  const taxi=makeCar(car)
  const normal=makeCar(create())
  const data=taxi.userData.vehicle
  assert.ok(data.body.geometry.index.count>normal.userData.vehicle.body.geometry.index.count)
  assert.ok(data.far.geometry.index.count>normal.userData.vehicle.far.geometry.index.count)
  assert.ok(data.glass.material.transparent)
  poseCar(taxi,car,0)
  const solo=data.driver.geometry
  for(let i=1;i<=5;i++)poseCar(taxi,car,i*.1)
  assert.ok(data.swing[1].mesh.rotation.y>.8 && data.swing[2].mesh.rotation.y<-.8)
  car.speed=3
  car.waitingPassengers=0
  for(let i=6;i<=10;i++)poseCar(taxi,car,i*.1)
  assert.equal(data.riders,3)
  assert.ok(data.driver.geometry.index.count>solo.index.count)
  assert.ok(!data.swing[1].mesh.visible && !data.swing[2].mesh.visible)
  hurtCar(car,.86,.54,26,'shot',1)
  poseCar(taxi,car,1.1)
  assert.notEqual(data.glass.geometry,data.detailed.glass)
  repairCar(car)
  poseCar(taxi,car,1.2)
  assert.equal(data.glass.geometry,data.detailed.glass)
  disposeCar(taxi)
  disposeCar(normal)
})

test('Rain animates the wipers and spray and the middle level preserves glazing at the other kerb',()=>{
  const camera=new T.PerspectiveCamera()
  for (const variant of [0,1,2,3,4]) {
    const car = create(variant,{quality:0, speed:18, rain:.96,transit:variant===4,routeNumber:'М12'})
    const g=makeCar(car)
    const v=g.userData.vehicle
    poseCar(g,car,0,0)
    const dry=v.lamps.geometry.attributes.position.array.slice()
    poseCar(g,car,.1,.2)
    assert.ok(v.lamps.wipers.value>0)
    assert.notDeepEqual(v.lamps.geometry.attributes.position.array,dry)
    assert.ok(v.pools.spraying)
    car.speed=car.rain=0
    for(let i=2;i<=14;i++)poseCar(g,car,i*.1,.2)
    assert.equal(v.lamps.wipers.value,0)
    assert.equal(v.pools.spraying,false)
    const showAt=distance=>{
      camera.position.set(0,0,distance)
      camera.updateMatrixWorld()
      g.updateMatrixWorld()
      v.lod.update(camera)
      return v.lod.getCurrentLevel()
    }
    assert.equal(showAt(6),0)
    assert.equal(showAt(car.transit?75:52),1)
    assert.equal(showAt(car.transit?60:27),1)
    assert.ok(v.roadside.isMesh && v.roadside.visible)
    const mesh=v.roadside.geometry
    assert.ok(mesh.attributes.uv.array.some((value,i)=>i%2===0&&value===2))
    assert.ok(mesh.attributes.position.array.every(Number.isFinite))
    assert.equal(showAt(160),2)
    assert.equal(showAt(21),0)
    disposeCar(g)
  }
})
