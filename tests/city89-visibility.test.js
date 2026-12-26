import test from 'node:test'
import assert from 'node:assert/strict'
import {DirectionalLight,Frustum,Matrix4,MeshLambertMaterial,PerspectiveCamera,Scene,Texture,TextureLoader,Vector4} from 'three'
import {collect,screen,makeCone} from '../src/render/occlusion82.js'
import {clipStatic,registerOuterFade,trackDepth} from '../src/render/frustum.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {Meadow} from '../src/render/meadow.js'
import {Grove} from '../src/render/grove.js'
import {elevation} from '../src/geo/elevation.js'

function street(t){
  t.after(()=>{screen.eye=null;screen.cones.length=0})
  const scene=new Scene(),camera=new PerspectiveCamera(65,1.9,.05,1100)
  camera.position.y=2
  camera.updateMatrixWorld()
  const f=new Frustum().setFromProjectionMatrix(new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  const terrain={scene,active:new Map()}
  collect(terrain,camera,f,{rcPlane:{value:new Vector4(0,0,elevation(0,0),429)},rcTilt:{value:new Vector4()}})
  // Three constructs its own frustum even when the camera is the same.
  const other=f.clone()
  other.planes[1].constant+=.2
  t.mock.method(TextureLoader.prototype,'load',(_,done)=>{
    const texture=new Texture({width:2})
    done(texture)
    return texture
  })
  return {scene,camera,view:f.clone(),other}
}

test('Fully faded street batches skip submission without affecting shadows or other cameras',t=>{
  const {scene,view,other}=street(t)
  const sun=new DirectionalLight(),shadow=sun.shadow.getFrustum()
  trackDepth(sun)
  shadow.copy(view)
  for(const n of [1,32]){
    const b=new DistrictBatch(),material=new MeshLambertMaterial()
    for(let i=0;i<n;i++)b.box(0x875341,i*.5,3,-150,1,6,.47)
    const wall=clipStatic(b.build(material,scene,true),.05,.05,'brick')
    assert.ok(wall.intersectsFrustum(view),'no fade shader')
    const range={value:{y:110}}
    registerOuterFade(material,range)
    assert.ok(!wall.intersectsFrustum(view))
    assert.ok(wall.intersectsFrustum(other))
    assert.ok(wall.intersectsFrustum(shadow))
    scene.overrideMaterial=material
    assert.ok(wall.intersectsFrustum(view))
    scene.overrideMaterial=null
    range.value.y=148
    assert.ok(wall.intersectsFrustum(view),'inside the rounding margin')
    range.value.y=110
    wall.position.z=60
    wall.updateMatrixWorld()
    assert.ok(wall.intersectsFrustum(view),'local geometry uses original culling')
  }
})

test('Grass masks keep every live patch, including remote blades and fract discontinuities',t=>{
  const {scene,view,other}=street(t)
  const m=new Meadow(scene,{}, {gain:{value:1.83}}),g=m.mesh.geometry
  const rows=Array.from({length:384},(_,i)=>({
    x:(i%11)*.03, y:-.09, z:-10-i*.043, h:.3, side:.38,
    s:i%7?Math.sin(i):1/5.736-1e-10,c:Math.cos(i),
    id:i%6,remote:!(i%3),r:.4,g:.5,b:.6,leaves:6
  }))
  m.x=m.z=0
  m.cache.set(0,{rows})
  m.collectGrass(21)
  for(const z of [0,-.63,-3.7,2.4,0]){
    m.visitor.value.set(0,z,21,.612)
    assert.ok(m.mesh.intersectsFrustum(view))
    const count=g.instanceCount
    assert.ok(count<m.patches.length)
    const attr=g.attributes.patchPosition,version=attr.version
    const fromGPU=new Set(Array.from({length:count},(_,i)=>attr.getZ(i)))
    for(const row of m.patches){
      const phase=Math.fround(Math.fround(row.s)*Math.fround(5.736))
      const radius=21*(row.remote?1.386:.713+.287*(phase-Math.floor(phase)))
      if(Math.hypot(row.x,row.z-z)<radius)assert.ok(fromGPU.has(Math.fround(row.z)))
    }
    m.mesh.intersectsFrustum(view)
    assert.equal(attr.version,version)
    m.visitor.value.z=27
    m.mesh.intersectsFrustum(view)
    assert.equal(g.instanceCount,m.patches.length,'quality changes wait for matching bounds')
    m.visitor.value.z=21
    m.mesh.intersectsFrustum(other)
    assert.equal(g.instanceCount,m.patches.length)
    m.mesh.intersectsFrustum(view)
    assert.equal(g.instanceCount,count)
  }
})

test('Trees keep overlapping crowns and restore the whole pool for a second view',t=>{
  const {scene,view,other}=street(t)
  const grove=new Grove(scene,{gain:{value:1}},{image:{width:2}})
  const canopy=[-6,-21,-31,-36].map(z=>[0,z,4,10,0,0,0x875341])
  const terrain={q:0,queue:[],surface:{userData:{canopy}},active:new Map()}
  grove.update(terrain,{x:0,z:0})
  const m=grove.groups[0]
  const depth=()=>Array.from({length:m.count},(_,i)=>m.instanceMatrix.array[i*16+14])
  assert.ok(m.intersectsFrustum(view))
  assert.deepEqual(depth(),[-6,-21,-31])
  screen.cones.push(makeCone(-12,-9,12,-9,-6,25))
  m.intersectsFrustum(view)
  assert.deepEqual(depth(),[-6])
  m.intersectsFrustum(other)
  assert.deepEqual(depth(),[-6,-21,-31,-36])
  screen.cones.length=0
  grove.update(terrain,{x:0,z:-5})
  m.intersectsFrustum(view)
  assert.deepEqual(depth(),[-6,-21,-31,-36])
})
