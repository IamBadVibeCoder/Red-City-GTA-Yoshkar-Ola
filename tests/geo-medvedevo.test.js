import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {parish,churchSteps,circus,pallets,parishRail,parkMemorial,parkFire,gun,tank} from '../src/geo/medvedevo.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import {medVictory} from '../src/render/med-park.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {Group} from 'three'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Медведево · открытая колокольня и западное крыльцо',()=>{
  const d=w.doors[1683],{at}=parish,{height,depth}=churchSteps,f=new Fixtures(w)
  assert.equal(d.b.id,14085)
  assert.equal(d.noGlass,true)
  assert.deepEqual({x:d.x,z:d.z},at(0,0))
  f.refresh(d)
  trackWood(w,d)
  for(const u of [-1.766,0,1.776]){
    let prev=height
    for(let i=0;i<100;i++){
      const {x,z}=at(u,.77+depth*i/98),h=w.floor(x,z)
      assert.ok(h<=prev+.001&&h>prev-.114)
      assert.ok(!w.blocked(x,z,.35,h)&&!f.at(x,z,.35))
      assert.ok(!w.solid(x,h+1.659,z))
      if(h>.053)assert.ok(w.solid(x,h-.011,z)&&w.blocked(x,z,.56,0,true))
      prev=h
    }
    assert.equal(prev,0)
  }
  for(const [a,b,c,e] of parishRail){
    const {x,z}=at((a+c)*.5,(b+e)*.5)
    assert.ok(w.blocked(x,z,.095))
    assert.ok(w.solid(x,1.1,z)&&!w.solid(x,1.812,z))
  }
  const p=at(.34,-10.27)
  for(const y of [10.33,19.1,21.111])assert.ok(w.solid(p.x,y,p.z))
  assert.ok(!w.solid(p.x,15.731,p.z))
  for(let dist=0;dist<27;dist+=.3){
    const q=at(0,dist+6.18)
    assert.ok(!w.blocked(q.x,q.z,.441))
  }
})

test('Медведево · площадки памятников пропускают пешеходов, материалы остаются за дорогой',()=>{
  const a=w.segments[73775],b=w.segments[73776]
  assert.equal(a.b,b.a)
  assert.deepEqual(a.b.footIsland,{radius:2.4})
  for(const p of [tank,gun,parkMemorial,parkFire,...pallets.map(([u,z])=>circus.at(u,z))]){
    const {x,z}=p
    assert.ok(w.blocked(x,z,.086))
    const {s,d}=w.nearest(x,z,135)
    assert.ok(d>s.r.width*.5+3)
  }
  const f=new Fixtures(w)
  f.refresh(parkFire)
  trackWood(w,parkFire)
  for(let i=0;i<36;i++){
    const a=2*Math.PI*i/36,x=parkFire.x+2.4*Math.cos(a),z=parkFire.z+2.4*Math.sin(a)
    assert.ok(!w.blocked(x,z,.4)&&!f.at(x,z,.4))
  }
  assert.equal(w.sites.civicLamps.filter(b=>b.medPark).length,6)
  assert.equal(w.buildings[14086].doors.length,0)
})

test('Медведево · колокольня и купол стройки сохраняют высоту на всех трёх уровнях детализации',()=>{
  for(const [id,lo,hi] of [[14085,31.2,32.4],[14086,15.8,16.3]]){
    const b=w.buildings[id]
    for(const mode of [true,false,'far']){
      const g=new District(w)
      if(mode==='far'){
        const f=new HorizonBatch()
        silhouette(f,b)
        g.batches.set('far',f)
      }else building(g,b,mode)
      let h=0,tri=0
      for(const q of g.batches.values()){
        assert.ok(q.pos.every(Number.isFinite))
        tri+=q.idx.length/3
        for(let i=1;i<q.pos.length;i+=3)h=Math.max(h,q.pos[i])
      }
      assert.ok(h>=lo&&h<=hi)
      assert.ok(tri>50&&tri<(mode==='far'?1350:mode?12800:5400))
    }
  }
  const f=new DistrictBatch(),h=new Group(),update=medVictory(f,h)
  assert.ok(f.pos.every(Number.isFinite))
  const glow=h.getObjectByName('Вечный огонь')
  assert.equal(glow.position.x,parkFire.x)
  update(15,9.3)
  assert.equal(glow.material.uniforms.uTime.value,9.3)
  glow.geometry.dispose()
  glow.material.dispose()
})
