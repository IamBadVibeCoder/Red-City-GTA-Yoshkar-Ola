import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World} from '../src/geo/index.js'
import {Fixtures,rayBox} from '../src/destruction.js'
import {liftHit} from '../src/lift.js'
import {FixtureView} from '../src/render/fixtures.js'
import {gated,closedArm} from '../src/life/junction.js'
import data from '../public/data/world.json' with {type:'json'}
import gates from '../src/geo/lift-gates.json' with {type:'json'}
import download from '../public/data/lift-gates.json' with {type:'json'}
const w=new World(data)
const nearby=(q,f)=>{
  f.focus=null
  f.refresh(q)
  return f.lifts.find(a=>a.osm===q.osm)
}
const tick=(f,life,n)=>{for(let k=0;k<n;k++)f.senseLifts(1/30,life)}
const carAt=(q,s)=>({variant:2,driven:true,hp:100,speed:3.74,yaw:q.angle+(s<0?Math.PI:0),
  x:q.x-s*6.5*Math.sin(q.angle),z:q.z+s*6.5*Math.cos(q.angle)})

test('Ограда только у реальных узлов автомобильной дороги. Тумбы и стрела согласованы со створом и высотой арки',()=>{
  assert.equal(w.sourceSha256,gates.source)
  assert.deepEqual(gates,download)
  assert.equal(gates.nodes.length,229)
  assert.equal(w.sites.liftGates.length,224)
  assert.equal(w.sites.liftGates.filter(q=>q.folding).length,6)
  const f=new Fixtures(w)
  for(const q of w.sites.liftGates){
    const marker=q.survey??q
    assert.ok(gates.nodes.some(([id,x,z])=>id===q.osm&&x===marker.x&&z===marker.z))
    if(q.survey){
      assert.equal(q.osm,12982913543)
      assert.ok(Math.abs(Math.hypot(marker.x-q.x,marker.z-q.z)-5)<.001)
      const n=w.nearest(q.x,q.z,20,s=>s.r.name==='улица Суворова')
      assert.ok(n.d>n.s.r.width*.5+1)
      assert.ok(w.segments[63936].liftGates.includes(q))
    }
    assert.ok(w.layers.segments.at(q.x,q.z).some(s=>s.liftGates?.includes(q)&&s.r.drive))
    const o=nearby(q,f)
    assert.equal(o.kind,'barrier')
    assert.equal(f.at(q.x,q.z,.13),o)
    assert.ok(f.lifts.length<32)
    const h=o.postH+.127+(o.tip-o.pivot)*(o.folding?.5:1)
    assert.ok(h<w.clearance(o.x,o.z,o.width*.5))
  }
})

test('Оба датчика и обе стороны всех 224 проездов. Опасная зона остаётся открытой до отъезда',()=>{
  const f=new Fixtures(w)
  for(const q of w.sites.liftGates){
    const o=nearby(q,f)
    const segment=w.layers.segments.at(q.x,q.z).find(s=>s.liftGates?.includes(q))
    for(const sign of [-1,1]){
      const car=carAt(q,sign)
      const life={world:w,cars:[car],people:[],hooks:{fixture:(...a)=>f.at(...a)}}
      const dir={x:sign*o.sin,y:0,z:-sign*o.cos}
      const from={x:car.x,y:.028+o.postH+(o.baton?-.061:0),z:car.z}
      assert.equal(o.lift,0)
      assert.ok(liftHit(o,q.x,q.z,.47))
      assert.ok(gated(life,segment))
      assert.ok(closedArm(life,car,q,car.yaw))
      assert.ok(rayBox(o,from,dir,12)<7)
      tick(f,life,12)
      assert.ok(o.armY>0&&o.armY<1)
      tick(f,life,22)
      assert.equal(o.lift,1)
      assert.ok(!liftHit(o,q.x,q.z,.993))
      // Some courtyards have an additional barrier at the far end of
      // this same segment. It has a separate sensor and can stay down.
      assert.equal(gated(life,segment),segment.liftGates.some(other=>
        q!==other&&f.at(other.x,other.z,.15)?.kind==='barrier'))
      assert.ok(!closedArm(life,car,q,car.yaw))
      assert.equal(rayBox(o,from,dir,12),Infinity)
      assert.ok(liftHit(o,o.x+o.pivot*o.cos,o.z+o.pivot*o.sin,.13))
      Object.assign(car,{x:q.x,z:q.z,driven:false,parked:true,speed:0})
      tick(f,life,130)
      assert.equal(o.lift,1)
      life.cars=[]
      life.people=[{x:q.x,z:q.z}]
      tick(f,life,130)
      assert.equal(o.lift,1)
      life.people=[]
      tick(f,life,130)
      assert.equal(o.lift,0)
      assert.equal(o.hp,38)
    }
  }
})

test('Водитель видит подъём, в том числе складную стрелу в проездах и дирижёрскую палочку',()=>{
  const f=new Fixtures(w), view=new FixtureView(new Scene())
  // Isolate gates from independent, DOM-textured batches in this Node test.
  for(const other of [view.plots,view.chains,view.crossWires,view.stops])other.update=()=>{}
  for(const id of [11327555949,1838161263,11116037416]){
    const q=w.sites.liftGates.find(g=>g.osm===id),o=nearby(q,f)
    f.objects=new Map([[o.id,o]])
    f.lifts=[o]
    const type=q.baton?'batonArm':'liftArm',life={cars:[carAt(q,1)]}
    let previous=null
    for(const n of [0,14,20]){
      tick(f,life,n)
      view.update(f,.8)
      const m=view.meshes[type]
      assert.ok(m.count>=(o.folding?2:1))
      const matrix=m.instanceMatrix.array.slice(0,m.count*16)
      assert.ok(matrix.every(Number.isFinite))
      if(previous)assert.notDeepEqual(matrix,previous)
      previous=matrix
    }
  }
})
