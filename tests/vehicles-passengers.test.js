import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {inspect,selection} from '../tools/seat-fit.mjs'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {streetOccupants,cabinOccupants} from '../src/vehicles/passengers.js'
import {cabinEye} from '../src/vehicles/cabin.js'

test('Hands meet the rim through turns, shoes stay at the floor and hair stays below roof height',()=>{
  for(const entry of selection){
    const [key,clearance,eye,palm,boot]=inspect(entry)
    assert.ok(clearance>.051,key+' roof '+clearance)
    assert.ok(Math.abs(cabinEye({...entry.shape,x:0,z:0}).y-.015-eye)<.05,key+' eye '+eye)
    assert.ok(palm<.014,key+' palm '+palm)
    assert.ok(boot<.008,key+' boot '+boot)
  }
})

test('Independent seat arrivals match identity, switches between cabin and street release all skeletons',()=>{
  const c={...selection[0].shape,x:0,z:0,yaw:0,parked:false,driven:true,hp:100,speed:0,
    passengers:3,pendingSeats:1,waitingPassengers:1,pickupDoors:[0,1,1,0]}
  const player={car:c},group=makeCar(c)
  const data=group.userData.vehicle,body=data.body.geometry,mat=data.body.material
  const camera=new T.PerspectiveCamera(88,2,.04,26)
  camera.position.set(0,.94,-3)
  camera.lookAt(0,.94,0)
  camera.updateMatrixWorld()
  const items=new Set()
  const cast={
    create(){
      const g=new T.Group()
      g.userData.rig={castShadow:true}
      items.add(g)
      return g
    },
    pose(){},
    dispose(g){assert.ok(items.delete(g));g.removeFromParent()},
  }
  const draw=(t,inside)=>{
    poseCar(group,c,t,.25,inside)
    streetOccupants(group,c,cast,t,.05,camera,0,player)
    if(inside)cabinOccupants(group,c,cast,t,.05)
  }
  draw(0,false)
  draw(.12,false)
  assert.equal(data.driver.visible,false)
  assert.equal(data.crew[0].person.appearance,'Даня')
  assert.equal(data.crew[1],undefined)
  assert.equal(data.crew[2].person.variant,4)
  assert.equal(data.crew[3].person.variant,1)
  assert.equal(items.size,3)
  assert.notEqual(data.body.material,mat)
  assert.notEqual(data.body.geometry,body)
  assert.ok(data.lounge.panels.visible)
  draw(.24,true)
  assert.equal(items.size,2)
  assert.equal(data.cabin.occupants[0],undefined)
  assert.equal(data.cabin.occupants[1].person.variant,4)
  c.pendingSeats=c.waitingPassengers=0
  draw(.32,true)
  assert.equal(data.cabin.occupants[0].person.variant,3)
  c.pickupDoors.fill(0)
  for(let i=4;i<10;i++)draw(i*.12,false)
  assert.equal(items.size,4)
  assert.equal(data.body.geometry,body)
  assert.equal(data.body.material,mat)
  assert.ok(!data.lounge.panels.visible)
  c.parked=true;c.driven=false
  draw(1.38,false)
  assert.equal(items.size,0)
  c.parked=false;c.driven=true;c.pickupDoors[1]=1
  draw(1.56,false)
  assert.equal(items.size,4)
  disposeCar(group)
  assert.equal(items.size,0)
})
