import test from 'node:test'
import assert from 'node:assert/strict'
import {forecast,roadWetness} from '../src/weather.js'
import {measure,lineup} from '../tools/road-test.mjs'

test('Переход через полночь, сон и загрузка сохраняют непрерывную погоду',()=>{
  let before=forecast(-.001)
  for(let day=0;day<35;day++){
    const midnight=forecast(0,day)
    for(const k of ['cloud','rain','wet','wind']){
      assert.ok(Math.abs(before[k]-midnight[k])<.0002,k)
    }
    const until=1342.125+720
    assert.deepEqual(forecast(until,day),forecast(until-1440,day+1))
    before=forecast(1439.999,day)
  }
  assert.notDeepEqual(forecast(561),forecast(561,1))
})
test('Свежий дождь, мокрый асфальт после дождя и просыхание на ветру',()=>{
  const dry=forecast(907),drizzle=forecast(920),pouring=forecast(934)
  assert.ok(dry.rain===0&&drizzle.rain>0&&drizzle.rain<.7&&pouring.rain===1)
  assert.ok(dry.wet<.27&&drizzle.wet>dry.wet&&pouring.wet>.9)
  let previous=pouring.wet
  for(let i=970;i<1078;i+=.5){
    const w=forecast(i)
    assert.equal(w.rain,0)
    assert.ok(w.wet<previous)
    previous=w.wet
  }
  assert.ok(forecast(978).wet>.75&&previous<.3)
  assert.equal(roadWetness({}),0)
  assert.equal(roadWetness({rain:1,roadWater:1}),1)
  assert.equal(roadWetness({rain:-.5}),0)
  for(let i=0;i<10080;i+=.875){
    const w=forecast(i)
    for(const k of ['cloud','rain','wet','wind'])assert.ok(w[k]>=0&&w[k]<=1,k)
  }
})
test('При 50 км/ч для всех 22 машин дистанция торможения уменьшается с высыханием покрытия',()=>{
  for(const car of lineup){
    let previous=Infinity
    for(const [rain,film] of [[1,1],[0,forecast(978).wet],[0,forecast(1026).wet],[0,0]]){
      const {stop}=measure(car,rain,film)
      assert.ok(stop<previous&&stop>4,JSON.stringify({car,stop,previous}))
      previous=stop
    }
  }
})
