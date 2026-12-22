import {test} from 'node:test'
import assert from 'node:assert/strict'
import {lineup} from '../tools/road-test.mjs'
import {TyreTrails,printAxle,skid} from '../src/render/tyre-trails.js'
import {driveCar,specFor} from '../src/vehicles/handling.js'
import {vehicleWidth} from '../src/life/math.js'
import {Scene} from 'three'

const road={blocked:()=>false,nearest:()=>({d:0,s:{r:{width:11,surface:'asphalt'}}})}
const create=()=>{
  const rig=new TyreTrails(new Scene())
  const car={x:0,z:0,yaw:0,variant:0,driven:true,hp:100,speed:14,handbrake:true}
  const g={world:road,t:0,weather:{wet:0},player:{car}}
  const models=new Map([[car,{userData:{vehicle:{}}}]])
  function move(amount,dt=1/30){
    car.z-=amount
    g.t+=dt
    rig.update(g,models)
  }
  return {rig,car,g,move}
}
test('The contact patch is below the rearmost axle of all drivable vehicles on sloping roads',()=>{
  const height=(x,z)=>x*.043-z*.021
  for(const sample of lineup){
    const c={...sample,x:0,z:0,yaw:.726,speed:21,hp:100}
    const spec=specFor(c)
    const p=printAxle(c,null,{roadDeck:()=>({height})})
    assert.ok(Math.abs((spec.axles?.at(-1)??spec.span*.5)-Math.hypot(p.x,p.z))<1e-5)
    assert.ok(Math.abs(Math.hypot(p.r.x-p.l.x,p.r.z-p.l.z)-vehicleWidth(c)+.686*spec.wheel)<1e-5)
    assert.equal(p.l.y,height(p.l.x,p.l.z)+.036)
    assert.equal(p.r.y,height(p.r.x,p.r.z)+.036)
    assert.equal(skid(c),0)
    driveCar(c,{handbrake:true},1/30,road,{rain:.5,cars:[]})
    assert.equal(c.handbrake,true)
    assert.ok(skid(c)>.75)
    driveCar(c,{gas:1},1/30,road,{rain:.5,cars:[]})
    assert.equal(c.handbrake,false)
  }
})
test('Rear marks follow the wheel edges, end at rest, never join distant streets or survive a restart',()=>{
  const {rig,car,g,move}=create()
  move(0)
  move(.5)
  assert.ok(rig.mesh.visible)
  assert.equal(rig.count,1)
  assert.equal(rig.mesh.geometry.drawRange.count,12)
  move(.5)
  for(const i of [2,3,6,7])assert.equal(rig.position.getZ(i),rig.position.getZ(i+6))
  move(380)
  assert.equal(rig.count,2)
  car.speed=0
  move(0)
  assert.equal(rig.count,2)
  move(0,40)
  assert.equal(rig.mesh.visible,false)
  car.speed=16
  move(0);move(.64)
  assert.equal(rig.count,1)
  g.t=0
  move(.3)
  assert.equal(rig.count,0)
})
test('Wet skids disappear sooner. Extended drifts cannot grow the buffer',()=>{
  const {rig,g,move}=create()
  move(0);move(.6)
  const dry=rig.tread.getZ(0)
  g.weather.wet=1
  move(.6)
  assert.ok(rig.tread.getZ(8)<dry)
  const bytes=rig.tread.array.byteLength
  for(let i=0;i<2400;i++)move(.34)
  assert.equal(rig.tread.array.byteLength,bytes)
  assert.equal(rig.mesh.geometry.drawRange.count,rig.mesh.geometry.index.count)
})
