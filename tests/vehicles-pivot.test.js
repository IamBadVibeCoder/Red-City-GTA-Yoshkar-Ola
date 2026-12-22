import test from 'node:test'
import assert from 'node:assert/strict'
import {pivotFit} from '../tools/vehicles-pivot.mjs'

test('При повороте на месте опорная нога остаётся на земле, другая делает короткий шаг',()=>{
  for(const [variant,rate] of [[2,-5.45],[7,5.45],[13,-3.74],[18,3.74],[28,2.69],[31,-2.69]]){
    const sample=pivotFit(variant,rate)
    const info=JSON.stringify(sample)
    assert.ok(sample.low>-.002&&sample.high>.043&&sample.high<.071,info)
    assert.ok(sample.both<.011&&sample.settled<.011,info)
    assert.ok(sample.support<.09&&sample.slide<.195,info)
    assert.ok(sample.close>.142&&sample.rate<2.33,info)
  }
})

test('У статичных собеседников без городского маршрута обувь не отрывается от земли',()=>{
  const sample=pivotFit(1,3.74,1/30,0,false)
  assert.ok(sample.low>=0&&sample.high<.01&&sample.both<.01)
})
