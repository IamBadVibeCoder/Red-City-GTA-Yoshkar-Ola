import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene} from 'three'
import {World,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {parkPoint,avenue,treeOfLife,plaques,bollards,displays,memoryWalls} from '../src/geo/park.js'
import {spruceRows,recreationClearance} from '../src/geo/recreation.js'
import {landmarks} from '../src/render/landmarks.js'
import {District} from '../src/render/buildings.js'
import {parkPaving} from '../src/render/gardens.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('The three central park landmarks remain reachable from the directory',()=>{
  const entries=directory(w)
  for(const [name,q] of [
    ['Монумент воинской славы',avenue],['Древо жизни',treeOfLife],['Вечный огонь',parkPoint(avenue.len,0)]
  ]){
    const row=search(entries,name,q)[0]
    assert.ok(row)
    assert.ok(dist(q,row.point)<.12)
    const p=targetFor(w,row,q)
    assert.ok(!w.blocked(p.x,p.z,.47))
    assert.ok(dist(p,q)<4)
    assert.ok(w.blocked(q.x,q.z,.23))
  }
})

test('Frames, walls, memorial stones, the flame and the upper shaft obstruct at different heights',()=>{
  for(const [u,d,x,v] of [...bollards,...memoryWalls.map(a=>[...a[1],...a[2]])]){
    const p=parkPoint((u+x)*.5,(d+v)*.5)
    assert.ok(w.solid(p.x,.36,p.z))
    assert.ok(!w.solid(p.x,4.21,p.z))
  }
  assert.equal(plaques.length,20)
  for(const [u,d] of [...plaques,...displays]){
    const p=parkPoint(u,d)
    assert.ok(w.blocked(p.x,p.z,.34))
  }
  const fire=parkPoint(avenue.len,0)
  assert.ok(w.solid(fire.x,.24,fire.z))
  assert.ok(!w.solid(fire.x,.97,fire.z))
  assert.ok(w.solid(avenue.x,17,avenue.z))
  assert.ok(!w.solid(avenue.x,26.8,avenue.z))
  for(let u=3;u<150;u+=.28){
    const d=Math.abs(u-avenue.len)
    const q=parkPoint(u,d<4.2?3.76:0)
    assert.ok(!w.blocked(q.x,q.z,.76),'walk blocked at '+u)
    assert.ok(recreationClearance(w,q.x,q.z,.15))
  }
  assert.equal(spruceRows.length,16)
  for(const p of spruceRows){
    assert.ok(!w.structural(p.x,p.z,1.26))
    assert.ok(recreationClearance(w,p.x,p.z,.12))
  }
})

test('Park models load and unload, the flame advances in game time and the cenotaph remains visible at distance',()=>{
  const scene=new Scene(),m=landmarks(scene,w)
  const p=parkPoint(150,0)
  m.update(p,931,3.8)
  const flame=scene.getObjectByName('Вечный огонь')
  assert.ok(flame)
  assert.equal(flame.material.uniforms.uTime.value,3.8)
  for(const name of ['Монумент Воинской Славы','Аллея Героев','Древо жизни']){
    const grp=scene.getObjectByName(name)
    assert.ok(grp?.children.length)
    grp.traverse(o=>{
      if(!o.isMesh)return
      const {geometry:g}=o
      assert.ok(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    })
  }
  m.update(p,931,4.72)
  assert.equal(flame.material.uniforms.uTime.value,4.72)
  m.update(parkPoint(-785,0),931,5.46)
  assert.ok(!scene.getObjectByName('Вечный огонь'))
  assert.ok(scene.getObjectByName('Монумент Воинской Славы · вдали'))
  m.dispose()
  const g=new District(w)
  parkPaving(g,()=>true)
  for(const batch of g.batches.values()){
    assert.ok(batch.pos.every(Number.isFinite))
    assert.ok(batch.idx.every(i=>i*3<batch.pos.length))
  }
})

test('Fairground entrances guide the player to the outside of rides and keep paths available for walking',async()=>{
  const {rides,ridePaths,parkBoards,rideClearance}=await import('../src/geo/rides.js')
  const entries=directory(w)
  for(const p of rides){
    assert.equal(w.blocked(p.x,p.z,.32),p.key!=='ropes')
    assert.ok(rideClearance(p.x,p.z,.34))
    if(p.ref){
      const entry=entries.find(e=>e.point===p)
      assert.ok(entry)
      const q=targetFor(w,entry,p)
      assert.ok(!w.blocked(q.x,q.z,.49))
      assert.ok(dist(q,p)>p.B+.5&&dist(q,p)<p.B+2,p.name)
    }
  }
  for(const [x,z,u,v] of ridePaths)for(let i=0;i<=10;i++)assert.ok(rideClearance(x+(u-x)*i/10,z+(v-z)*i/10,.25))
  for(const q of parkBoards){
    assert.ok(w.blocked(q.x,q.z,.3))
    assert.ok(!w.blocked(q.x-Math.sin(q.ang)*1.3,q.z+Math.cos(q.ang)*1.3,.32))
  }
  const scene=new Scene(),m=landmarks(scene,w)
  m.update({x:84,z:-303},774,0)
  for(const label of ['Карусели','Детский городок','Схема ЦПКиО']){
    const grp=scene.getObjectByName(label)
    assert.ok(grp?.children.length,label)
    grp.traverse(o=>{
      if(!o.isMesh)return
      const {geometry:g}=o
      assert.ok(g.index.array.every(v=>v>=0&&v<g.attributes.position.count))
      for(const a of Object.values(g.attributes))assert.ok(a.array.every(Number.isFinite))
    })
  }
  m.dispose()
})

import {threshold,colonnade} from '../src/geo/park-gate.js'
import {clubAt,fountains} from '../src/geo/victory-park.js'
import {waterJets,fountainSeason} from '../src/render/fountains.js'
test('The gate is a colonnade above three paths rather than a solid building',()=>{
  const b=w.buildings[10367]
  assert.equal(b.groundWings.length,10)
  for(const [u,d] of colonnade){
    const p=threshold(u,d)
    assert.ok(w.blocked(p.x,p.z,.24))
    assert.ok(w.solid(p.x,2,p.z))
  }
  for(const u of [-3.65,0,3.8])for(let i=-30;i<=30;i++){
    const p=threshold(u,i/10)
    assert.ok(!w.blocked(p.x,p.z,.41))
    assert.ok(!w.solid(p.x,2.4,p.z))
    if(i===0)assert.ok(w.solid(p.x,8.1,p.z))
  }
  for(const id of [11731,22580,22581,22582,51374,51375,51376,51377,51378,51379,51380,51381,65827]){
    const s=w.segments[id]
    for(let d=0;d<s.len;d+=.135)assert.ok(!w.blocked(s.a.x+d*s.dx,s.a.z+d*s.dz,.37),'s'+id+' at '+d)
  }
})
test('The palace portico and the gift shop are accessible, leaving the pools on either side of the main path',()=>{
  const gift=w.doors.find(d=>d.osm===13062833261)
  assert.equal(gift.b.id,5722)
  assert.ok(gift.tenants.some(t=>t.name==='Весёлая затея'))
  for(const d of [gift,w.doors[2096]]){
    const q=d.stairs.at(0,.82)
    assert.ok(!w.blocked(q.x,q.z,.51))
    assert.ok(Math.abs(d.stairs.height-w.floor(q.x,q.z))<.001)
  }
  for(const f of fountains)assert.ok(w.blocked(f.x,f.z,.32))
  for(let i=7;i<296;i++){
    const p=clubAt(0,i/10)
    assert.ok(!w.blocked(p.x,p.z,.43))
  }
})
test('Fountain season follows game date even after returning to an autumn save',()=>{
  const group=new Scene(),f=waterJets(group,[[0,0,1.3,1.6]],16)
  assert.ok(!fountainSeason(0))
  assert.ok(fountainSeason(364))
  assert.ok(!fountainSeason(365))
  f(810,0,null,1,0)
  assert.equal(group.children.length,0)
  f(810,0,null,1,231)
  assert.equal(group.children.length,1)
  const p=group.children[0]
  assert.ok(p.visible)
  assert.ok(p.geometry.attributes.position.array.every(Number.isFinite))
  f(811,.12,null,1,0)
  assert.equal(p.visible,false)
  f(811,.12,null,1,231)
  assert.equal(group.children.length,1)
  assert.ok(p.visible)
})
