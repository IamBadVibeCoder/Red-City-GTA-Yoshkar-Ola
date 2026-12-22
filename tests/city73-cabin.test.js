import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {busLayout,busPeople} from '../src/vehicles/bus-people.js'
import {seatPose,streetOccupants,cabinOccupants} from '../src/vehicles/passengers.js'
import library from '../public/actors-v6.json' with {type:'json'}

const vans=[
  {key:'patrol',shape:{variant:3}},{key:'patrolVan',shape:{variant:2,model:'patrolVan'}}
]
const routes=[
  ['trolley','7',false],['nefaz','24-П',false],['vega','24-П',true],['vector','3-П',true],
  ['midCab','22К',false],['stepCab','22К',true],['lineCab','17К',true]
].map(([key,routeNumber,shortBus])=>({key,shape:{variant:4,transit:true,bus:key!=='trolley',
  routeNumber,shortBus,line:{length:710},at:0,next:{at:340,name:'Центр'},riders:[]}}))
const cast=new Cast(library)
const player={role:'Даня',x:0,z:0,hp:100,yaw:0}
cast.player=player
const camera=new T.PerspectiveCamera(88,2,.04,80)
const down=new T.Vector3(0,-1,0)
const vehicle=shape=>({x:0,z:0,yaw:0,speed:0,hp:100,passengers:3,fares:['Соня',4,3],...shape})
const roads=[...catalogue.filter(c=>!c.shape.scooter),...vans]

// Only test the visible solid shell. Intersecting actor meshes or
// relying on the feet's target height would hide the original defect.
function surface(body,parts,p){
  const origin=body.localToWorld(p.clone())
  const ray=new T.Raycaster(origin,down.clone().transformDirection(body.matrixWorld),0,1.55)
  const hit=ray.intersectObjects(parts,false)[0]
  assert.ok(hit,'Missing floor below '+p.toArray())
  return body.worldToLocal(hit.point.clone()).y
}

test('Both rows have open space from chest to cushion through the external body and trim',()=>{
  for(const {key,shape} of roads){
    const c=vehicle(shape),group=makeCar(c)
    const d=group.userData.vehicle,body=d.body
    poseCar(group,c,3,.033,false,800)
    group.updateMatrixWorld(true)
    const parts=[body,...d.trim?.visible?[d.trim]:[]]
    for(const i of d.heavy?[1]:[1,2,3]){
      const {x,y,z}=seatPose(d,c,i)
      for(const side of [-.096,.096]){
        const seat=surface(body,parts,new T.Vector3(x+side,y+.53,z-.138))
        assert.ok(Math.abs(seat-y)<.018,key+' seat '+i+' hip '+y+' intercepted at '+seat)
      }
    }
    disposeCar(group)
  }
})

function checkRider(name,record,seat,d,parts,pilot=false){
  const {body}=d
  const {actor}=record
  const {bones}=actor.userData
  assert.ok(actor.visible&&bones,name)
  const local=b=>body.worldToLocal(b.getWorldPosition(new T.Vector3()))
  for(const s of ['L','R']){
    const foot=local(bones['foot'+s]),knee=local(bones['shin'+s]),wrist=local(bones['hand'+s])
    // Use the animated boots, including aisle-facing passengers and the
    // offset pedals on the bonneted truck. Never assume a fixed seat x.
    const above=foot.clone()
    above.y=seat.y-.009
    const floor=surface(body,parts,above)
    const gap=seat.floor-floor
    assert.ok(Math.abs(gap)<.026,name+' arch or missing floor at '+s+' '+gap)
    assert.ok(foot.y>floor&&foot.y-floor<.19,name+' ankle '+s)
    if(!pilot)assert.ok(wrist.y>knee.y+.035&&wrist.y<knee.y+.205,name+' lap '+s+' '+(wrist.y-knee.y))
  }
}

test('Street and driver cameras agree on passengers, shoe supports and resting hands',()=>{
  for(const {key,shape} of roads){
    const c=vehicle(shape)
    if(key==='city')c.fares[0]=11
    const group=makeCar(c),d=group.userData.vehicle
    camera.position.set(0,1.65,-3.3)
    camera.lookAt(0,1,0)
    camera.updateMatrixWorld()
    const shell=d.body.geometry
    for(const inside of [false,true,false]){
      poseCar(group,c,3,.033,inside,800)
      streetOccupants(group,c,cast,3,.033,camera,2,player)
      if(inside)cabinOccupants(group,c,cast,3,.033,null)
      group.updateMatrixWorld(true)
      assert.equal(d.wheels.visible,!inside,key)
      if(!inside)assert.ok(d.body.geometry===shell&&d.body.visible,key+' shell')
      const list=inside?d.cabin.occupants:d.crew.slice(1)
      assert.equal(list.length,d.heavy?1:3,key)
      const parts=[d.body,...d.trim?.visible?[d.trim]:[]]
      if(inside)d.cabin.root.traverse(q=>{if(q.isMesh&&q.visible)parts.push(q)})
      if(!inside)checkRider(key+' driver',d.crew[0],seatPose(d,c,0),d,parts,true)
      for(const [i,record] of list.entries()){
        checkRider(key+' '+(i+1)+(inside?' cab':' street'),record,seatPose(d,c,i+1),d,parts)
      }
    }
    camera.position.set(2,1.5,35)
    camera.updateMatrixWorld()
    streetOccupants(group,c,cast,3,.033,camera,2,player)
    assert.ok(!d.crew?.length,key+' distant skeletons')
    disposeCar(group)
  }
})

test('All seats in seven transit models clear the wheel housings in both camera modes',()=>{
  for(const {key,shape} of routes){
    const c=vehicle(shape),plan=busLayout(c)
    assert.equal(plan.key,key)
    c.riders=plan.seats.map((_,j)=>({variant:[5,9,13,16,19,21][j%6],hp:100,stops:j+1}))
    const group=makeCar(c),d=group.userData.vehicle
    for(const inside of [false,true]){
      poseCar(group,c,3,.033,inside,800)
      const state=busPeople(group,c,cast,3,.033,null,2,player)
      group.updateMatrixWorld(true)
      assert.equal(state.places.size,plan.seats.length)
      assert.equal(d.wheels.visible,!inside,key)
      const parts=[d.body,state.frame]
      // The trolley and shuttle add axle covers only in the cabin view.
      if(inside)d.cabin.root.traverse(q=>{if(q.isMesh&&q.visible)parts.push(q)})
      for(const [rider,pose]of state.places){
        checkRider(key+' row '+pose.order,state.crew.get(rider),pose,d,parts)
      }
    }
    disposeCar(group)
  }
})
