import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum,Group,Matrix4,MeshLambertMaterial,PerspectiveCamera,Scene,Vector3} from 'three'
import {Relief} from '../src/render/relief.js'
import {clipSkyline,mirrorSkyline} from '../src/render/frustum.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {band} from '../src/render/visibility.js'

function projection(camera){
  return new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
}

test('Moving and tilted cameras retain every potentially visible far grid triangle, including through a camera snap',()=>{
  const scene=new Scene(),relief=new Relief(scene,{material:{}})
  const camera=new PerspectiveCamera(65,1.9,.079,1850)
  const point=new Vector3()
  let removed=0
  for(const range of [327,455,630])for(const x of [-16.02,-15.99,3000,5371]){
    camera.position.set(x,5,217)
    camera.rotation.set(.16,x*.017,0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    relief.update(camera,{player:{}},range,1/30)
    const mesh=relief.surface,g=mesh.geometry,f=projection(camera)
    mesh.updateMatrixWorld()
    const source=g.index.array
    assert.ok(mesh.intersectsFrustum(f))
    mesh.onBeforeRender(null,scene,camera,g,mesh.material)
    const {start,count}=g.drawRange
    const drawn=g.index.array.subarray(start,start+count)
    // A discarded triangle must be excluded by one common frustum plane
    // even after arbitrary height offsets at its three vertices.
    const rejected=new Uint8Array(g.attributes.position.count)
    for(let i=0;i<rejected.length;i++){
      point.fromBufferAttribute(g.attributes.position,i).add(mesh.position)
      point.y+=70*Math.sin(i*.023)
      for(let j=0;j<6;j++)if(f.planes[j].distanceToPoint(point)<0)rejected[i]|=1<<j
    }
    let at=0
    for(let i=0;i<source.length;i+=3){
      const a=source[i],b=source[i+1],c=source[i+2]
      if(drawn[at]===a&&drawn[at+1]===b&&drawn[at+2]===c){at+=3;continue}
      // A separating horizontal plane can also be the combination of two
      // tilted planes. In that case explicitly rule out visible vertices.
      if(!(rejected[a]&rejected[b]&rejected[c]))assert.ok(rejected[a]&&rejected[b]&&rejected[c])
      removed++
    }
    assert.equal(at,drawn.length)
    mesh.onAfterRender()
    assert.equal(g.index.array,source)
    assert.equal(g.drawRange.start,0)
    assert.equal(g.drawRange.count,Infinity)
  }
  assert.ok(removed>30000)
})

test('The near coverage hole belongs to the street, never its borrowed reflection or another camera',()=>{
  const camera=new PerspectiveCamera(60,1,.1,1200),scene=new Scene(),material=new MeshLambertMaterial()
  const edge=band(320,410)
  material.userData.distant=true
  const relief=new Relief(scene,{material:{},backdrop:{material},edge})
  camera.updateMatrixWorld()
  relief.update(camera,{player:{}},455,0)
  const batch=new DistrictBatch()
  for(let i=0;i<192;i++)batch.box(0xdddddd,0,6,i>=48&&i<144?-60:-440,3,12,4)
  const mesh=batch.build(material,new Group(),false,false),g=mesh.geometry,original=g.index.array
  clipSkyline(mesh)
  const draw=()=>{
    assert.ok(mesh.intersectsFrustum(projection(camera)))
    mesh.onBeforeRender(null,scene,camera,g,material)
    const {start,count}=g.drawRange,result=g.index.array.slice(start,start+count)
    mesh.onAfterRender()
    assert.equal(g.index.array,original)
    return result
  }
  const visible=new original.constructor([...original.slice(0,48*36),...original.slice(144*36)])
  assert.deepEqual(draw(),visible)
  const version=g.index.version
  mirrorSkyline(mesh)
  assert.ok(g.index.version>version)
  assert.equal(g.index.updateRanges.length,0)
  assert.equal(g.index.array,original)
  assert.deepEqual(draw(),visible)
  camera.position.z=400
  camera.updateMatrixWorld()
  assert.deepEqual(draw(),original)
  camera.position.z=0
  camera.updateMatrixWorld()
  edge.value.x=50
  assert.deepEqual(draw(),original)
})
