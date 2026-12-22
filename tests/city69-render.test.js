import test from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Mesh,MeshLambertMaterial,PerspectiveCamera,Group,Scene,Frustum,Matrix4,DirectionalLight} from 'three'
import {DistrictBatch} from '../src/render/district-batch.js'
import {clipStatic,staticTile,trackDepth} from '../src/render/frustum.js'
import {fadeMaterial,band} from '../src/render/visibility.js'

test('Static world tiles reuse matrices but still follow changed parents and leave moving objects alone',()=>{
  const root=new Scene(),tile=new Group(),moving=new Group(),near=new Mesh(new BoxGeometry())
  root.matrixAutoUpdate=false
  near.position.set(3,5,7)
  tile.add(near,moving)
  root.add(staticTile(tile))
  root.updateMatrixWorld()
  assert.equal(near.matrixWorld.elements[12],3)
  assert.ok(!near.matrixAutoUpdate&&!tile.matrixAutoUpdate&&moving.matrixAutoUpdate)
  moving.position.x=8
  root.position.x=126
  root.updateMatrix()
  root.updateMatrixWorld()
  assert.equal(moving.matrixWorld.elements[12],134)
  assert.equal(near.matrixWorld.elements[12],129)
})

test('Range trimming respects the live fade, full depth pass and camera changes',()=>{
  const a=new DistrictBatch(),tile=new Group(),mat=new MeshLambertMaterial()
  const edge=band(88,100)
  fadeMaterial(mat,edge)
  const mesh=clipStatic((()=>{
    for(let i=1;i<=200;i++)a.box(0x736344,0,2,-i*2,2,4,1.96)
    return a.build(mat,tile,true)
  })())
  const geo=mesh.geometry,full=geo.index.count
  const scene=new Scene(),cam=new PerspectiveCamera()
  const f=new Frustum().setFromProjectionMatrix(new Matrix4().makeOrthographic(-5,5,5,-5,.01,450))
  const sun=new DirectionalLight(),shadow=sun.shadow.getFrustum()
  trackDepth(sun);shadow.copy(f)
  function read(camera=cam){
    assert.ok(mesh.intersectsFrustum(f))
    mesh.onBeforeRender(null,scene,camera,geo,mat)
    const result={...geo.drawRange}
    mesh.onAfterRender()
    return result
  }
  assert.equal(read().count,full,'shader has not opted in')
  mat.onBeforeCompile({uniforms:{},vertexShader:'#include <project_vertex>',fragmentShader:'#include <clipping_planes_fragment>'})
  const first=read()
  assert.equal(first.start,0)
  assert.ok(first.count>=36*50&&first.count<full*.31)
  assert.ok(mesh.intersectsFrustum(shadow))
  mesh.onBeforeShadow()
  assert.equal(geo.drawRange.count,full)
  mesh.onAfterShadow()
  cam.position.z=-400;cam.updateMatrixWorld()
  const second=read()
  assert.equal(second.start+second.count,full)
  assert.ok(second.start>full*.61&&second.count>=36*50)
  cam.position.z=-810;cam.updateMatrixWorld()
  assert.equal(read().count,0)
  scene.overrideMaterial=mat
  assert.equal(read().count,full)
  scene.overrideMaterial=null
  edge.value.y=970
  assert.equal(read().count,full)
  edge.value.y=100
  mesh.position.x=1
  mesh.updateMatrixWorld()
  assert.equal(read().count,full)
})
