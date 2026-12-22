import test from 'node:test'
import assert from 'node:assert/strict'
import { boulevard, inspectFlow } from '../tools/vehicles-stream.mjs'
import { canEnter, makeView, retire } from '../src/life/streaming.js'

test('Moving at 108 km/h through a clear boulevard replenishes traffic beyond the camera cut',()=>{
  const {cars, people, metres}=inspectFlow(boulevard(),0)
  assert.equal(metres,1650)
  for (const row of [cars,people]) {
    assert.ok(row.arrivals>40 && row.departures>40)
    assert.equal(row.appeared,0)
    assert.equal(row.vanished,0)
    assert.ok(row.visible>2)
  }
})

test('A quick look behind does not clear a car, even a wreck, before the driver looks ahead again',()=>{
  const life={world:boulevard(),quality:0,carRange:182,peopleRange:92,time:1,cameraYaw:0}
  const p={x:0,z:0,speed:12,yaw:Math.PI}
  const c={x:0,z:-155}
  const view=()=>makeView(life,p,false)
  assert.equal(canEnter(view(),c),false)
  assert.equal(retire(view(),c,false,true),false)
  life.cameraYaw=Math.PI
  assert.equal(retire(view(),c,false,true),false)
  life.time+=1.3
  assert.equal(retire(view(),c,false,true),false)
  life.cameraYaw=0
  life.time+=10
  assert.equal(retire(view(),c,false,true),false)
  life.cameraYaw=Math.PI
  assert.equal(retire(view(),c,false,true),false)
  life.time+=4
  assert.equal(retire(view(),c,false,true),true)
})
