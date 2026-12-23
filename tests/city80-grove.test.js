import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum,Matrix4,PerspectiveCamera,Scene,Texture,TextureLoader,Vector3} from 'three'
import {Footprint} from '../src/render/footprint.js'
import {Grove} from '../src/render/grove.js'
import {inclineLens} from '../src/render/relief.js'

const ortho=(x,z,r=3)=>new Frustum().setFromProjectionMatrix(
  new Matrix4().makeOrthographic(x-r,x+r,20,-10,-z-r,-z+r))

test('XZ projection keeps points in tilted, mirrored and sheared camera views at any height',()=>{
  const view=new Footprint().set(ortho(5,-40))
  assert.ok(view.intersectsBox(7,-40,15,-38))
  assert.ok(!view.intersectsBox(9,-40,15,-38))
  assert.ok(view.intersectsCircle(10,-40,2))
  assert.ok(!view.intersectsCircle(10,-40,1))
  for(const pitch of [-1.34,-.5,0,.37,1.52])for(const roll of [0,.15,Math.PI]){
    const camera=new PerspectiveCamera(65,1.9,.079,1700)
    camera.position.set(5247,14,-6321)
    camera.rotation.set(pitch,1.4,roll,'YXZ')
    camera.updateMatrixWorld()
    inclineLens(camera,.11,-.18)
    const matrix=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    view.set(new Frustum().setFromProjectionMatrix(matrix))
    for(const x of [-1,0,1])for(const y of [-1,0,1])for(const z of [-1,.85,1]){
      const p=new Vector3(x,y,z).unproject(camera)
      assert.ok(view.intersectsCircle(p.x,p.z,0))
      assert.ok(view.intersectsBox(p.x,p.z,p.x,p.z))
    }
    assert.ok(!view.intersectsCircle(13000,0,1))
  }
})

function fixture(t){
  t.mock.method(TextureLoader.prototype,'load',(_,ready)=>{
    const texture=new Texture({width:2})
    ready(texture)
    return texture
  })
  const scene=new Scene()
  const grove=new Grove(scene,{gain:{value:1}},{image:{width:2}})
  const terrain={q:2,queue:[],surface:{userData:{}},active:new Map()}
  function load(canopy){
    terrain.surface.userData.canopy=canopy
    terrain.queue.push({})
    grove.update(terrain,{x:0,z:0})
    scene.updateMatrixWorld()
  }
  return {grove,load,terrain}
}
const row=(x,z,i=0)=>[x,z,4,10,i,x*.1,0x825c52+x+z,1+x*.003]
function record(mesh,index){
  const m=mesh.instanceMatrix.array,c=mesh.instanceColor.array
  return [...m.slice(index*16,index*16+16),...c.slice(index*3,index*3+3),mesh.geometry.attributes.rootScale.getX(index)]
}

test('Mirror and street compact complete tree records independently and skip unchanged uploads',t=>{
  const {grove,load,terrain}=fixture(t)
  const rows=[row(-31,-22),row(29,-22),row(-30,-21),row(30,-21)]
  load(rows)
  const mesh=grove.groups[0],source=rows.map((_,i)=>record(mesh,i))
  const look=(x,indexes)=>{
    assert.equal(mesh.intersectsFrustum(ortho(x,-21)),!!indexes.length)
    assert.equal(mesh.count,indexes.length)
    indexes.forEach((v,i)=>assert.deepEqual(record(mesh,i),source[v]))
  }
  look(30,[1,3])
  const version=mesh.instanceMatrix.version
  grove.update(terrain,{x:0,z:0})
  look(30,[1,3])
  assert.equal(mesh.instanceMatrix.version,version)
  look(0,[])
  look(-30,[0,2])
  look(30,[1,3])
  assert.equal(grove.visibleCount,4)
  mesh.position.x=1;mesh.updateMatrixWorld()
  look(0,[0,1,2,3])
  mesh.position.x=0;mesh.updateMatrixWorld()
  load([])
  look(30,[])
  load(rows)
  look(-30,[0,2])
})

test('Growing or reusing a tree pool after culling retains each original transform, colour and trunk scale',t=>{
  const {grove,load}=fixture(t)
  const rows=Array.from({length:203},(_,i)=>row(i%2?-28:28,i*.01,5))
  load(rows.slice(0,18))
  grove.groups[5].intersectsFrustum(ortho(-28,0))
  load(rows)
  const mesh=grove.groups[5]
  assert.equal(mesh.count,203)
  const reference=rows.map((_,i)=>record(mesh,i))
  for(const x of [-28,28,-28]){
    assert.ok(mesh.intersectsFrustum(ortho(x,0)))
    assert.equal(mesh.count,x===28?102:101)
    for(let i=0;i<mesh.count;i++)assert.deepEqual(record(mesh,i),reference[2*i+(x<0?1:0)])
  }
  mesh.castShadow=true
  assert.ok(mesh.intersectsFrustum(ortho(0,0)))
  assert.equal(mesh.count,rows.length)
  mesh.castShadow=false
  load([row(0,0,5)])
  assert.ok(mesh.intersectsFrustum(ortho(4,0,2)),'the crown can overlap the view while its trunk is outside')
  assert.equal(mesh.count,1)
})
