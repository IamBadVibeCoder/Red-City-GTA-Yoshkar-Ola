import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {heavySpecs,heavyFor,heavyEye} from '../src/vehicles/heavy-spec.js'
import {makeHeavy,poseHeavy,disposeHeavy} from '../src/vehicles/heavy.js'
import {hurtCar,repairCar} from '../src/vehicles/damage.js'
import {makeCar,poseCar,disposeCar,cabinEye} from '../src/vehicles/index.js'

const chassis=model=>({model,variant:2,x:0,z:0,yaw:0,hp:100,speed:0,quality:0})
const near=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-5,actual+' instead of '+expected)
function budget(root){
  let triangles=0,calls=0
  root.traverseVisible(mesh=>{
    if(!mesh.isMesh)return
    const g=mesh.geometry
    assert.ok(g.index.array.every(v=>v<g.attributes.position.count))
    for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    if(mesh.isInstancedMesh)assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
    triangles+=g.index.count/3*(mesh.count??1)
    calls++
  })
  return {triangles,calls}
}

test('Грузовой парк не заменяет штатные фургоны, такси, служебные и двухколёсные машины',()=>{
  for(const car of [{model:'tipper',variant:0},{...chassis('lorry'),police:true},
    {...chassis('bread'),cab:true},chassis('pickup'),chassis('patrolVan'),
    chassis('constructor'),chassis('motorcycle'),chassis(''),chassis()]){
    assert.equal(heavyFor(car),null)
  }
})

for(const [model,spec] of Object.entries(heavySpecs)){
  test('Грузовик '+model+' · оси, масштаб, уровни детализации и вращение колёс',t=>{
    const car=chassis(model)
    const group=makeCar(car),data=group.userData.vehicle
    try{
      assert.equal(data.heavy,true)
      assert.equal(data.spec,spec)
      assert.equal(data.wheels.count,2+4*(spec.axles.length-1))
      near(spec.span,spec.axles.slice(1).reduce((a,b)=>a+b,0)/(spec.axles.length-1)-spec.axles[0])
      data.body.geometry.computeBoundingBox()
      const box=data.body.geometry.boundingBox
      assert.ok(Math.abs(box.max.y-spec.height)<.016)
      assert.ok(Math.abs(box.min.z+spec.length*.5)<.055)
      assert.ok(Math.abs(box.max.z-spec.length*.5)<.055)
      const levels=data.lod.levels
      const budgets=levels.map(level=>budget(level.object))
      assert.ok(budgets[0].triangles<15000&&budgets[0].calls<=7)
      assert.ok(budgets[1].triangles<1250&&budgets[1].calls===1)
      assert.ok(budgets[2].triangles<340&&budgets[2].calls===1)
      t.diagnostic(JSON.stringify({model,budgets}))
      const matrix=new T.Matrix4(),point=new T.Vector3()
      for(let i=0;i<data.wheels.count;i++){
        data.wheels.getMatrixAt(i,matrix)
        point.setFromMatrixPosition(matrix)
        near(point.z,spec.axles[i<2?0:1+Math.floor((i-2)/4)])
        near(point.y,spec.wheel-.004)
        assert.ok(Math.abs(point.x)<spec.width*.5)
      }
      car.speed=11
      car.driven=true
      car.wheelAngle=.21
      poseCar(group,car,.1,.4)
      near(data.spin,-1.1/spec.wheel)
      data.wheels.getMatrixAt(0,matrix)
      assert.ok(Math.abs(matrix.elements[2])>.015)
      data.wheels.getMatrixAt(2,matrix)
      near(matrix.elements[2],0)
      group.updateMatrixWorld(true)
      const camera=new T.PerspectiveCamera()
      car.driven=false
      for(const [quality,mid,far] of [[0,28,90],[1,42,122],[2,58,156]]){
        car.quality=quality
        poseCar(group,car,.12)
        for(const [z,index] of [[2,0],[mid+2,1],[far+2,2]]){
          camera.position.set(0,0,z)
          camera.updateMatrixWorld()
          data.lod.update(camera)
          assert.equal(data.lod.getCurrentLevel(),index)
          assert.equal(levels.filter(l=>l.object.visible).length,1)
        }
      }
    }finally{disposeCar(group)}
    assert.ok(!group.userData.vehicle)
  })

  test('Грузовик '+model+' · повреждения одного экземпляра, прокол, стёкла, аварийка и ремонт',()=>{
    const car=chassis(model)
    const g=makeHeavy(car),other=makeHeavy({...car})
    const d=g.userData.vehicle,peer=other.userData.vehicle
    try{
      const body=d.body.geometry,pane=d.glass.geometry
      assert.equal(body,peer.body.geometry)
      assert.equal(pane,peer.glass.geometry)
      assert.equal(d.wheels.geometry,peer.wheels.geometry)
      assert.notEqual(d.lamps.geometry,peer.lamps.geometry)
      const old=body.attributes.position.array.slice()
      hurtCar(car,-.747,-spec.length/2,36,'crash',.68)
      hurtCar(car,spec.width/2,spec.axles.at(-1),21,'shot',spec.wheel)
      car.rain=.88
      car.hazard=1
      poseHeavy(g,car,.16)
      assert.ok(car.glassOut&16)
      assert.ok(car.punctures&8)
      assert.notEqual(d.body.geometry,body)
      assert.notEqual(d.glass.geometry,pane)
      assert.ok(d.body.geometry.attributes.position.array.some((p,i)=>p!==old[i]))
      assert.deepEqual(peer.body.geometry.attributes.position.array,old)
      const bulb=(key,index)=>d.lamps.groups.find(a=>a.key===key&&a.index===index)
      assert.equal(bulb('head',0).on,0x17181a)
      assert.equal(bulb('blink',1).on,0xffbc2c)
      assert.equal(d.lamps.wipers.value,0)
      const matrix=new T.Matrix4()
      d.wheels.getMatrixAt(d.wheels.count-1,matrix)
      near(matrix.elements[13],spec.wheel*.68-.004)
      hurtCar(car,.11,-spec.length*.5,66,'crash',.8)
      poseHeavy(g,car,.29)
      assert.equal(d.cloud.count,24)
      assert.equal(d.driver.visible,false)
      let disposed=0
      for(const obj of [d.body,d.glass])obj.geometry.addEventListener('dispose',()=>disposed++)
      repairCar(car)
      poseHeavy(g,car,.41)
      assert.equal(disposed,2)
      assert.equal(d.cloud.visible,false)
      assert.equal(d.body.geometry,body)
      assert.equal(d.glass.geometry,pane)
      assert.ok(d.lamps.wipers.value>0)
      assert.equal(d.driver.visible,true)
    }finally{
      disposeHeavy(g)
      disposeHeavy(other)
      disposeHeavy(g)
    }
    assert.equal(d.cache.refs,0)
  })

  test('Грузовик '+model+' · точка зрения, свободный руль, приборы, дождь и выход из кабины',()=>{
    const car={...chassis(model),speed:11,wheelAngle:.19,rain:.91,x:641,z:957,yaw:1.04}
    const group=makeCar(car),d=group.userData.vehicle
    try{
      poseCar(group,car,.11,.73,true,1045)
      group.updateMatrixWorld(true)
      const expected=group.localToWorld(new T.Vector3(...spec.eye))
      near(cabinEye(car).distanceTo(expected),0)
      near(heavyEye(car,new T.Vector3()).distanceTo(expected),0)
      assert.equal(d.driver.visible,false)
      assert.equal(d.trim.visible,false)
      assert.equal(d.glass.material,d.cabin.screen)
      near(d.cabin.gauge.speed,39.6)
      assert.ok(d.cabin.wheel.rotation.z<-.4)
      assert.ok(d.cabin.screen.uniforms.wet.value>.86)
      const [x,y,z]=spec.eye
      for(const [u,v,w] of [[x,y-.355,z-.557],[x,y-.46,z-.544],[0,y-.48,z-.711]]){
        const goal=group.localToWorld(new T.Vector3(u,v,w))
        const ray=new T.Raycaster(expected,goal.clone().sub(expected).normalize(),0,expected.distanceTo(goal))
        assert.deepEqual(ray.intersectObject(d.body,false).map(hit=>hit.distance),[])
      }
      const root=d.cabin.root
      poseCar(group,car,.19)
      assert.equal(d.cabin,null)
      assert.equal(root.parent,null)
      assert.equal(d.driver.visible,true)
      assert.equal(d.trim.visible,true)
    }finally{disposeCar(group)}
  })
}
