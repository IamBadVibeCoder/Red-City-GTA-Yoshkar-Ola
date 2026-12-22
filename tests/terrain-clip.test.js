import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BoxGeometry,Matrix4,InstancedMesh,Frustum,Group,MeshLambertMaterial,DirectionalLight} from 'three'
import {DistrictBatch} from '../src/render/district-batch.js'
import {clipStatic,clipInstances,trackDepth} from '../src/render/frustum.js'
import {facadeChunks} from '../src/render/shadow-range.js'

function viewpoint(x){
  const m=new Matrix4().makeOrthographic(x-9,x+9,9,-9,.1,80)
  return new Frustum().setFromProjectionMatrix(m)
}

test('Door and sun keep separate ranges and restore the original mesh after each pass',()=>{
  const batch=new DistrictBatch(),group=new Group()
  for(let i=0;i<620;i++)batch.box(0x875341,i*2,3,-4,1.97,6,.47)
  const actor=batch.build(new MeshLambertMaterial(),group,true),g=actor.geometry
  const sun=new DirectionalLight(),light=sun.shadow.getFrustum()
  trackDepth(sun)
  const full={...g.drawRange}
  clipStatic(actor)
  for(const a of [34,1104,1217,509,607]){
    assert.ok(actor.intersectsFrustum(viewpoint(a)))
    light.copy(viewpoint(100))
    assert.ok(actor.intersectsFrustum(light))
    actor.onBeforeShadow()
    const hit=({start,count},i)=>start<=i*36&&start+count>=(i+1)*36
    for(let i=46;i<=54;i++)assert.ok(hit(g.drawRange,i))
    assert.ok(g.drawRange.count<g.index.count*.11)
    actor.onAfterShadow()
    assert.deepEqual(g.drawRange,full)
    actor.onBeforeRender()
    for(let i=Math.ceil(a/2-4);i<=a/2+4;i++)assert.ok(hit(g.drawRange,i))
    assert.ok(g.drawRange.count<g.index.count*.11)
    actor.onAfterRender()
    assert.deepEqual(g.drawRange,full)
  }
  assert.equal(actor.intersectsFrustum(viewpoint(-50)),false)
  actor.position.x=-500
  actor.updateMatrixWorld()
  assert.ok(actor.intersectsFrustum(viewpoint(-50)))
  actor.onBeforeRender()
  assert.equal(g.drawRange.count,g.index.count)
})

test('Street furniture and bicycles use the live instance transforms for each view',()=>{
  const m=clipInstances(new InstancedMesh(new BoxGeometry(1,1,1),new MeshLambertMaterial(),8))
  m.count=2
  m.setMatrixAt(0,new Matrix4().makeTranslation(-42,0,-12))
  m.setMatrixAt(1,new Matrix4().makeTranslation(42,0,-12))
  m.computeBoundingSphere()
  assert.ok(viewpoint(0).intersectsObject(m))
  assert.ok(!m.intersectsFrustum(viewpoint(0)))
  assert.ok(m.intersectsFrustum(viewpoint(40)))
  m.setMatrixAt(1,new Matrix4().makeTranslation(4,0,-12))
  assert.ok(m.intersectsFrustum(viewpoint(0)))
  m.count=1
  assert.ok(!m.intersectsFrustum(viewpoint(0)))
  m.position.x=42
  m.updateMatrixWorld()
  assert.ok(m.intersectsFrustum(viewpoint(0)))
})

test('Details omitted from distant shadows remain in the colour pass',()=>{
  const b=new DistrictBatch(),group=new Group(),sun=new DirectionalLight()
  for(let i=0;i<490;i++){
    b.box(0xca7332,i*2,3,-4,1.98,6,.47)
    b.box(0xd0c8b7,i*2,3,-3.7,.1,.05,.1)
  }
  b.build(new MeshLambertMaterial(),group,true)
  facadeChunks(group,Infinity)
  const mesh=clipStatic(group.children[0]),g=mesh.geometry
  const light=sun.shadow.getFrustum()
  trackDepth(sun)
  const center=70
  light.copy(viewpoint(center))
  assert.ok(mesh.intersectsFrustum(light))
  assert.ok(mesh.intersectsFrustum(viewpoint(center)))
  mesh.onBeforeShadow()
  assert.ok(g.drawRange.count+g.drawRange.start<=g.userData.depthRange.count)
  mesh.onAfterShadow()
  mesh.onBeforeRender()
  assert.ok(g.drawRange.start+g.drawRange.count>g.userData.depthRange.count)
  mesh.onAfterRender()
  assert.equal(g.drawRange.count,g.index.count)
})
