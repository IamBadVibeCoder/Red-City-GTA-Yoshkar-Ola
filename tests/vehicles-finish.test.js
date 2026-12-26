import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ShaderLib} from 'three'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {paintMat,rimMat,glassMat,vehicleWeather} from '../src/vehicles/materials.js'

function shaderFor(material){
  const shader={...ShaderLib.standard,uniforms:{}}
  material.onBeforeCompile(shader,{})
  return shader
}

test('One city probe read in each existing paint, glass and wheel draw',()=>{
  for(const material of [paintMat,glassMat,rimMat]){
    const source=shaderFor(material).fragmentShader
    const begin=source.indexOf('#include <lights_fragment_begin>')
    const end=source.indexOf('#include <lights_fragment_end>')
    const reflection=source.indexOf('vec3 rcFinishRay=')
    assert.ok(begin>0&&begin<reflection&&reflection<end)
    assert.doesNotMatch(source,/#include <lights_fragment_maps>|undefined/)
    assert.equal(source.match(/bilinearCubeUV\(envMap,/g)?.length,1)
    assert.match(source.slice(begin,end),/#if defined\(USE_ENVMAP\) && defined\(ENVMAP_TYPE_CUBE_UV\)/)
  }
  assert.ok(glassMat.forceSinglePass&&glassMat.transparent&&!glassMat.depthWrite)
})

test('Shared sky and rain reach a dirty car and adjacent parked glazing without a shader swap',()=>{
  const car={x:0,z:0,yaw:0,speed:5,hp:100,variant:0,quality:0,mud:.7,rain:.6}
  const model=makeCar(car)
  const parked=makeCar({...car,mud:undefined,rain:undefined,parked:true})
  try{
    poseCar(model,car,2,.75)
    const active=model.userData.vehicle,other=parked.userData.vehicle
    const shaders=[active.body,active.glass,other.glass].map(o=>shaderFor(o.material))
    assert.equal(shaders[0].uniforms.streetFinish.value.x,.7)
    assert.notEqual(shaders[0].uniforms.streetFinish,shaders[2].uniforms.streetFinish)
    for(const [rain,dark] of [[.6,.75],[0,0],[1,1]]){
      vehicleWeather(rain,dark)
      for(const {uniforms} of shaders){
        assert.equal(uniforms.rainFilm.value,rain)
        assert.equal(uniforms.afterDark.value,dark)
      }
    }
  }finally{
    vehicleWeather(0,0)
    disposeCar(model)
    disposeCar(parked)
  }
})
