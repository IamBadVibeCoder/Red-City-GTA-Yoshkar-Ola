import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {park,stage,stageSteps,deck,stageStairs} from '../src/geo/water-tower.js'
import {internatFrame} from '../src/geo/internat.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {HorizonBatch} from '../src/render/horizon-roofs.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Семёновка · городские дорожки и обход всех сторон башни',()=>{
  const segments=w.segments.filter(k=>k.r.waterTower)
  assert.equal(segments.length,51)
  assert.equal(w.osmSegmentCount,93223)
  assert.equal(segments[0].id,w.osmSegmentCount)
  assert.equal(w.benches.filter(b=>b.waterTower).length,12)
  assert.equal(w.sites.civicLamps.filter(b=>b.waterTower).length,19)
  assert.equal(w.sites.waterTower.trees.length,48)
  assert.ok(w.blocked(park.x,park.z,.32))
  const f=new Fixtures(w)
  f.refresh(park)
  trackWood(w,park)
  const visited=new Set([segments[0].a])
  for(const node of visited)for(const s of node.links){
    if(!s.r.waterTower)continue
    visited.add(s.a)
    visited.add(s.b)
  }
  for(const s of segments){
    assert.ok(visited.has(s.a)&&visited.has(s.b))
    assert.ok(!s.r.drive)
    for(let d=0;d<s.len;d+=.22){
      const x=s.a.x+d*s.dx,z=s.a.z+d*s.dz
      assert.ok(!w.blocked(x,z,.41)&&!f.at(x,z,.41),'дорожка '+s.id)
    }
  }
})

test('Семёновка · открытая лестница и проход под двускатной крышей эстрады',()=>{
  const f=new Fixtures(w)
  f.refresh(stage)
  trackWood(w,stage)
  for(const u of [-.57,0,.57]){
    let prev=deck.height
    for(let j=0;j<=60;j++){
      const {x,z}=stageSteps.at(u,j*(stageStairs.depth+.21)/60)
      const h=w.floor(x,z)
      assert.ok(h<=prev+.001&&h>=prev-.157)
      assert.ok(!w.blocked(x,z,.33)&&!f.at(x,z,.33))
      prev=h
    }
    assert.equal(prev,0)
    const p=stage.at(u*5,deck.depth*.5)
    assert.equal(w.floor(p.x,p.z),deck.height)
    assert.ok(!w.blocked(p.x,p.z,.374))
  }
})

test('Турники · свободное место между опорами и спереди с учётом всех деревьев',()=>{
  const f=new Fixtures(w),list=w.sites.pullUps
  assert.ok(list.length>=78)
  assert.equal(new Set(list.map(p=>p.id)).size,list.length)
  for(const p of list){
    f.refresh(p)
    trackWood(w,p)
    const {x,z,yaw,clearance:c}=p
    assert.equal(p.height,2.251)
    for(const d of [c.side,0,-c.side])for(let i=0;i<20;i++){
      const a=i/19*(c.front+c.back)-c.back
      const u=x+d*Math.cos(yaw)-a*Math.sin(yaw),v=z+d*Math.sin(yaw)+a*Math.cos(yaw)
      assert.ok(!w.blocked(u,v,.29)&&!f.at(u,v,.29),'турник '+p.id)
    }
  }
})

test('Интернатская, 5А · девять дворовых входов и 27 мест вдоль внутренних проездов',()=>{
  const f=new Fixtures(w)
  f.refresh(internatFrame)
  trackWood(w,internatFrame)
  const doors=w.doors.filter(d=>d.b.addr==='Интернатская улица, 5А'&&d.theme==='residential')
  assert.deepEqual(doors.map(d=>d.id),[6608,6609,6610,6750,7564,7565,7854,7855,7856])
  assert.deepEqual(doors.map(d=>d.porch.stairNo).sort(),[1,2,3,4,5,6,7,8,9])
  for(const d of doors){
    assert.ok(d.porch.estimated&&!d.porch.ref&&w.layers.doors.at(d.x,d.z).includes(d))
    for(let t=0;t<=3;t+=.2){
      const x=d.x+t*d.nx,z=d.z+t*d.nz
      assert.ok(!w.blocked(x,z,.402)&&!f.at(x,z,.402),'дверь '+d.id)
    }
  }
  const slots=w.parking.slice(7998,8025)
  assert.equal(slots.length,27)
  for(const p of slots){
    const c=Math.cos(p.yaw),s=Math.sin(p.yaw)
    for(const u of [-.91,.91])for(const v of [-2.29,0,2.29]){
      const x=p.x+u*c+v*s,z=p.z+u*s-v*c
      assert.ok(!w.blocked(x,z,.157,0,true)&&!f.at(x,z,.157))
      assert.ok(w.parkingLane(x,z))
    }
    const lane=w.nearest(p.x+2.32*s,p.z-2.32*c,9)
    assert.ok([47394,47396,47397].includes(lane?.s.id))
  }
})

test('Семёновка · башня и три жилых крыла проходят бюджет ближнего и дальних планов',()=>{
  for(const id of [20248,20249,23430,30589])for(const mode of [true,false,'far']){
    const b=w.buildings[id],g=new District(w)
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
    assert.ok(h>=b.h-.48&&h<b.h+3)
    assert.ok(tri>10&&tri<(mode==='far'?125:mode?11500:7200))
  }
})
