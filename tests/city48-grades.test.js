import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Scene} from 'three'
import {Relief} from '../src/render/relief.js'
import {elevation,gradient,uphill,terrainNode} from '../src/geo/elevation.js'
import marks from '../tools/geo/pavlenko48.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import offsets from '../src/geo/grades48.json' with {type:'json'}

test('Съёмка у бани №4 и Павленко, 5. Высоты дороги, тротуаров и двора вне подгонки',()=>{
  const checks=marks.filter(q=>q[3]==='test')
  assert.equal(checks.length,19)
  const errors=checks.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...errors)<.52)
  assert.ok(errors.reduce((a,b)=>a+b)/errors.length<.16)
  const h=elevation(3547,455),a=elevation(3459.5,404.85),b=elevation(3318.38,324.35)
  assert.ok(h-a>4.1&&h-a<4.7)
  assert.ok(h-b>7.7&&h-b<8.5)
  assert.ok(uphill(3503,428,2.18)>.048&&uphill(3340,323,2.18)<.019)
  assert.ok(uphill(3503,428,2.18+Math.PI)<-.048)
})
test('Каждый исправленный узел участвует и в текстуре, и в физике',()=>{
  const used=new Set()
  for(const [x,z,c]of offsets){
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j)&&Number.isInteger(c))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00001)
    assert.ok(Math.abs(c)<450)
    used.add(j*grid.w+i)
  }
  assert.equal(used.size,offsets.length)
})
test('Камера в салоне на Лебедева удерживает горизонт и не скрывает склон. Прицел и вода стабильны',()=>{
  const r=new Relief(new Scene(),{material:{}}),c=new PerspectiveCamera(66,2,.07,400)
  const player={car:{}}
  c.position.set(3200,1.3,1332);c.updateMatrixWorld()
  const g=gradient(3200,1332)
  const frame=(aiming=false)=>{
    c.updateProjectionMatrix()
    r.update(c,{player,aiming,vehicleView:'inside'},320,.5)
    return r.gain
  }
  assert.ok(g.x>.06&&frame()>.72)
  assert.equal(Math.abs(r.offset(3200,1332)),0)
  assert.equal(Math.abs(r.offset(3208,1332)),0)
  assert.ok(Math.abs(r.offset(3310,1350)-(elevation(3310,1350)-elevation(3200,1332)-110*g.x-18*g.z))<1e-6)
  assert.equal(frame(true),0)
  assert.equal(Math.abs(r.offset(3250,1332)),0)
  player.swimming=true;player.car=null
  assert.equal(frame(),0)
  r.suspend()
  assert.equal(Math.abs(r.offset(900,200)),0)
})
