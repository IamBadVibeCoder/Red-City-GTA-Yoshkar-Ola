import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {imports,commuters} from '../src/vehicles/chassis.js'
import {specFor,styleOf} from '../src/vehicles/handling.js'
import {bodyGeometry} from '../src/vehicles/body.js'
import {distant} from '../src/vehicles/fleet.js'
import {makeCar,poseCar,disposeCar,cabinEye,hurtCar,repairCar} from '../src/vehicles/index.js'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'

const samples=Object.entries({...imports,...commuters}).map(([model,s])=>({
  model,variant:s.variant,color:s.colors[1],x:0,z:0,yaw:0,speed:14,driven:true,hp:100,
}))
test('All ten Blender silhouettes follow chassis, tyre and glass dimensions at all three LODs',()=>{
  const sizes=new Set(),domestic=new Set()
  for(const sample of samples){
    const c={...sample},s=imports[c.model]||commuters[c.model]
    assert.equal(styleOf(c),c.model)
    assert.equal(specFor(c).span,s.span)
    assert.equal(vehicleLength(c),s.length)
    assert.equal(vehicleWidth(c),s.width)
    assert.notEqual(styleOf({...c,cab:true}),c.model)
    const car=makeCar(c),d=car.userData.vehicle
    const geos=[d.detailed,d.roadside.geometry,d.far.geometry]
    for(const [i,g] of geos.entries()){
      assert.ok(g.index.count/3<=(imports[c.model]?[5100,1700,375]:[5600,2000,200])[i],c.model+' LOD '+i)
      for(const value of g.attributes.position.array)assert.ok(Number.isFinite(value))
      assert.ok(g.index.array.every(k=>k>=0&&k<g.attributes.position.count))
      g.computeBoundingBox()
      const box=g.boundingBox
      assert.ok(Math.abs(box.max.z-s.length/2)<.09)
      assert.ok(Math.abs(box.min.z+s.length/2)<.09)
      assert.ok(Math.abs(box.max.y-s.height)<.115)
      assert.ok(box.max.x>=s.width/2-.078&&box.max.x<s.width/2+.24)
    }
    if(imports[c.model])sizes.add(geos[0].index.count)
    else domestic.add(geos[0].index.count)
    const {windows}=geos[0].userData
    assert.deepEqual(new Set(windows.map(p=>p.bit)),new Set([0,1,2,3,4,5]))
    const front=windows.find(p=>p.bit===4),rear=windows.find(p=>p.bit===5)
    assert.ok(Math.abs(front.corners[0][1]-s.sill-(commuters[c.model]?.024:0))<.013)
    assert.ok(Math.abs(front.corners[0][2]-s.z0)<.021)
    assert.ok(Math.abs(rear.corners[0][2]-s.z1)<.021)
    const axle=new T.Matrix4()
    for(let i=0;i<4;i++){
      d.wheels.getMatrixAt(i,axle)
      assert.ok(Math.abs(axle.elements[14]-(i<2?-1:1)*s.span/2)<.0001)
      assert.ok(Math.abs(axle.elements[13]-s.wheel)<.01)
    }
    disposeCar(car)
  }
  assert.equal(sizes.size,4)
  assert.equal(domestic.size,6)
})

test('Stationary batches recover custom paint without tinting wheels, lights or glazing',()=>{
  for(const c of samples)for(const mid of [true,false]){
    const get=rgb=>mid?bodyGeometry(c.variant,rgb,true,false,false,c.model):distant(c.variant,rgb,false,c.model)
    const a=get(0),b=get(0xc8c8c8),d=get(0x81201c)
    const black=a.attributes.color.array,grey=b.attributes.color.array,red=d.attributes.color.array
    const color=new T.Color(0x81201c).toArray(),testGrey=new T.Color(0xc8c8c8).r
    let changed=0,constant=0
    assert.ok(a.attributes.position.array===b.attributes.position.array)
    assert.equal(a.index.count,b.index.count)
    for(let i=0;i<grey.length;i++){
      const mask=(grey[i]-black[i])/testGrey
      if(mask>.28)changed++
      if(mask===0)constant++
      assert.ok(Math.abs(black[i]+mask*color[i%3]-red[i])<.00001)
    }
    assert.ok(changed>150)
    assert.ok(constant>150)
    a.dispose();b.dispose();d.dispose()
  }
})

test('Domestic and imported cabins have nine clear sightlines, active instruments and removable trim',()=>{
  for(const sample of samples){
    const c={...sample,rain:.91,wheelAngle:.37,yaw:1.034}
    const car=makeCar(c),d=car.userData.vehicle
    poseCar(car,c,.3,.67,true,998)
    const eye=cabinEye(c)
    const camera=new T.PerspectiveCamera()
    camera.position.copy(eye)
    camera.updateMatrixWorld()
    car.updateMatrixWorld(true)
    d.lod.update(camera)
    assert.equal(d.driver.visible,false)
    assert.ok(d.cabin.wheel.rotation.z<-1.2)
    assert.ok(Math.abs(d.cabin.gauge.speed-50.4)<.01)
    assert.equal(d.cabin.screen.uniforms.wet.value,.91)
    assert.ok(d.body.geometry.index.count<d.detailed.index.count)
    for(const pitch of [0,.063,.118])for(const offset of [0,-.077,.077]){
      const angle=c.yaw+offset
      const ray=new T.Raycaster(eye,new T.Vector3(Math.sin(angle),-Math.tan(pitch),-Math.cos(angle)).normalize(),.079,6.38)
      const hits=[]
      car.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)ray.intersectObject(o,false,hits)})
      assert.equal(hits.length,0,c.model+' '+pitch+' '+offset)
    }
    poseCar(car,c,1,.6)
    assert.equal(d.body.geometry,d.detailed)
    assert.equal(d.driver.visible,true)
    disposeCar(car)
  }
})

test('Headlamps, indicators, side glass, tyres and deformed panels remain local to the hit car',()=>{
  for(const sample of samples){
    const c={...sample},s=imports[c.model]||commuters[c.model]
    const car=makeCar(c),other=makeCar({...c})
    const d=car.userData.vehicle,clean=other.userData.vehicle
    const pristine=d.body.geometry.attributes.position.array.slice()
    assert.equal(d.body.geometry,clean.body.geometry)
    assert.deepEqual(new Set(d.lamps.groups.map(g=>g.key)),new Set(['head','tail','left','right','stop','reverse']))
    hurtCar(c,s.width/2,-s.span/2,11,'shot',s.wheel)
    hurtCar(c,-.641,-s.length/2,32,'impact')
    hurtCar(c,s.width/2,.654,9,'shot',s.sill+.131)
    poseCar(car,c,.34,.7)
    assert.equal(c.punctures,2)
    assert.ok(c.glassOut&16)
    assert.ok(c.glassOut&8)
    assert.ok(d.fragments)
    assert.ok(d.lamps.groups.filter(g=>g.key==='head'&&!g.index).every(g=>g.on===0x17181a))
    assert.ok(d.lamps.groups.filter(g=>g.key==='head'&&g.index===1).every(g=>g.on===0xfff6d5))
    assert.ok(d.lamps.groups.some(g=>g.key==='head'&&g.index===1))
    assert.ok(d.lamps.groups.some(g=>g.key==='head'&&g.index===0))
    assert.notEqual(d.glass.geometry,clean.glass.geometry)
    assert.notDeepEqual(d.body.geometry.attributes.position.array,pristine)
    assert.deepEqual(clean.body.geometry.attributes.position.array,pristine)
    repairCar(c)
    poseCar(car,c,.7,.7)
    assert.equal(d.glass.geometry,clean.glass.geometry)
    assert.equal(d.body.geometry,clean.body.geometry)
    assert.equal(d.fragments,null)
    disposeCar(car);disposeCar(other)
  }
})
