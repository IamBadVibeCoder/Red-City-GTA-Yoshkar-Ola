import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {patrolTransfer,streetOccupants,boardSeat,seatPose} from '../src/vehicles/passengers.js'
import {patrolDoor,dismount,exiting,returnOfficer} from '../src/life/patrol-doors.js'
import {Cast} from '../src/render/people.js'
import library from '../public/actors-v6.json' with {type:'json'}
const cast=new Cast(library)

function scenario(unit){
  const c={variant:unit==='dps'?3:2,model:unit==='patrol'?'patrolVan':undefined,
    x:4.7,z:-3.2,yaw:.77,hp:100,speed:0,parked:false,police:true,unit,pair:true}
  const group=makeCar(c)
  const camera=new T.PerspectiveCamera(88,2,.04,26)
  camera.position.set(c.x+1,1.44,c.z-5)
  camera.lookAt(c.x,1.15,c.z)
  camera.updateMatrixWorld()
  const life={hooks:{},world:{blocked:()=>false},people:[],cars:[c],time:1,wanted:5}
  const data=group.userData.vehicle
  const draw=()=>{
    poseCar(group,c,life.time)
    streetOccupants(group,c,cast,life.time,1/30,camera,1,{})
    group.updateMatrixWorld(true)
  }
  draw()
  return {c,group,life,data,draw}
}

test('Both uniforms leave through the matching doors, rejoin their car and vacate a stolen cruiser',()=>{
  for(const unit of ['dps','patrol','special']){
    const {c,group,life,data,draw}=scenario(unit)
    assert.equal(data.crew.length,2)
    assert.ok(data.crew.every(s=>s.person.police&&s.person.unit===unit))
    const bodies=[]
    for(const sign of [-1,1]){
      const n={...patrolDoor(c,sign),patrol:c,police:true,unit,hp:100,yaw:c.yaw-Math.PI*.5*sign,speed:0}
      life.people.push(n)
      dismount(life,n,n.key)
      const actor=cast.create(n)
      actor.userData.seed=.821
      bodies.push(actor)
    }
    const position=(n,actor,entering)=>{
      const r=patrolTransfer(n,life.time)
      assert.ok(r)
      assert.equal(r.entering,entering)
      assert.equal(r.driver,!n.key)
      cast.pose(actor,r.pose,life.time,1/30)
      boardSeat(actor,n,group,r)
      const hip=group.worldToLocal(actor.userData.bones.torso.getWorldPosition(new T.Vector3()))
      const side=n.key===0?-1:1
      assert.ok(hip.x*side>.25,unit+' officer crossed the wrong side')
      if(r.progress===1){
        const seat=seatPose(data,c,n.key)
        assert.ok(Math.hypot(hip.x-seat.x,hip.z-seat.z)<.003,unit+' hip on seat')
      }
      return hip
    }
    c.parked=c.uncrewed=true
    for(let i=0;i<16;i++){
      draw()
      assert.equal(data.driver.visible,false)
      assert.ok(!data.crew)
      for(const [j,n] of life.people.entries()){
        assert.ok(exiting(life,n))
        position(n,bodies[j],false)
      }
      life.time+=1/30
    }
    for(const n of life.people){
      assert.ok(!exiting(life,n))
      assert.equal(patrolTransfer(n,life.time),null)
    }
    for(let i=0;i<20;i++){
      draw()
      for(const [j,n] of life.people.entries()){
        if(n.boarded||j===1&&i<4)continue
        returnOfficer(life,n,{x:22,z:7},1/30)
        if(!n.boarded)position(n,bodies[j],true)
      }
      life.time+=1/30
    }
    assert.ok(life.people.every(n=>n.boarded))
    draw()
    assert.equal(data.crew.length,2)
    c.driven=c.borrowed=true
    draw()
    assert.equal(data.crew.length,1)
    assert.ok(!data.crew[0].person.police)
    disposeCar(group)
    for(const actor of bodies)cast.dispose(actor)
  }
})

test('The partner stays seated during a one-off check and keeps that seat when the inspector returns',()=>{
  for(const key of [0,1]){
    const {c,group,life,data,draw}=scenario('dps')
    const n={...patrolDoor(c,key?1:-1),patrol:c,police:true,unit:'dps',hp:100,yaw:c.yaw,speed:0}
    const waiting=data.crew[1-key].actor
    life.people.push(n)
    dismount(life,n,key)
    c.parked=c.uncrewed=true
    life.time+=.67
    assert.ok(!exiting(life,n))
    draw()
    assert.equal(data.crew[1-key].actor,waiting)
    assert.equal(waiting.visible,true)
    assert.ok(!data.crew[key]?.actor.visible)
    const wrong=patrolDoor(c,key?-1:1)
    Object.assign(n,{x:wrong.x,z:wrong.z})
    returnOfficer(life,n,{x:82,z:77},1/30)
    assert.equal(n.key,key)
    assert.ok(!n.enterAt)
    Object.assign(n,patrolDoor(c,key?1:-1))
    for(let i=0;i<20&&!n.boarded;i++){
      life.time+=1/30
      returnOfficer(life,n,{x:82,z:77},1/30)
    }
    assert.ok(n.boarded&&!c.uncrewed)
    draw()
    assert.equal(data.crew[1-key].actor,waiting)
    assert.equal(data.crew.length,2)
    disposeCar(group)
  }
})
