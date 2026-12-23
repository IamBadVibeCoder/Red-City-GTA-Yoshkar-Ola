import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum,Matrix4,Group,MeshLambertMaterial,DirectionalLight} from 'three'
import {DistrictBatch} from '../src/render/district-batch.js'
import {clipStatic,trackDepth} from '../src/render/frustum.js'

function view(x,r=9){
  return new Frustum().setFromProjectionMatrix(new Matrix4().makeOrthographic(x-r,x+r,9,-9,.1,80))
}
function street(distant=false){
  const batch=new DistrictBatch(),material=new MeshLambertMaterial()
  material.userData.distant=distant
  // Different blocks of one tile, in the order submitted by the city generator.
  for(let i=0;i<176;i++)batch.box(0x875341,i>=40&&i<136?500:0,3,-4,2,6,.47)
  return clipStatic(batch.build(material,new Group(),true),distant?64:.05)
}
function active(g){
  return g.index.array.slice(g.drawRange.start,g.drawRange.start+g.drawRange.count)
}
test('Visible sections keep their order and the full street remains available to other passes',()=>{
  const actor=street(),g=actor.geometry,idx=g.index.array,full={...g.drawRange}
  const sun=new DirectionalLight(),light=sun.shadow.getFrustum()
  trackDepth(sun)
  assert.ok(actor.intersectsFrustum(view(0)))
  light.copy(view(500))
  assert.ok(actor.intersectsFrustum(light))
  actor.onBeforeRender()
  assert.deepEqual(active(g),new idx.constructor([...idx.slice(0,40*36),...idx.slice(136*36)]))
  const version=g.index.version
  actor.onAfterRender()
  assert.equal(g.index.array,idx)
  assert.deepEqual(g.drawRange,full)
  actor.onBeforeRender()
  assert.equal(g.index.version,version)
  actor.onAfterRender()
  actor.onBeforeShadow()
  assert.deepEqual(active(g),idx.slice(40*36,136*36))
  assert.ok(g.index.version>version)
  assert.deepEqual(g.index.updateRanges,[])
  actor.onAfterShadow()
  actor.onBeforeRender()
  assert.equal(active(g).length,80*36)
  actor.onAfterRender()
  actor.onBeforeRender(null,{overrideMaterial:actor.material})
  assert.deepEqual(active(g),idx)
  actor.onAfterRender()
  actor.position.x=2
  actor.updateMatrixWorld()
  assert.ok(actor.intersectsFrustum(view(0)))
  actor.onBeforeRender()
  assert.deepEqual(active(g),idx)
  actor.onAfterRender()
})
test('Pond can reuse a horizon mesh directly without inheriting a packed camera index',()=>{
  const actor=street(true),g=actor.geometry,idx=g.index.array,version=g.index.version
  for(const x of [0,500,0]){
    assert.ok(actor.intersectsFrustum(view(x)))
    actor.onBeforeRender()
    assert.equal(g.index.array,idx)
    assert.equal(g.index.version,version)
    actor.onAfterRender()
  }
})
