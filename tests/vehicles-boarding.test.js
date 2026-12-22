import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {catalogue} from '../src/garage.js'
import {doorPoint,openDoor} from '../src/life/door-room.js'
import {vehicleWidth} from '../src/life/math.js'
import {Cast} from '../src/render/people.js'
import {boardSeat,seatPose} from '../src/vehicles/passengers.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import library from '../public/actors-v6.json' with {type:'json'}

const cast=new Cast(library)
function cross(entry,key,car,group,entering,reach){
  const data=group.userData.vehicle
  const leaf=data.swing[key]
  const {mesh,portal:p}=leaf
  const seat=[-1,0,2,1][key]
  const driver=key===0
  const ride={car,key,seat,driver,progress:0,entering}
  const n={...doorPoint(car,key,reach??(driver?.72:.83)),ride,yaw:car.yaw,speed:0,
    variant:key%2,appearance:key===1?'Соня':undefined,hp:100,seated:.47,seatLOD:0}
  const actor=cast.create(n), {rig,bones}=actor.userData
  actor.userData.seed=.6
  const q=new T.Vector3(),v=new T.Vector3()
  const toLeaf=new T.Matrix4(),toBody=new T.Matrix4()
  const label=entry.key+' / '+key+' / '+(entering?'on':'off')
  const times=[.35,.42,.49,.53,.58,.626,.708]
  if(!entering)times.reverse()
  for(const time of times){
    ride.progress=time
    cast.pose(actor,n,2,1/30)
    boardSeat(actor,n,group)
    actor.updateMatrixWorld(true)
    rig.skeleton.update()
    toLeaf.copy(mesh.matrixWorld).invert().multiply(rig.matrixWorld)
    toBody.copy(group.matrixWorld).invert().multiply(rig.matrixWorld)
    // Only the lower, solid part of the swinging leaf is planar. The
    // window inclinations are different for each body style.
    let beyond=-Infinity,below=-Infinity
    for(let i=0;i<rig.geometry.attributes.position.count;i++){
      rig.getVertexPosition(i,q)
      v.copy(q).applyMatrix4(toBody)
      q.applyMatrix4(toLeaf)
      if(q.z>0&&q.z<p.w&&q.y>p.low&&q.y<p.h)
        beyond=Math.max(beyond,q.x*p.side)
      if(Math.abs(v.x*p.side-p.edge)<.06&&v.z>p.hinge&&v.z<p.end)
        below=Math.max(below,p.low-v.y)
    }
    assert.ok(beyond<.015,label+' leaf at '+time+' by '+beyond)
    assert.ok(below<.025,label+' sill at '+time+' by '+below)
    // During the weight transfer one foot is still planted.
    if(time===.42&&driver&&entry.key==='liftback'&&!reach){
      const heels=['L','R'].map(name=>bones['foot'+name].getWorldPosition(new T.Vector3()).y)
      assert.ok(Math.min(...heels)<.16&&Math.max(...heels)>.24)
    }
  }
  ride.progress=1
  cast.pose(actor,n,3,1/30)
  boardSeat(actor,n,group)
  const hip=group.worldToLocal(bones.torso.getWorldPosition(new T.Vector3()))
  const pose=seatPose(data,car,seat+1)
  assert.ok(Math.abs(hip.x-pose.x)<.001&&Math.abs(hip.z-pose.z)<.001,label+' seat')
  cast.dispose(actor)
}

test('Moving doors clear the skinned driver and arriving fares as both feet cross the sill',()=>{
  let doors=0
  for(const entry of catalogue){
    const car={...entry.shape,x:1034.55,z:-1102.22,yaw:1.894,parked:true,hp:100,speed:0,
      pickupDoors:[1,1,1,1]}
    const group=makeCar(car)
    for(let i=0;i<=16;i++)poseCar(group,car,i/30)
    group.updateMatrixWorld(true)
    const leaves=group.userData.vehicle.swing
    assert.ok(leaves[0]&&leaves[1])
    for(const [key,leaf] of leaves.entries()){
      if(!leaf)continue
      doors++
      cross(entry,key,car,group,true)
      if(entry.key==='liftback'||entry.key==='cab'||entry.key==='tipper')
        cross(entry,key,car,group,false)
    }
    disposeCar(group)
  }
  assert.ok(doors>=74)
})

test('A parallel parked neighbour limits only the near leaves, including a long saloon and a truck',()=>{
  const q=new T.Vector3(),gap=.812
  const life={world:{blocked:()=>false},hooks:{}}
  for(const entry of catalogue){
    const c={...entry.shape,x:3.37,z:-7.325,yaw:1.817,parked:true,hp:100,speed:0}
    const d=vehicleWidth(c)+gap
    const second={...c,x:c.x-d*Math.cos(c.yaw),z:c.z-d*Math.sin(c.yaw)}
    life.cars=[c,second]
    for(let i=0;i<4;i++)openDoor(life,c,i)
    const group=makeCar(c)
    for(let i=0;i<=16;i++)poseCar(group,c,i/30)
    group.updateMatrixWorld(true)
    const leaves=group.userData.vehicle.swing
    assert.ok(Math.abs(c.doorMargins[0]-gap)<.001,entry.key)
    assert.equal(leaves[1].angle,1.064)
    for(const k of [0,2]){
      const leaf=leaves[k]
      if(!leaf)continue
      const {mesh}=leaf
      let reach=0
      for(const part of mesh.children){
        const arr=part.geometry.attributes.position
        for(let i=0;i<arr.count;i++){
          q.fromBufferAttribute(arr,i).applyMatrix4(mesh.matrix)
          reach=Math.max(reach,-q.x-vehicleWidth(c)*.5)
        }
      }
      assert.ok(reach<gap,entry.key+' / '+k+' sweep '+reach)
      if(k===0)cross(entry,k,c,group,true,.474)
    }
    life.cars.pop()
    c.pickupDoors[0]=0
    openDoor(life,c,0)
    poseCar(group,c,1)
    assert.equal(leaves[0].angle,1.064)
    disposeCar(group)
  }
})

test('Final palm contact follows the steering rim after entering from either side on a deflated tyre',()=>{
  for(const entry of catalogue){
    const c={...entry.shape,x:971.3,z:-1142.6,yaw:-2.376,driven:true,hp:53,speed:0,punctures:1,
      wheelAngle:.381,pickupDoors:[1,1,0,0],heroAtDoor:true}
    const group=makeCar(c)
    const data=group.userData.vehicle
    for(let i=0;i<=16;i++)poseCar(group,c,i/30)
    group.updateMatrixWorld(true)
    for(const key of [0,1]){
      const pose={...doorPoint(c,key,.474),yaw:c.yaw,role:'Даня',hp:100,seated:.47,
        speed:0,seatLOD:0,motorist:true}
      const n={appearance:'Даня',x:c.x,z:c.z,ride:{hero:true,driver:true,key,car:c,
        entering:true,progress:1,pose}}
      const actor=cast.create(n), {bones}=actor.userData
      cast.pose(actor,pose,1,1/30)
      boardSeat(actor,n,group)
      actor.updateMatrixWorld(true)
      const [x,y,z,r,tilt,turn]=seatPose(data,c,0).wheel
      for(const side of [-1,1]){
        const wrist=bones[side<0?'handL':'handR']
        const a=(side===1?.286:Math.PI-.286)+turn
        const contact=data.body.worldToLocal(wrist.localToWorld(new T.Vector3(0,-.071,-.011)))
        const target=new T.Vector3(x+r*Math.cos(a),y+Math.cos(tilt)*r*Math.sin(a),z+Math.sin(tilt)*r*Math.sin(a))
        const dist=target.distanceTo(contact)
        assert.ok(dist<.004,entry.key+' / '+key+' / '+side+' grip error '+dist)
      }
      // An interruption or a second tap can return the same actor
      // directly to the pavement, at a new heading.
      cast.pose(actor,{...pose,seated:0,motorist:false,yaw:1.877},2,1/30)
      const facing=new T.Vector3(0,0,-1).applyQuaternion(actor.quaternion)
      assert.ok(Math.abs(facing.x-Math.sin(1.877))<.001&&Math.abs(facing.z+Math.cos(1.877))<.001)
      cast.dispose(actor)
    }
    disposeCar(group)
  }
})

test('A blocked passenger is fully seated with finite bones even before a leaf has ever opened',()=>{
  const car={x:848,z:-1174,yaw:2.774,hp:6,fire:true,speed:0,parked:true,cab:true,variant:0}
  const group=makeCar(car)
  poseCar(group,car,1)
  group.updateMatrixWorld(true)
  const data=group.userData.vehicle
  assert.equal(data.swing,undefined)
  const n={x:car.x,z:car.z,yaw:car.yaw,speed:0,appearance:'Соня',hp:100,seated:.47,
    ride:{car,key:1,trapped:true,seat:0,progress:1,entering:false}}
  const person=cast.create(n)
  cast.pose(person,n,1,1/30)
  boardSeat(person,n,group)
  person.updateMatrixWorld(true)
  const {bones}=person.userData
  for(const bone of Object.values(bones))assert.ok(bone.matrixWorld.elements.every(Number.isFinite),bone.name)
  const hip=data.body.worldToLocal(bones.torso.getWorldPosition(new T.Vector3()))
  const seat=seatPose(data,car,1)
  assert.ok(Math.abs(hip.x-seat.x)<.001&&Math.abs(hip.z-seat.z)<.001)
  cast.dispose(person)
  disposeCar(group)
})
