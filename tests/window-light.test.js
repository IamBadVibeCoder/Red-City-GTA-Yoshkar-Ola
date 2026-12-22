import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Cast} from '../src/render/people.js'
import {shadePassenger} from '../src/render/window-light.js'
import library from '../public/actors-v6.json' with {type:'json'}

test('The window light changes sides on a shared seated model without changing any pedestrian material',()=>{
  const cast=new Cast(library)
  const actors=[]
  for(const seatLOD of [0,1,2]){
    const n={variant:7,x:0,z:0,yaw:0,speed:0,seated:.47,hp:100,seatLOD}
    const left=cast.create(n),right=cast.create(n),outside=cast.create(n)
    actors.push(left,right,outside)
    const rig=o=>o.userData.rig
    const base=rig(outside).material
    shadePassenger(left,-.367,false)
    shadePassenger(right,.367,false)
    const side=rig(left).material
    assert.notEqual(side,base)
    assert.notEqual(side,rig(right).material)
    assert.equal(side.customProgramCacheKey(),rig(right).material.customProgramCacheKey())
    assert.equal(rig(left).geometry,rig(right).geometry)
    assert.equal(rig(outside).material,base)
    for(let i=0;i<5;i++){
      cast.pose(left,n,1,1/30)
      shadePassenger(left,-.367,false)
      assert.equal(rig(left).material,side)
    }
    shadePassenger(left,.36,true)
    assert.notEqual(rig(left).material,side)
    shadePassenger(left,.36,false)
    assert.equal(rig(left).material,rig(right).material)
    shadePassenger(left,.36,false,true)
    assert.notEqual(rig(left).material,rig(right).material)
  }
  for(const a of actors)cast.dispose(a)
})

import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
test('Transit ceiling panels switch on in low light, use the existing lamp mesh and share no fuse with individual lenses',()=>{
  for(const [bus,shortBus,routeNumber,count] of [[false,false,'М11',12],[true,false,'4',16],[true,true,'1',12],[true,true,'3П',10]]){
    const c={variant:4,x:0,z:0,yaw:0,speed:5,hp:100,transit:true,bus,shortBus,routeNumber}
    const m=makeCar(c)
    const {lamps,body}=m.userData.vehicle
    const lens=lamps.groups.filter(g=>g.key==='ceiling')
    assert.equal(lens.length,1)
    const [g]=lens
    assert.equal(g.end-g.start,count*4)
    assert.equal(body.children.filter(x=>x.geometry===lamps.geometry).length,1)
    assert.equal(g.on,0)
    c.lightsOut=15
    poseCar(m,c,2,1)
    assert.equal(g.on,0xffefd7)
    c.hp=0
    poseCar(m,c,3,1)
    assert.equal(g.on,0x17181a)
    disposeCar(m)
  }
})
