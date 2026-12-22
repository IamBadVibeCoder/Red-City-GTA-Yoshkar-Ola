import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3,ShaderLib,MeshPhongMaterial} from 'three'
import {lamps,lanternHeads,lampGlows} from '../src/render/shoreline.js'
import {castIron,windowMaterial} from '../src/render/town-materials.js'
import {coverage} from '../src/render/landmark-distance.js'
import {cityLight} from '../src/render/glass-sky.js'
import {districtMaterial} from '../src/render/district-textures.js'
import {localHour} from '../src/render/home-lights.js'

test('Both glass lanterns at every bend on Bruges line up with the two halo sprites',()=>{
  let n=0
  for(const p of lamps){
    const pose=new Matrix4().makeRotationY(-p.angle).setPosition(p.x,0,p.z)
    const lights=lampGlows(p)
    for(const [i,h] of lanternHeads.entries()){
      const point=new Vector3(h.x,h.y,h.z).applyMatrix4(pose)
      assert.ok(point.distanceTo(lights[i])<.00001)
      n++
    }
  }
  assert.equal(n,50)
})

test('Glass and cast iron reuse the dome in the original draw, including home lighting and fades',()=>{
  const keys=new Set()
  const ref={value:.5}
  for(const [mat,model,home] of [
    [coverage(castIron().clone(),ref),'phong',false],
    [coverage(windowMaterial().clone(),ref),'phong',false],
    [coverage(Object.assign(new MeshPhongMaterial(),{userData:{apartments:true}}),ref),'phong',true],
    [districtMaterial(),'lambert',true]
  ]){
    const {vertexShader,fragmentShader}=ShaderLib[model]
    const shader={vertexShader,fragmentShader,uniforms:{}}
    mat.onBeforeCompile(shader)
    keys.add(mat.customProgramCacheKey())
    for(const [key,u] of Object.entries(cityLight))assert.equal(shader.uniforms[key],u)
    if(home)assert.equal(shader.uniforms.uLocalHour,localHour)
    if(model==='phong')assert.equal(shader.uniforms.cityCoverage,ref)
    assert.equal(shader.fragmentShader.split('bilinearCubeUV(rcDistrictDome').length,2)
    assert.ok(!shader.fragmentShader.includes('undefined'))
    assert.ok(shader.fragmentShader.indexOf('outgoingLight+=shine')<shader.fragmentShader.indexOf('#include <opaque_fragment>'))
  }
  assert.equal(keys.size,4)
})

test('One room atlas for every facade, no room sampler on street ironwork',()=>{
  let atlas
  for(const [mat,model,panes] of [
    [coverage(castIron(),{value:1}),'phong',false],
    [coverage(windowMaterial(),{value:1}),'phong',true],
    [coverage(Object.assign(new MeshPhongMaterial(),{userData:{apartments:true}}),{value:1}),'phong',true],
    [districtMaterial(),'lambert',true]
  ]){
    const {vertexShader,fragmentShader}=ShaderLib[model]
    const shader={vertexShader,fragmentShader,uniforms:{}}
    mat.onBeforeCompile(shader)
    const source=shader.fragmentShader
    assert.equal(source.includes('insideRoom'),panes)
    assert.equal(Boolean(shader.uniforms.rcLitRooms),panes)
    if(!panes)continue
    atlas??=shader.uniforms.rcLitRooms
    assert.equal(shader.uniforms.rcLitRooms,atlas)
    assert.equal(shader.vertexShader.includes('rcBay='),true)
    assert.equal(source.match(/textureLod\(rcLitRooms/g).length,1)
    assert.ok(source.includes('rcRoomReady>.5'))
    for(const line of source.match(/float roomId=.*/g))assert.equal(line.split('(').length,line.split(')').length)
  }
})
