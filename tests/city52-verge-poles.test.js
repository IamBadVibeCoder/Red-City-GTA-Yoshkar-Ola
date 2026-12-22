import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {w} from '../tools/city41/access-core.mjs'
import {Fixtures} from '../src/destruction.js'
import {FixtureView} from '../src/render/fixtures.js'
import {trackWood} from '../src/geo/wood.js'

const focus={x:3350,z:1753}
test('Уличные опоры вне асфальта и поворотов. Ряды не пересекаются со стенами, заборами и деревьями',()=>{
  const f=new Fixtures(w)
  f.refresh(focus)
  trackWood(w,focus)
  const poles=[...f.objects.values()].filter(o=>o.vergePole)
  assert.equal(poles.length,17)
  for(const p of poles){
    const road=w.nearest(p.x,p.z,10)
    assert.ok(road.d-road.s.r.width*.5>1.17,p.id)
    assert.ok(!w.structural(p.x,p.z,.41)&&!w.trunks.hit(p.x,p.z,.55,0),p.id)
    const facing=(road.x-p.x)*p.sin-(road.z-p.z)*p.cos
    assert.ok(facing>4.5,p.id)
    for(const panel of w.layers.plotFence.around(p.x,p.z,3)){
      const dx=p.x-panel.x,dz=p.z-panel.z,c=Math.cos(panel.angle),s=Math.sin(panel.angle)
      const d=Math.hypot(Math.max(0,Math.abs(c*dx+s*dz)-panel.width/2),-s*dx+c*dz)
      assert.ok(d>.52,p.id+' '+d)
    }
  }
})
test('Свисающие провода обрываются при сносе опоры, повреждение остаётся после повторной загрузки',()=>{
  const f=new Fixtures(w)
  f.refresh(focus)
  const view=new FixtureView(new Scene())
  for(const other of [view.plots,view.chains,view.stops])other.update=()=>{}
  const lines=view.crossWires.mesh
  const verify=(spans)=>{
    view.update(f,.8)
    assert.equal(view.meshes.concrete.count,9)
    const lit=view.meshes.concreteLit
    assert.equal(lit.count,8)
    // The felled post stays on the ground, only its spans disappear.
    let upright=0
    for(let i=0;i<lit.count;i++)if(lit.instanceMatrix.array[i*16+5]>.95)upright++
    assert.equal(upright,spans===15?8:7)
    assert.equal(lines.count,spans*20)
    assert.ok(lines.instanceMatrix.array.slice(0,16*lines.count).every(Number.isFinite))
  }
  verify(15)
  const broken=[...f.objects.values()].find(p=>p.vergePole===-5)
  f.clock=1
  assert.ok(f.damage(broken,140,{x:.1,z:1}))
  f.clock=6
  verify(13)
  f.restore(f.snapshot())
  f.refresh(focus)
  verify(13)
  f.refresh({x:0,z:0})
  view.update(f,.8)
  assert.equal(lines.count,0)
})
