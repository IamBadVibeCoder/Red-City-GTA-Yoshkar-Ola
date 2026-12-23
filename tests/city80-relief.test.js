import test from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,MeshLambertMaterial,PerspectiveCamera,PlaneGeometry,Scene,ShaderLib} from 'three'
import {Relief} from '../src/render/relief.js'
import {clipStatic} from '../src/render/frustum.js'

test('The far ground omits only hidden triangles at every corner of a camera snap cell',()=>{
  const relief=new Relief(new Scene(),{material:{}})
  const camera=new PerspectiveCamera(),state={player:{},aiming:true}
  for(const [range,n] of [[327,74],[455,94],[630,126]]){
    const original=new PlaneGeometry(n*32,n*32,n,n).rotateX(-Math.PI/2).translate(0,-.17,0)
    camera.position.set(15.999,2,-16)
    relief.update(camera,state,range,0)
    const mesh=relief.surface.geometry,p=mesh.attributes.position
    assert.deepEqual(p.array,original.attributes.position.array)
    const src=original.index.array,dst=mesh.index.array
    assert.ok(dst.length<src.length)
    const cutoff=relief.uniforms.rcPlane.value.w-9
    let k=0
    for(let i=0;i<src.length;i+=3){
      if(dst[k]===src[i]&&dst[k+1]===src[i+1]&&dst[k+2]===src[i+2]){
        k+=3
        continue
      }
      for(let j=i;j<i+3;j++){
        // The opposite cell corner is the worst possible offset for this
        // vertex. A disc is convex, so the full triangle stays inside it.
        const x=Math.abs(p.getX(src[j])),z=Math.abs(p.getZ(src[j]))
        assert.ok(Math.hypot(x+16,z+16)+5<cutoff)
      }
    }
    assert.equal(k,dst.length,'retained triangles keep their original winding and order')
    camera.position.set(16,2,-16.001)
    relief.update(camera,state,range,0)
    assert.equal(relief.surface.geometry,mesh)
    assert.equal(relief.surface.position.x,32)
    assert.equal(relief.surface.position.z,-32)
    original.dispose()
  }
})

test('Ground range trimming requires both shader hooks and uses the main ground centre in a mirror',()=>{
  const material={lawn:new MeshLambertMaterial(),paving:new MeshLambertMaterial(),tar:new MeshLambertMaterial()}
  const scene=new Scene(),relief=new Relief(scene,{material}),camera=new PerspectiveCamera()
  camera.position.x=1000
  camera.updateMatrixWorld()
  for(const [name,mat] of Object.entries(material)){
    const shader={...ShaderLib.lambert,uniforms:{}}
    if(name==='paving')shader.vertexShader=''
    if(name==='tar')shader.fragmentShader=''
    mat.onBeforeCompile(shader,{})
    const geo=new PlaneGeometry(30,30,8,8).translate(1000,0,0)
    const mesh=clipStatic(new Mesh(geo,mat))
    const count=()=>{
      mesh.onBeforeRender(null,scene,camera,geo,mat)
      const count=geo.drawRange.count
      mesh.onAfterRender()
      return count
    }
    relief.uniforms.rcPlane.value.set(0,0,96,429)
    assert.equal(count(),name==='lawn'?0:geo.index.count)
    relief.uniforms.rcPlane.value.set(1000,0,96,429)
    assert.equal(count(),geo.index.count)
  }
})
