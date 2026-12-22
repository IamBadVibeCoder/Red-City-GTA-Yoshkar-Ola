import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {commuters} from '../src/vehicles/chassis.js'
import {makeCar,poseCar,disposeCar,hurtCar,repairCar} from '../src/vehicles/index.js'
import {cabinEye} from '../src/vehicles/cabin.js'

function setup(model){
  const spec=commuters[model]
  const car={x:0,z:0,yaw:0,model,variant:spec.variant,color:spec.colors[1],speed:0,driven:true,hp:100}
  const group=makeCar(car)
  return {spec,car,group,d:group.userData.vehicle}
}

test('Four hinged panels retain vehicle-specific paint, handle, window and clearance at the tyres',()=>{
  for(const name of Object.keys(commuters)){
    const {spec,car,group,d}=setup(name)
    assert.equal(d.swing,undefined)
    const source=d.body.geometry
    car.pickupDoors=[1,1,1,1]
    for(let i=1;i<=16;i++)poseCar(group,car,i/30,.38)
    assert.ok(d.lounge.panels.visible)
    assert.equal(d.swing.length,4)
    for(const [key,leaf] of d.swing.entries()){
      assert.equal(leaf.progress,1)
      assert.ok(leaf.mesh.visible)
      const curve=d.doorCurve.edges[key]
      const opening=leaf.portal
      assert.deepEqual(curve.toArray(),opening.edgeCurve.toArray())
      const half=spec.span/2-spec.wheel
      assert.ok(opening.hinge+curve.x>-half+.04)
      assert.ok(opening.end-curve.y<half-.04)
      assert.ok(opening.end-opening.hinge-curve.y-curve.x>.345)
      const [body,glass]=leaf.mesh.children
      assert.ok(glass.visible&&glass.material.transparent)
      for(const g of [body.geometry,glass.geometry]){
        for(const k of ['normal','color','position','uv'])assert.ok(g.attributes[k].array.every(Number.isFinite))
        assert.ok(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
        g.computeBoundingBox()
        const bounds=g.boundingBox
        assert.ok(bounds.max.y<=opening.top+.003)
        assert.ok(bounds.min.y>=opening.low-.003)
        assert.ok(bounds.max.z<=opening.w+.002&&bounds.min.z>-.002)
        assert.ok(g.index.count>3)
      }
      assert.ok(body.geometry.index.count<3*690)
      const width=body.geometry.boundingBox.max.x-body.geometry.boundingBox.min.x
      if(key<2)assert.ok(width>.24,name+' missing mirror')
    }
    const original=d.swing.map(v=>v.mesh)
    const leaf=d.swing[0].mesh.children[0].geometry
    const originalLeaf=leaf.attributes.position.array.slice()
    hurtCar(car,-spec.width/2,-.44,8,'shot',.631)
    hurtCar(car,-spec.width/2,-.44,12,'shot',spec.sill+.219)
    poseCar(group,car,.589,.45)
    assert.notDeepEqual(leaf.attributes.position.array,originalLeaf)
    assert.equal(d.swing[0].mesh.children[1].visible,false)
    assert.equal(d.swing[1].mesh.children[1].visible,true)
    repairCar(car)
    poseCar(group,car,.63,.45)
    assert.deepEqual(leaf.attributes.position.array,originalLeaf)
    assert.equal(d.swing[0].mesh.children[1].visible,true)
    car.pickupDoors.fill(0)
    for(let i=20;i<=35;i++)poseCar(group,car,i/30,.47)
    assert.equal(d.body.geometry,source)
    assert.ok(!d.lounge.panels.visible)
    for(const [key,leaf] of d.swing.entries()){
      assert.equal(leaf.mesh,original[key])
      assert.ok(!leaf.mesh.visible)
    }
    disposeCar(group)
  }
})

test('Vehicle-specific mirrors stay on the glass plane through steering and cockpit changes',()=>{
  for(const name of Object.keys(commuters)){
    const {spec,car,group,d}=setup(name)
    const at=cabinEye(car)
    car.rain=.86
    car.wheelAngle=.29
    poseCar(group,car,.185,.5,true,746)
    const glass=d.cabin.mirror.screen.geometry.attributes.position
    for(const sign of [-1,1]){
      const x=sign*(spec.width/2+.099),y=spec.sill+.132,z=spec.z0+.416
      const center=new T.Vector3(x,y,z),q=new T.Vector3()
      let points=0
      for(let k=0;k<glass.count;k++){
        q.fromBufferAttribute(glass,k)
        if(q.distanceTo(center)>.127)continue
        const u=(q.x-x)/(.095*sign)
        assert.ok(Math.abs((q.z-z)-u*.02)<.0001)
        assert.ok(Math.abs(u)<=1.0001)
        points++
      }
      assert.equal(points,36,name+' wing mirror')
    }
    assert.ok(at.y>spec.sill+.223&&at.y<spec.height-.076)
    poseCar(group,car,.365,.64,false)
    assert.equal(d.body.geometry,d.detailed)
    disposeCar(group)
  }
})
