import test from 'node:test'
import assert from 'node:assert/strict'
import {radarCovered,radarView} from '../src/geo/radar.js'

const lane={service:'fuel',x:0,z:0,yaw:0}
const sample=(z,time=0,speed=0,pin=lane)=>({t:time,player:{x:0,z,car:{speed},yaw:0},pin})

test('Parking view distinguishes the vehicle and stops while reversing',()=>{
  let v=radarView(null,sample(5.4),114)
  assert.ok(v.k*5.4>=17)
  v=radarView(v,sample(1.37,.7,1,null),114)
  assert.equal(v.lane,lane)
  assert.ok(v.arrived)
  for(let i=1;i<=180;i++){
    const before=v
    v=radarView(v,sample(1.37+i*.28,.7+i/20,-5.6,null),114)
    if(i<100)assert.ok(v.arrived)
    assert.ok(v.span>=before.span)
  }
  assert.equal(v.lane,null)
  assert.equal(v.span,600)
  assert.equal(radarView(null,sample(360),114).span,600)
  assert.equal(radarView(null,sample(10,0,33),114).span,600)
  const foot=sample(4)
  foot.player.car=null
  assert.equal(radarView(null,foot,114).span,360)
})

test('Rotated radar stays covered across approach, zoom and reverse at different sizes',()=>{
  for(const size of [94,114,126,160]){
    let cache,v,redraws=0,n=0
    for(let i=-720;i<=720;i++){
      const z=180*(i/720)**2
      v=radarView(v,sample(z,++n/20,-i/72,i<0?lane:null),size)
      if(!radarCovered(cache,v)){
        cache={...v,w:Math.ceil(size*1.52)}
        redraws++
      }
      const half=cache.w*v.k/cache.k/2
      assert.ok(half-Math.abs(cache.z-v.z)*v.k>size*.5)
    }
    assert.ok(redraws<=55,'rasterizations '+redraws)
  }
})
