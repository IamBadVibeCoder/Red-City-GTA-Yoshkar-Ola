import test from 'node:test'
import assert from 'node:assert/strict'
import {trials} from '../tools/road-test.mjs'
import {heavySpecs} from '../src/vehicles/heavy-spec.js'
import {collision,canFit} from '../src/life/traffic.js'
import {insideCar} from '../src/life/math.js'
import {hurtCar} from '../src/vehicles/damage.js'
import {throughCar} from '../src/ballistics.js'
import {cabinEye} from '../src/vehicles/cabin.js'

test('Все модели имеют разные характеристики на одной полосе, дождь удлиняет тормозной путь',()=>{
  const results=trials()
  assert.equal(results.length,22)
  const signatures=new Set()
  for(const {name,dry,wet} of results){
    assert.ok(wet.seconds>=dry.seconds&&dry.seconds<9&&dry.seconds>1.3,name)
    assert.ok(wet.stop>dry.stop*1.1&&wet.stop<25,name)
    assert.ok(dry.radius>2.25&&dry.radius<8,name)
    signatures.add([dry.stop,dry.radius,dry.seconds,wet.slide].map(n=>n.toFixed(2)).join(' '))
  }
  assert.equal(signatures.size,results.length)
  const result=m=>results.find(r=>r.model===m)
  assert.ok(result('sport').dry.seconds<result('tipper').dry.seconds*.4)
  assert.ok(result('city').dry.radius<result('executive').dry.radius*.7)
  assert.ok(result('touring').wet.slide<result('executive').wet.slide)
})
test('Каждая ось грузовика уязвима, у задней тележки одна пара флагов',()=>{
  for(const spec of Object.values(heavySpecs)){
    const c={variant:2,model:spec.model,x:0,z:0,yaw:0,hp:100}
    for(const z of spec.axles){
      for(const side of [-1,1]){
        c.punctures=0
        hurtCar(c,side*spec.width/2,z,4,'shot',spec.wheel)
        assert.equal(c.punctures,1<<((side>0?1:0)+(z>0?2:0)))
      }
    }
    const eye=cabinEye(c)
    assert.equal(eye.z,spec.eye[2])
    assert.equal(eye.y,spec.eye[1]+.015)
    assert.ok(throughCar({x:4,y:1.55,z:0},{x:-1,y:0,z:0},c,12)<3.05)
    assert.ok(insideCar({x:0,z:spec.length/2-.01},c))
    assert.ok(!insideCar({x:0,z:spec.length/2+.01},c))
    assert.equal(canFit({blocked:()=>false,clearance:()=>2.51},c,c,0),false)
    const b={...c,z:spec.length-.06}
    assert.equal(collision(c,c,c.yaw,b),true)
    b.z=spec.length+.02
    assert.equal(collision(c,c,c.yaw,b),false)
  }
})
