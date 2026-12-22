import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,open,stream,dist} from '../tools/city41/access-core.mjs'
import {gamePoint,recreationClearance} from '../src/geo/recreation.js'
import {flowerBed} from '../src/geo/courts42.js'
import {flowerBeds} from '../src/render/courts42.js'
import {District} from '../src/render/buildings.js'
import survey from '../src/geo/suburb-courts42.json' with {type:'json'}

const equipment=survey.rows.map(([,x,z])=>w.sites.recreation.find(p=>p.court&&p.x===x&&p.z===z))
const objects=type=>survey[type].map(([a,b,c,d])=>{
  const [x,z]=type==='rails'?[(a+c)/2,(b+d)/2]:[a,b]
  return w.sites.courts42[type].find(p=>p.x===x&&p.z===z)
})
const beds=objects('beds'),benches=objects('benches'),rails=objects('rails')

test('Дворы пригорода · площадки не повторяют объекты OSM, бельевые стойки оставляют проход',async()=>{
  await walkers()
  assert.equal(equipment.length,24)
  assert.equal(equipment.filter(p=>p.kind==='drying').length,4)
  for(const [i,p] of equipment.entries()){
    stream(p)
    assert.equal(p.kind,survey.rows[i][0])
    assert.ok(w.layers.recreation.at(p.x,p.z).includes(p)&&recreationClearance(w,p.x,p.z))
    for(const q of w.sites.recreation){
      if(q!==p)assert.ok(dist(p,q)>3.4)
    }
    if(p.kind==='drying'){
      for(const k of [-1,1])assert.ok(!open(gamePoint(p,1.7*k,0)))
      for(const d of [-1,0,1])assert.ok(open(gamePoint(p,0,d)))
    }
  }
})

test('Уличные скамьи и оградки · все секции физически загружаются, деревья и дорожное полотно свободны',()=>{
  assert.equal(benches.length,18)
  assert.equal(rails.length,205)
  const ids=new Set()
  for(const [list,kind] of [[benches,'bench'],[rails,'edging']]){
    for(const p of list){
      stream(p)
      const fixture=fixtures.at(p.x,p.z,.05)
      assert.equal(fixture?.kind,kind)
      assert.ok(!ids.has(fixture.id))
      ids.add(fixture.id)
      if(kind==='edging'){
        assert.ok(p.width>1&&p.width<=2.45)
        assert.equal(fixture.width,p.width)
      }else{
        assert.ok(w.layers.benches.at(p.x,p.z).includes(p))
        assert.ok(!w.benches.some(q=>q!==p&&dist(p,q)<2.4))
      }
      for(let j=-4;j<=4;j++){
        const d=(p.width??1.9)*j/8,x=p.x+Math.cos(p.angle)*d,z=p.z+Math.sin(p.angle)*d
        assert.ok(!w.trunks.hit(x,z,.12,0))
        const near=w.nearest(x,z,16,s=>s.r.drive)
        if(near)assert.ok(near.d>near.s.r.width*.5+.8)
      }
    }
  }
})

test('Клумбы · ступень у бордюра проходима, обе версии каждой модели видны',async()=>{
  await walkers()
  assert.equal(beds.length,39)
  for(const p of beds){
    stream(p)
    assert.equal(flowerBed(w,p.x,p.z),p)
    assert.equal(w.floor(p.x,p.z),.134)
    assert.ok(open(p))
    for(const detail of [false,true]){
      const g=new District(w)
      flowerBeds(g,p.x,p.z,(x,z)=>p.x===x&&p.z===z,detail)
      const batch=g.use('plain')
      assert.ok(batch.idx.length>=180&&batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
    }
  }
})
