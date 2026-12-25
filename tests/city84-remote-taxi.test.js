import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {OnlineVisuals} from '../src/net/visuals.js'
import {Cast} from '../src/render/people.js'
import {driverVariant} from '../src/life/fleet.js'
import library from '../public/actors-v6.json' with {type:'json'}

function scene(t,mobile=false){
  const camera=new T.PerspectiveCamera(88,2,.04,300)
  const view={camera,cast:new Cast(library),scene:new T.Scene(),sky:{night:0,lamps:0},
    q:mobile?0:2,mobile,box:new T.Frustum(),shadow(){}}
  // Only the name atlas needs a canvas. Use the actual car geometry, seat
  // animation, character rigs, world matrices and label projection.
  const previous=globalThis.document
  let online
  try{
    globalThis.document={createElement:()=>({getContext(){
      return {canvas:this,fillText(){},fillRect(){},clearRect(){},measureText(){return {width:90}}}
    }})}
    online=new OnlineVisuals(view)
  }finally{
    if(previous===undefined)delete globalThis.document
    else globalThis.document=previous
  }
  t.after(()=>online.dispose())
  const peer={id:1,name:'Гость',team:'s',x:0,z:0,y:0,yaw:0,speed:5,hp:100,
    car:'taxi',ridingCab:true,paint:0xffbb29}
  const game={player:{},net:{team:'r',peers:[peer],cops:[]}}
  function draw(distance=4){
    camera.position.set(0,1.3,-distance)
    camera.lookAt(0,1.3,0)
    camera.updateMatrixWorld()
    view.box.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    online.draw(game,1/30)
    return online.slots.get(peer.id)
  }
  return {draw,online,game,peer}
}

for(const mobile of [false,true])test('Hired cab shows an NPC driving and the named peer in the passenger seat, mobile='+mobile,t=>{
  const {draw,online,game,peer}=scene(t,mobile)
  const slot=draw(),data=slot.model.userData.vehicle
  assert.ok(slot.car.cab&&slot.car.hired)
  assert.equal(slot.car.color,0xffbb29)
  assert.equal(data.crew.length,2)
  const [driver,passenger]=data.crew
  assert.ok(driver.actor.visible&&passenger.actor.visible)
  assert.ok(driver.person.motorist&&!passenger.person.motorist)
  assert.equal(driver.person.variant,driverVariant({variant:0,color:0xffbb29}))
  assert.equal(passenger.person.variant,slot.actor.variant)
  assert.ok(driver.actor.position.x<0&&passenger.actor.position.x>0)
  assert.equal(passenger.actor.position.z,driver.actor.position.z)
  assert.equal(data.driver.visible,false)
  const label=online.plates.slots.get(peer.id)
  assert.equal(label.name,peer.name)
  assert.equal(label.nick,'#ff716b')
  assert.ok(online.plates.mesh.visible)
  assert.ok(online.plates.mesh.geometry.attributes.position.getY(0)>1.8)
  game.net.team=peer.team
  assert.equal(draw(),slot)
  assert.equal(data.crew[1],passenger)
  assert.equal(label.nick,'#6aff9a')
  // At medium range both people survive in the cheaper single mesh.
  draw(24)
  assert.equal(data.crew,null)
  assert.ok(data.driver.visible)
  assert.equal(data.riders,1)
  draw()
  assert.equal(data.crew[1].person.variant,slot.actor.variant)
})

test('Changing seat role replaces the cab even with unchanged paint, leaving unrelated cars unaffected',t=>{
  const {draw,peer}=scene(t)
  const hired=draw(),oldData=hired.model.userData.vehicle
  delete peer.ridingCab
  const driven=draw()
  assert.equal(hired.model.parent,null)
  assert.equal(oldData.crew,null)
  assert.ok(driven.car.cab&&!driven.car.hired)
  assert.equal(driven.car.color,0x72232c)
  assert.equal(driven.model.userData.vehicle.crew.length,1)
  assert.equal(driven.model.userData.vehicle.crew[0].person.variant,driven.actor.variant)
  peer.ridingCab=true
  assert.equal(draw().model.userData.vehicle.crew.length,2)
  peer.car='0'
  const sedan=draw()
  assert.ok(!sedan.car.cab&&!sedan.car.hired)
  assert.equal(sedan.model.userData.vehicle.crew.length,1)
})
