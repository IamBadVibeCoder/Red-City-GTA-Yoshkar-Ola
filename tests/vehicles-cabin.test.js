import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCar,poseCar,disposeCar,cabinEye,cabinMirror,hurtCar,repairCar} from '../src/vehicles/index.js'

const fleet=[
  [0,'',true],[0,''],[0,'retro'],[1,''],[1,'cross'],[2,''],[2,'pickup'],
  [2,'patrolVan',false,true],[2,'',false,true],[3,'',false,true],[4,''],
].map(([variant,model,cab=false,police=false])=>({variant,model,cab,police,
  transit:variant===4,x:44,z:-12,yaw:1.027,speed:14,driven:true,hp:100}))

function obstruction(model,car,side,pitch){
  const at=cabinEye(car)
  const yaw=car.yaw+side
  const forward=new T.Vector3(Math.sin(yaw),-Math.tan(pitch),-Math.cos(yaw)).normalize()
  const ray=new T.Raycaster(at,forward,.079,6.38)
  const hit=[]
  model.updateMatrixWorld(true)
  model.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)ray.intersectObject(o,false,hit)})
  return hit
}
function near(source){
  const model=makeCar(source),d=model.userData.vehicle
  const camera=new T.PerspectiveCamera()
  cabinEye(source,camera.position)
  model.updateMatrixWorld(true)
  camera.updateMatrixWorld()
  d.lod.update(camera)
  return {model,d}
}
test('Driver and passenger have a clear view of the road through every model',()=>{
  for(const sample of fleet){
    const c={...sample}
    const {model,d}=near(c)
    const shape=d.body.geometry,glazing=d.glass.material,driver=d.driver.geometry
    poseCar(model,c,.02,.4,true,719)
    assert.equal(d.driver.visible,c.transit)
    assert.equal(d.glass.material,d.cabin.screen)
    assert.notEqual(d.glass.material,glazing)
    assert.ok(d.glass.material.transparent)
    for(const angle of [0,.063,-.063]){
      for(const pitch of [0,.075,.118]){
        const blocked=obstruction(model,c,angle,pitch)
        assert.equal(blocked.length,0,[c.variant,c.model,angle,pitch,blocked[0]?.distance].join('/'))
      }
    }
    const a=cabinEye(c),b=new T.Vector3(...d.cabin.mount)
    model.localToWorld(b)
    assert.ok(a.distanceTo(b)<1e-5)
    poseCar(model,c,.07,.5)
    assert.equal(d.cabin,null)
    assert.equal(d.glass.material,glazing)
    assert.equal(d.body.geometry,shape)
    assert.equal(d.driver.geometry,driver)
    assert.equal(d.driver.visible,true)
    disposeCar(model)
  }
})

test('Vehicle changes do not replace the exterior of another car sharing the chassis',()=>{
  const car={...fleet[0],passengers:1}
  const {model,d}=near(car)
  const other=near({...car})
  const shell=other.d.body.geometry
  poseCar(model,car,.4,.4,true,1401)
  assert.notEqual(d.body.geometry,shell)
  assert.equal(d.detailed,shell)
  assert.ok(d.body.geometry.index.count<shell.index.count)
  assert.ok(d.driver.visible)
  assert.ok(d.driver.geometry.attributes.position.count<other.d.driver.geometry.attributes.position.count)
  assert.equal(other.d.cabin,undefined)
  const view=d.cabin.root
  let disposed=0
  d.cabin.screen.addEventListener('dispose',()=>disposed++)
  poseCar(model,car,.56,.4,false)
  assert.equal(disposed,1)
  assert.equal(view.parent,null)
  assert.equal(d.body.geometry,shell)
  assert.equal(d.driver.geometry,other.d.driver.geometry)
  disposeCar(model);disposeCar(other.model)
})

test('Steering, gloves, speed and tachometer are driven by live wheel angle and signed speed',()=>{
  const car={...fleet[1],speed:0,wheelAngle:0}
  const {model,d}=near(car)
  poseCar(model,car,1,.6,true)
  const {wheel,gauge}=d.cabin
  const hand=wheel.parent.children[1]
  assert.equal(gauge.speed,0)
  assert.equal(gauge.gear,0)
  assert.ok(gauge.rpm>500)
  const start=hand.rotation.z
  car.speed=21
  car.wheelAngle=.44
  poseCar(model,car,1.08,.6,true)
  assert.ok(wheel.rotation.z<-1.5)
  assert.ok(hand.rotation.z<start)
  assert.ok(Math.abs(gauge.speed-75.6)<1e-6)
  assert.equal(gauge.gear,4)
  assert.ok(gauge.rpm>1400)
  car.wheelAngle=-.48
  car.speed=-6
  poseCar(model,car,1.16,.5,true)
  assert.ok(wheel.rotation.z>1.5)
  assert.ok(hand.rotation.z>start)
  assert.equal(gauge.gear,-1)
  assert.ok(Math.abs(gauge.speed-21.6)<1e-6)
  disposeCar(model)
})

test('Rain, breakage and repair remain reversible during repeated view changes',()=>{
  for(const sample of fleet){
    const c={...sample,rain:.91}
    const {model,d}=near(c)
    poseCar(model,c,1,.9,true)
    const glass=d.glass.geometry
    assert.equal(d.cabin.screen.uniforms.wet.value,.91)
    assert.ok(d.lamps.wipers.value>0)
    const distance=c.transit?6.2:3
    hurtCar(c,c.x+distance*Math.sin(c.yaw),c.z-distance*Math.cos(c.yaw),65,'impact',c.transit?1.66:1.03)
    assert.ok(c.glassOut&16)
    for(let i=0;i<20;i++)poseCar(model,c,1.1+i*.047,.84,i%3!==0)
    assert.ok(d.deformed)
    assert.ok(d.fragments)
    assert.notEqual(d.glass.geometry,glass)
    assert.ok(!d.lamps.wipers.value)
    for(const pitch of [0,.08])assert.equal(obstruction(model,c,0,pitch).length,0)
    model.traverse(o=>{
      if(!o.geometry)return
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite))
      if(o.geometry.index)assert.ok(o.geometry.index.array.every(k=>k<o.geometry.attributes.position.count))
    })
    repairCar(c)
    poseCar(model,c,2.1,1,true)
    poseCar(model,c,2.16,1)
    assert.equal(d.body.geometry,d.detailed)
    assert.equal(d.glass.geometry,glass)
    assert.equal(d.deformed,false)
    assert.ok(!d.fragments)
    disposeCar(model)
  }
})

test('The trolleybus retains its driver, matches door position and restores its exterior',()=>{
  const c={...fleet.at(-1),doorsOpen:true,speed:0}
  const {model,d}=near(c)
  for(let i=0;i<6;i++)poseCar(model,c,i*.08,.31)
  poseCar(model,c,.46,.31,true,792)
  assert.equal(d.driver.visible,true)
  assert.equal(d.doors.mesh.visible,false)
  assert.equal(d.cabin.mirror,null)
  assert.equal(d.cabin.busDoors.value,d.doors.value)
  c.doorsOpen=false
  for(let i=0;i<15;i++)poseCar(model,c,.56+i*.05,.31,true,793)
  assert.ok(!d.doors.value&&!d.cabin.busDoors.value)
  poseCar(model,c,1.6,.31,false,793)
  assert.equal(d.doors.mesh.visible,true)
  disposeCar(model)
})

test('Rear-view rendering is rate-limited and restores the main render target even on an error',()=>{
  const c={...fleet[0]}
  const {model,d}=near(c)
  const scene=new T.Scene()
  scene.add(model)
  scene.fog=new T.FogExp2(0x67788c,.0041)
  poseCar(model,c,1,.25,true,1345)
  const main={},renderer={
    target:main,shadowMap:{autoUpdate:true},getRenderTarget(){return this.target},
    setRenderTarget(q){this.target=q},clear(){},render(scene,camera){
      assert.ok(!this.shadowMap.autoUpdate)
      assert.ok(!model.visible)
      assert.ok(camera.far<=126)
      assert.notEqual(this.target,main)
    },
  }
  assert.equal(cabinMirror(renderer,scene,model,1,1),true)
  assert.equal(cabinMirror(renderer,scene,model,1.04,1),false)
  const nearCar=near({...c,z:c.z+5})
  const farCar=near({...c,z:c.z+66})
  const transparent=new T.Mesh(),trim=new T.Mesh(),hidden=new T.Mesh()
  transparent.material.transparent=true
  hidden.material.transparent=true
  hidden.visible=false
  scene.add(nearCar.model,farCar.model,transparent,trim,hidden)
  const lod=car=>car.d.lod.levels.map(l=>l.object.visible)
  const flags=lod(nearCar)
  let landmark=true
  const city={forMirror(){
    landmark=false
    return ()=>{landmark=true}
  }}
  renderer.render=()=>{
    assert.equal(landmark,false)
    assert.equal(nearCar.d.lod.autoUpdate,false)
    assert.deepEqual(lod(nearCar),[false,true,false])
    assert.deepEqual(lod(farCar),[false,false,true])
    assert.ok(!transparent.visible&&!trim.visible&&!hidden.visible)
    throw Error('interrupted')
  }
  assert.throws(()=>cabinMirror(renderer,scene,model,1.3,1,city,{details:trim.material}),/interrupted/)
  assert.equal(landmark,true)
  assert.ok(transparent.visible&&trim.visible&&!hidden.visible)
  for(const other of [nearCar,farCar]){
    assert.equal(other.d.lod.autoUpdate,true)
    assert.deepEqual(lod(other),flags)
    disposeCar(other.model)
  }
  assert.equal(renderer.target,main)
  assert.equal(scene.background,null)
  assert.equal(scene.fog.density,.0041)
  assert.equal(renderer.shadowMap.autoUpdate,true)
  assert.equal(model.visible,true)
  let disposed=0
  d.cabin.mirror.target.addEventListener('dispose',()=>disposed++)
  disposeCar(model)
  assert.equal(disposed,1)
})

test('Cabin passengers use the boarding variants, remain seated and release their skeletons on exit',async()=>{
  const {cabinOccupants}=await import('../src/vehicles/index.js')
  const c={...fleet[0],passengers:3,waitingPassengers:1}
  const {model,d}=near(c)
  let removed=0
  const created=[]
  const cast={
    create(n){
      created.push(n.variant)
      const g=new T.Group()
      g.userData.rig={castShadow:true}
      return g
    },
    pose(g,n){assert.ok(n.seated>0)},
    dispose(g){g.removeFromParent();removed++},
  }
  poseCar(model,c,1,.25,true,1345)
  cabinOccupants(model,c,cast,1,1/30)
  assert.deepEqual(created,[3,4])
  assert.equal(d.driver.visible,false)
  const camera=new T.PerspectiveCamera(67,16/9,.079,1100)
  cabinEye(c,camera.position)
  const turn=yaw=>{
    camera.lookAt(camera.position.clone().add(new T.Vector3(Math.sin(yaw),-.108,-Math.cos(yaw))))
    camera.updateMatrixWorld()
    cabinOccupants(model,c,cast,1.1,1/30,camera)
    return d.cabin.occupants[0].actor.visible
  }
  assert.equal(turn(c.yaw-1.11),false)
  assert.equal(turn(c.yaw+1.31),true)
  c.waitingPassengers=0
  cabinOccupants(model,c,cast,1.2,1/30)
  assert.deepEqual(created,[3,4,1])
  c.passengers=1
  cabinOccupants(model,c,cast,1.23,1/30)
  assert.equal(removed,2)
  poseCar(model,c,1.3,.25,false)
  assert.equal(removed,3)
  disposeCar(model)
})
