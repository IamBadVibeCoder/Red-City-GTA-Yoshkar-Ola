import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,Scene} from 'three'
import {Relief} from '../src/render/relief.js'
import {band,fadeModel} from '../src/render/visibility.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'

test('Кузов, диски, стекло и двери сохраняют один расчёт высоты после загрязнения',()=>{
  const scene=new Scene(),terrain=new Relief(scene,{material:{}})
  const range=band(190,230)
  let doors=0
  for(const variant of [0,1,2,3,4,5]){
    const c={x:3450,z:1000,variant,yaw:.14,hp:100,speed:0,color:0x852d32,owned:true,driven:true}
    const car=makeCar(c)
    fadeModel(car,range)
    scene.add(car)
    const d=car.userData.vehicle
    for(let i=0;i<5;i++){
      if(i===1)c.mud=.58
      if(i===2)c.pickupDoors=[true,true]
      if(i===3)c.hp=68
      if(i===4)c.pickupDoors=[]
      poseCar(car,c,1+i*.1)
      terrain.prepare()
      for(const mesh of [d.body,d.wheels,d.glass].filter(Boolean)){
        const shader={...ShaderLib.standard,uniforms:{}}
        mesh.material.onBeforeCompile(shader,{})
        const source=shader.vertexShader
        assert.equal(source.match(/uniform sampler2D rcElevations/g)?.length,1)
        assert.equal(source.match(/vec2 rcWorldXZ =/g)?.length,1)
        assert.equal(shader.uniforms.rcElevations,terrain.uniforms.rcElevations)
        if(i)assert.equal(shader.uniforms.streetFinish,d.finish.film)
        if(shader.uniforms.rcDoors)doors++
      }
    }
    scene.remove(car)
    disposeCar(car)
  }
  assert.ok(doors>0)
})
