import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shopperFit} from '../tools/vehicles-shopper-fit.mjs'

test('Сумка остаётся в ладони при ходьбе, телефонном разговоре и беге, убирается при посадке',()=>{
  for(const i of [0,1,3,7,9,16,19,21,24,25,28,31]){
    for(let lod=0;lod<3;lod++){
      const k=(i+lod)%3+1
      const r=shopperFit(i,k,lod,14)
      const details=JSON.stringify(r)
      assert.equal(r.error,'')
      assert.ok(r.floor>.177&&r.space>.025,details)
      assert.ok(r.skinned>300&&r.contact<.019,details)
      assert.ok(r.around<.831&&r.delta<.25,details)
      assert.ok(r.triangles<460,details)
    }
  }
})
