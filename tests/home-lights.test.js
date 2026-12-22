import test from 'node:test'
import assert from 'node:assert/strict'
import {residenceSeed,homeLights,localHour} from '../src/render/home-lights.js'
import {tileUV} from '../src/render/district-textures.js'
test('Разбивка на квартиры не сдвигает окна в соседний сегмент атласа',()=>{
  const unique=new Set()
  for(let i=0;i<16;i++)for(let j=0;j<20;j++)for(let k=0;k<8;k++){
    const seed=residenceSeed(30612,i,j,k)
    unique.add(seed)
    assert.equal(seed,residenceSeed(30612,i,j,k))
    const n=(j*5+k)%100,src=tileUV(n),dest=tileUV(n,seed)
    assert.notEqual(src,dest)
    assert.ok(seed>=2&&seed<=257)
    for(let n=0;n<8;n++){
      const v=Math.fround(dest[n])
      if(n%2===0)assert.equal(Math.floor(v),seed)
      assert.ok(Math.abs((v%1)-src[n])<.00002)
    }
  }
  assert.ok(unique.size>246)
})
test('Оба типа фасадов получают единый час без изменения их геометрии',()=>{
  for(const flat of [true,false]){
    const shader={uniforms:{},vertexShader:'#include <uv_vertex>',fragmentShader:'#include <emissivemap_fragment>'}
    homeLights(shader,flat)
    assert.equal(shader.uniforms.uLocalHour,localHour)
    assert.ok(shader.vertexShader.includes('vMapUv.x-=code'))
    assert.ok(shader.fragmentShader.includes('totalEmissiveRadiance+='))
  }
})
