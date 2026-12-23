import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Color,Matrix4,Scene} from 'three'
import {Parked} from '../src/render/parked.js'
import {FixtureView} from '../src/render/fixtures.js'

function versions(mesh){
  return [mesh.instanceMatrix.version,mesh.instanceColor?.version]
}
function cars(mesh,rows){
  assert.equal(mesh.count,rows.length)
  assert.equal(mesh.visible,rows.length>0)
  for(const [i,c] of rows.entries()){
    const matrix=new Matrix4().makeRotationY(-c.yaw).setPosition(c.x,.015,c.z)
    assert.deepEqual(mesh.instanceMatrix.array.slice(16*i,16*i+16),new Float32Array(matrix.elements))
    assert.deepEqual(mesh.instanceColor.array.slice(3*i,3*i+3),new Float32Array(new Color(c.color).toArray()))
  }
}

test('Parking keeps slot order, near callbacks, damage and LODs across camera motion',()=>{
  const parked=new Parked(new Scene())
  const rows=[8,24,49,62,107,178].map((x,i)=>({x,z:1,yaw:i*.33,variant:0,hp:100,color:0x451237+i}))
  const [a,b,c,d,e,f]=rows
  const passes=[]
  const render=q=>{
    passes.length=0
    parked.prepare({items:rows},{x:0,z:0},q,(car,d2,local)=>passes.push([car.x,d2,local]))
  }
  render(2)
  const mid=parked.batches.get('0M'),far=parked.batches.get('0D')
  cars(mid,[b,c,d])
  cars(far,[e,f])
  const before=versions(mid)
  render(2)
  assert.deepEqual(versions(mid),before)
  assert.deepEqual(passes,rows.slice(0,4).map(r=>[r.x,r.x**2+1,r===a]))
  // Two frames without an upload. Each buffer keeps all unsent changes.
  mid.instanceColor.clearUpdateRanges()
  mid.instanceMatrix.clearUpdateRanges()
  d.yaw=.74
  render(2)
  assert.deepEqual(mid.instanceMatrix.updateRanges,[{start:32,count:16}])
  assert.equal(mid.instanceColor.version,before[1])
  c.color=0xff4002
  b.x+=.6
  render(2)
  assert.deepEqual(mid.instanceMatrix.updateRanges,[{start:0,count:48}])
  assert.deepEqual(mid.instanceColor.updateRanges,[{start:3,count:3}])
  cars(mid,[b,c,d])
  b.hp=60
  render(2)
  assert.equal(passes[1][2],true)
  cars(mid,[c,d])
  render(0)
  cars(mid,[])
  cars(far,[c,d,e])
  b.hp=100
  render(2)
  cars(mid,[b,c,d])
  cars(far,[e,f])
})

function street(...objects){
  const view=new FixtureView(new Scene())
  const fixtures={objects,world:{layers:{}},focus:{x:0,z:0},clock:1}
  return {fixtures,meshes:view.meshes,render:(night=1)=>view.update(fixtures,night)}
}
function prop(kind,x){
  return {kind,x,z:2,angle:0,sin:0,cos:1,ground:.2,hp:100}
}

test('Signals, dusk and crossing flashes preserve priority and refresh only changed attributes',()=>{
  const light={...prop('light',9),state:'green'}
  const {fixtures,meshes:{glow,standard},render}=street(light,prop('standard',2),prop('lamp',1))
  render()
  const start=versions(glow),pole=versions(standard)
  assert.equal(glow.count,3)
  render()
  assert.deepEqual(versions(glow),start)
  light.state='red'
  render(0)
  assert.equal(glow.count,1)
  assert.equal(glow.instanceMatrix.array[13],Math.fround(3.36+light.ground))
  assert.deepEqual(glow.instanceColor.array.slice(0,3),new Float32Array(new Color(0xff3732).toArray()))
  const foot={active:true,time:0,crossing:{x:0,z:1,dx:1,dz:0,ground:.3,posts:[{x:3,z:4,dir:1}]}}
  fixtures.footSignals=[foot]
  render()
  assert.equal(glow.count,4)
  assert.equal(glow.instanceMatrix.array[12],Math.fround(3-.111))
  const [matrix,paint]=versions(glow)
  foot.time=.4
  render()
  assert.equal(glow.instanceMatrix.version,matrix)
  assert.ok(glow.instanceColor.version>paint)
  foot.active=false
  render()
  assert.equal(glow.count,3)
  assert.equal(glow.instanceMatrix.array[12],light.x)
  assert.deepEqual(versions(standard),pole)
})

test('A restored cone replaces the fallen pose, broken glass clears and edging follows width and height',()=>{
  const cone=prop('cone',3),glass=prop('glass',4),edge=prop('edging',5)
  const {fixtures,meshes:m,render}=street(cone,glass,edge)
  render()
  const upright=m.cone.instanceMatrix.array.slice(0,16)
  Object.assign(cone,{hp:0,fallen:.95,direction:1.45})
  Object.assign(glass,{hp:0,fallen:.95})
  edge.width=1.55
  edge.ground=.9
  render()
  assert.equal(m.glass.visible,false)
  assert.equal(m.shards.count,12)
  assert.notDeepEqual(m.cone.instanceMatrix.array.slice(0,16),upright)
  assert.equal(m.edging.instanceMatrix.array[0],Math.fround(edge.width/2.45))
  assert.equal(m.edging.instanceMatrix.array[13],Math.fround(edge.ground+.028))
  fixtures.clock+=2
  Object.assign(cone,{hp:7,fallen:0})
  render()
  assert.equal(m.shards.visible,false)
  assert.deepEqual(m.cone.instanceMatrix.array.slice(0,16),upright)
})
