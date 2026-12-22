import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Terrain} from '../src/render/land.js'
import {Scene,Group,Mesh,BoxGeometry} from 'three'

// One millisecond for each clock read exercises the same scheduler on a
// fast development machine and on a heavily contended build server.
function setup(t){
  let tick=0
  t.mock.method(performance,'now',()=>++tick)
  const scene=new Scene(),surface=new Group()
  scene.add(surface)
  let disposed=0
  function* build(g){
    for(let i=0;i<5;i++){
      const geometry=new BoxGeometry()
      geometry.addEventListener('dispose',()=>disposed++)
      g.add(new Mesh(geometry))
      yield
    }
  }
  const terrain=Object.assign(Object.create(Terrain.prototype),{
    scene,surface,active:new Map(),queue:[],q:0,range:327,detailRadius:171,
    backdrop:{plan(){},advance(){}},wind:{gain:{value:0}},crowns:{update(){}},meadow:{update(){}},
    *blocks(i,j,detail,g){g.name=i+' '+j+' '+detail;yield* build(g)},
    *areas(p,q,r,g){g.name='ground '+p.x;yield* build(g)}
  })
  return {terrain,scene,count:()=>disposed}
}

test('Replacement geometry is invisible until the last object is ready',t=>{
  const {terrain:r,scene,count}=setup(t)
  r.queue=[{id:0,i:0,j:0,detail:false}]
  r.stream(Infinity)
  const old=r.active.get(0).mesh
  assert.equal(old.parent,scene)
  r.queue=[{id:0,i:0,j:0,detail:true}]
  r.stream(performance.now()+3)
  const next=r.pending.mesh
  assert.ok(next.children.length>0&&next.children.length<5)
  assert.equal(next.parent,null)
  assert.equal(old.parent,scene)
  assert.equal(count(),0)
  r.stream(Infinity)
  assert.equal(next.parent,scene)
  assert.equal(next.children.length,5)
  assert.equal(old.parent,null)
  assert.equal(count(),5)
  assert.equal(r.active.get(0).mesh,next)
  assert.ok(!r.pending&&!r.queue.length)
})

test('Replanning preserves work for the same building and discards obsolete resources on fast travel',t=>{
  const {terrain:r,scene,count}=setup(t)
  const p={x:64,z:64,yaw:0}
  const ground=r.surface
  r.plan(p)
  r.stream(performance.now()+2)
  assert.equal(ground.parent,scene)
  assert.equal(r.groundWork.mesh.parent,null)
  r.stream(performance.now()+6)
  assert.equal(ground.parent,null)
  assert.equal(r.surface.name,'ground 64')
  assert.equal(r.surface.parent,scene)
  const first=r.pending
  assert.ok(first.mesh.children.length)
  r.plan({...p,x:143})
  assert.equal(r.pending,first)
  assert.equal(r.queue[0].i,0)
  r.update({...p,x:3250},0,0)
  assert.equal(first.mesh.parent,null)
  assert.equal(r.surface.name,'ground 3250')
  assert.ok(count()>=first.mesh.children.length+5)
  assert.ok(!r.queue.length&&!r.pending&&!r.groundWork)
  assert.ok(!r.active.has(0))
  assert.equal(scene.children.length,r.active.size+1)
  for(const a of r.active.values())assert.equal(a.mesh.children.length,5)
})
