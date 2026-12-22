import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {dippedMask,lightCar,LowBeams} from '../src/render/low-beams.js'
const sedan=(x=0,z=0)=>({x,z,yaw:0,variant:0,hp:100,lightsOut:0})
test('Свет рассеивается по краям, верхняя часть пучка приглушена',()=>{
  const tex=dippedMask(),v=(x,y)=>tex.image.data[4*(96*y+x)]
  assert.ok(v(50,45)>180)
  assert.ok(v(50,65)<v(50,30)*.35)
  assert.equal(v(35,47),v(60,47))
  assert.ok(v(95,47)<v(60,47)*.2)
  tex.dispose()
})
test('Свет падает на прохожего от встречной машины. В салоне приоритет у своего света',()=>{
  const parked=sedan(),facing=sedan(-2,4),lane=sedan(14),back=sedan(0,-29)
  parked.parked=true
  const g={player:{x:0,z:-11},life:{cars:[parked,back,lane,facing]}}
  assert.equal(lightCar(g),facing)
  g.player.car=back
  assert.equal(lightCar(g),back)
  back.lightsOut=3
  assert.equal(lightCar(g),null)
  g.player.car=null
  facing.fire=true
  assert.equal(lightCar(g),null)
})
test('Стена и багажник в пробке ограничивают дальность. Повреждение фар уменьшает свет',()=>{
  const c=sedan(),g={player:{car:c},t:0,weather:{rain:0},world:{solid:(x,y,z)=>z< -13},life:{cars:[c]}}
  const projector=new LowBeams(new Scene()),l=projector.light
  const frame=()=>{g.t+=.22;projector.update(g,.2,{night:1,lamps:1})}
  frame()
  const full=l.intensity
  assert.ok(l.distance>13&&l.distance<16)
  g.world.solid=()=>false
  frame()
  assert.equal(l.distance,37)
  const parked=sedan(0,-8)
  parked.parked=true
  g.life.cars.push(parked)
  frame()
  assert.ok(l.distance<9)
  c.lightsOut=1;frame()
  assert.ok(l.intensity<full&&l.intensity>0&&l.position.x>0)
  c.lightsOut=2;frame()
  assert.ok(l.position.x<0)
  c.lightsOut=3;frame()
  assert.equal(l.intensity,0)
})
