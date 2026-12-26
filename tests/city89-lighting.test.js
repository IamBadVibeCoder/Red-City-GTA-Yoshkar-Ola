import test from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib,ShaderChunk} from 'three'
import {streetLighting} from '../src/render/street-lighting.js'
import {Film} from '../src/render/film.js'

test('Outdoor PCF preserves the radius and angle of all five samples without changing indoor shaders',()=>{
  const chunk=ShaderChunk.shadowmap_pars_fragment
  const shader={...ShaderLib.lambert}
  streetLighting(shader)
  assert.equal(ShaderChunk.shadowmap_pars_fragment,chunk)
  assert.match(shader.fragmentShader,/if\(any\(notEqual\(spotLight.color/)
  const taps=[...shader.fragmentShader.matchAll(/rcTurn\*vec2\(([-.\d]+),([-.\d]+)\)/g)]
  assert.equal(taps.length,5)
  for(const [i,[,x,y]] of taps.entries())for(const phi of [0,.9,2,4.52,6.1]){
    const r=Math.sqrt((i+.5)/5),a=2.399963229728653*i+phi
    assert.ok(Math.abs(x*Math.cos(phi)-y*Math.sin(phi)-r*Math.cos(a))<1e-8)
    assert.ok(Math.abs(x*Math.sin(phi)+y*Math.cos(phi)-r*Math.sin(a))<1e-8)
  }
  const once=shader.fragmentShader
  streetLighting(shader)
  assert.equal(once,shader.fragmentShader)
})

test('The presentation filter follows the current buffer after a quality or orientation change',()=>{
  const film=new Film()
  const render={getPixelRatio:()=>1,getDrawingBufferSize:t=>t.set(844,390),info:{render:{}},
    render(){},setViewport(){},copyFramebufferToTexture(){}}
  film.render(render,{},{},0,.62)
  const {sourceSize}=film.copy.material.uniforms
  assert.deepEqual(sourceSize.value.toArray(),[523,242])
  render.getDrawingBufferSize=t=>t.set(960,441)
  film.render(render,{},{},0,.895)
  assert.deepEqual(sourceSize.value.toArray(),[859,395])
  assert.equal(film.copy.material.fragmentShader.match(/texture2D/g).length,1)
  film.render(render,{},{},0,1)
  assert.equal(film.small,null)
})
