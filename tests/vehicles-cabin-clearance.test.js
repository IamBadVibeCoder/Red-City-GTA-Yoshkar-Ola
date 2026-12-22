import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {catalogue} from '../src/garage.js'
import {busModel} from '../src/life/transit-doors.js'
import {makeCar,poseCar,disposeCar,cabinEye} from '../src/vehicles/index.js'
import {cabinOccupants,streetOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}

const transit=[
  ['trolley','7',false],['nefaz','24-П',false],['vega','24-П',true],['vector','3-П',true],
  ['midCab','22К',false],['stepCab','22К',true],['lineCab','17К',true]
].map(([key,routeNumber,shortBus])=>({key,shape:{variant:4,transit:true,bus:key!=='trolley',routeNumber,shortBus,riders:[]}}))
const patrol=[
  {key:'patrol',shape:{variant:3,police:true}},
  {key:'patrolVan',shape:{variant:2,police:true,model:'patrolVan'}}
]
const car=(shape)=>({x:0,z:0,yaw:0,speed:9,hp:100,driven:true,...shape})

test('All road cabins exclude the player vehicle tyres only, even when pitching, steering or changing view',()=>{
  const pilots=transit.map(({key,shape})=>({key:key+' driver',shape:{...shape,seized:true}}))
  for(const {key,shape} of [...catalogue,...patrol,...transit,...pilots]){
    const c=car(shape),model=makeCar(c),peer=makeCar({...c})
    const d=model.userData.vehicle,other=peer.userData.vehicle
    const wheels=d.wheels
    assert.ok(wheels.visible,key)
    assert.equal(wheels.geometry,other.wheels.geometry,key)
    for(const mode of [true,true,false,true,false]){
      const spin=d.spin
      c.yaw+=.15;c.wheelAngle=.47
      c.speed=c.speed===9?13:9
      c.punctures=mode?5:0
      poseCar(model,c,d.time+.071,.1,mode,976)
      assert.equal(!!d.cabin,mode,key)
      assert.equal(wheels.visible,!mode,key)
      assert.equal(other.wheels.visible,true,key)
      assert.notEqual(d.spin,spin,key)
      assert.ok(wheels.instanceMatrix.array.every(Number.isFinite),key)
    }
    disposeCar(peer)
    disposeCar(model)
  }
})

test('The cabin lining seals the view through front and rear wheel openings on both sides of all seven bodies',()=>{
  for(const {key,shape} of transit){
    const c=car(shape)
    assert.equal(busModel(c)||'trolley',key)
    const group=makeCar(c),d=group.userData.vehicle
    poseCar(group,c,.016,0,true)
    group.updateMatrixWorld(true)
    const {span,wheel}=d.spec
    const ray=new T.Raycaster()
    for(const side of [-1,1])for(const axis of [-1,1])for(const offset of [-.8,0,.8]){
      const z=axis*.5*span+offset*wheel
      // Look outwards from just behind the seat at the old daylight gap.
      ray.set(new T.Vector3(side*(d.width-.22),1.065,z),new T.Vector3(side,0,0))
      ray.far=.22
      assert.ok(ray.intersectObject(d.cabin.root,true).length,key+' side '+side+' z '+z)
      if(key!=='trolley')continue
      ray.set(new T.Vector3(side*(d.width-.32),1.448,z),new T.Vector3(0,-1,0))
      ray.far=.448
      assert.ok(ray.intersectObject(d.cabin.root,true).length,'missing cover at '+z)
    }
    disposeCar(group)
  }
})

test('Hired cab puts the hero in the right seat and the real driver at the turning wheel, then restores normal controls',()=>{
  const c=car({variant:0,cab:true,color:0xffbb29,passengers:1,fares:[0],hired:true,driven:false})
  const player={passenger:c},group=makeCar(c),d=group.userData.vehicle
  const camera=new T.PerspectiveCamera(82,2,.05,30)
  const cast=new Cast(library)
  camera.position.set(0,1.3,-4)
  camera.lookAt(0,1,0)
  camera.updateMatrixWorld()
  streetOccupants(group,c,cast,0,.025,camera,2,player)
  assert.equal(d.crew[1].person.appearance,'Даня')
  assert.ok(d.crew[1].actor.position.x>0)
  assert.ok(d.crew[0].actor.position.x<0)
  const driver=d.crew[0].person.variant
  for(const a of [0,.16,.28,.14,0,-.17]){
    c.yaw=a
    const t=d.time+.119
    poseCar(group,c,t,.3,true,912)
    streetOccupants(group,c,cast,t,.119,camera,2,player)
    cabinOccupants(group,c,cast,t,.119)
    group.updateMatrixWorld(true)
    assert.equal(d.crew,null)
    assert.ok(group.worldToLocal(cabinEye(c)).x>.32)
    assert.equal(d.cabin.hands,null)
    const {wheel,occupants}=d.cabin
    assert.equal(occupants.length,1)
    assert.ok(occupants[0].person.motorist)
    assert.equal(occupants[0].person.variant,driver)
    assert.ok(occupants[0].actor.position.x<0)
    for(const side of [-1,1]){
      const wrist=occupants[0].actor.userData.bones[side<0?'handL':'handR']
      const angle=side===1?.286:Math.PI-.286
      const contact=wrist.localToWorld(new T.Vector3(0,-.071,-.011))
      const target=wheel.localToWorld(new T.Vector3(.181*Math.cos(angle),.181*Math.sin(angle),0))
      assert.ok(contact.distanceTo(target)<.014)
    }
  }
  Object.assign(c,{hired:false,passengers:0,driven:true,fares:[]})
  poseCar(group,c,1,.2,true)
  group.updateMatrixWorld(true)
  assert.ok(group.worldToLocal(cabinEye(c)).x<-.32)
  assert.equal(typeof d.cabin.hands,'function')
  assert.ok(!d.cabin.occupants)
  disposeCar(group)
})
