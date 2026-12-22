import test from 'node:test'
import assert from 'node:assert/strict'
import {cameraCrowd} from '../src/indoors/occlusion.js'

test('Камера уходит от лиц, поднятых рук и ожидающих, не цепляя этажи',()=>{
  const customer={x:2,z:5,ground:0}
  const cashier={x:0,z:-5}
  const reader={x:1,z:0,ground:3.5,seated:.45}
  const r={visitors:[customer],waiting:[reader],clerk:cashier}
  assert.equal(cameraCrowd(r,2.44,5,1.66),false)
  customer.phone=true
  assert.equal(cameraCrowd(r,2.44,5,1.66),true)
  customer.crouch=1
  assert.equal(cameraCrowd(r,2,5,1.66),false)
  assert.equal(cameraCrowd(r,2,5,1.38),true)
  customer.offstage=true
  assert.equal(cameraCrowd(r,2,5,1.38),false)
  assert.equal(cameraCrowd(r,0,-5,1.75),true)
  assert.equal(cameraCrowd(r,1,0,1.22),false)
  assert.equal(cameraCrowd(r,1,0,4.78),true)
  assert.equal(cameraCrowd(r,1,0,5.22),false)
  assert.equal(reader.seated,.45)
  assert.equal(customer.hidden,undefined)
})
