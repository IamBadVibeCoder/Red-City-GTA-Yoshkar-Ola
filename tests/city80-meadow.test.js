import test from 'node:test'
import assert from 'node:assert/strict'
import {Frustum,Matrix4,Scene,Texture,TextureLoader} from 'three'
import {Meadow} from '../src/render/meadow.js'

function field(t,tiles,radius=34){
  t.mock.method(TextureLoader.prototype,'load',(_,done)=>{
    const texture=new Texture({width:2})
    done(texture)
    return texture
  })
  const m=new Meadow(new Scene(),{}, {gain:{value:1.83}})
  m.x=m.z=0
  tiles.forEach((rows,i)=>m.cache.set(i,{rows}))
  m.collectGrass(radius)
  return m
}
const ortho=(x,z,r=3)=>new Frustum().setFromProjectionMatrix(
  new Matrix4().makeOrthographic(x-r,x+r,20,-10,-z-r,-z+r))
const blade=(x,z,i=0)=>({x,z,y:-.09,h:.26,side:.42,s:Math.sin(i),c:Math.cos(i),
  id:i%6,remote:!!(i%2),r:.4,g:.5,b:.6,leaves:i%2?7:6})
function match(mesh,rows){
  const g=mesh.geometry
  assert.equal(g.instanceCount,rows.length)
  const buffers={
    patchPosition:rows.flatMap(p=>[p.x,p.y,p.z,p.id+(p.remote?8:0)]),
    grassSize:rows.flatMap(p=>[p.side,p.h,p.c,p.s]),
    grassDye:rows.flatMap(p=>[p.r,p.g,p.b,p.leaves])
  }
  for(const [key,data] of Object.entries(buffers))
    assert.deepEqual(g.attributes[key].array.subarray(0,data.length),Float32Array.from(data))
}

test('Switching views preserves the original grass records, ordering, fade candidates and empty frames',t=>{
  const side=x=>Array.from({length:29},(_,i)=>blade(x,i*.04,i))
  const [a,b,c]=[-23,21,-24].map(side),edge=[blade(-45,0),blade(-45,0,1),blade(-54,0,1)]
  const m=field(t,[a,b,c,edge]),mesh=m.mesh
  const hit=(x,rows)=>{
    assert.equal(mesh.intersectsFrustum(ortho(x,0)),!!rows.length)
    match(mesh,rows)
  }
  hit(-23,[...a,...c])
  const version=mesh.geometry.attributes.patchPosition.version
  hit(-23,[...a,...c])
  assert.equal(mesh.geometry.attributes.patchPosition.version,version)
  hit(21,b)
  hit(0,[])
  hit(-45,[edge[1]])
  hit(-23,[...a,...c])
  mesh.position.x=12;mesh.updateMatrixWorld()
  hit(0,[...a,...b,...c,edge[1]])
  mesh.position.x=0;mesh.updateMatrixWorld()
  m.cache.clear();m.collectGrass(21)
  hit(21,[])
})

test('The edge of a strip keeps room for soil, wind and displacement by the player or car',t=>{
  const patch={...blade(4,0),h:1,side:1.4}
  const {mesh}=field(t,[[patch]])
  assert.ok(mesh.intersectsFrustum(ortho(0,0,2.4)))
  match(mesh,[patch])
  assert.ok(!mesh.intersectsFrustum(ortho(-10,0)))
})

test('Culling a dense tile cannot free budget for later patches or change the rows selected after a turn',t=>{
  const full=Array(23040).fill(blade(-10,0))
  const m=field(t,[full,[blade(10,0)]])
  assert.equal(m.mesh.intersectsFrustum(ortho(10,0)),false)
  assert.ok(m.mesh.intersectsFrustum(ortho(-10,0)))
  assert.equal(m.mesh.geometry.instanceCount,23040)
  m.cache.delete(0)
  m.collectGrass(34)
  assert.ok(m.mesh.intersectsFrustum(ortho(10,0)))
  match(m.mesh,[blade(10,0)])
})
