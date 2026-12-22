import test from 'node:test'
import assert from 'node:assert/strict'
import {boardingCamera} from '../src/render/boarding-camera.js'
import {wrap} from '../src/render/mesh.js'

test('Камера посадки начинает с плеча, плавно переходит за машину и возвращается при выходе',()=>{
  const pose={x:1.1,z:-2.3},car={x:3,z:-2.3}
  for(const entering of [true,false]){
    const r={car,pose,entering,startYaw:3.03,startPitch:.09}
    let prev=null
    for(let i=0;i<=100;i++){
      r.fraction=i/100
      const state=boardingCamera(r,-2.84,.249,1)
      if(!i||i===100){
        const seated=entering?i===100:!i
        assert.ok(Math.abs(state.x-(seated?car.x:pose.x))<.001)
        assert.ok(Math.abs(state.fov-(seated?62:44.2))<.001)
        assert.ok(Math.abs(wrap(state.yaw-(i?-2.84:r.startYaw)))<.001)
        assert.ok(Math.abs(state.pitch-(i?.249:r.startPitch))<.001)
        assert.ok(Math.abs(state.offset-(seated?0:-.91))<.001)
      }
      if(prev){
        assert.ok(Math.abs(wrap(state.yaw-prev.yaw))<.01)
        assert.ok(Math.abs(state.distance-prev.distance)<.04)
        assert.ok(Math.abs(state.x-prev.x)<.04)
      }
      prev=state
    }
  }
})
