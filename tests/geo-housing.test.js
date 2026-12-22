import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import records from '../src/geo/housing-records.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {applyHousing} from '../src/geo/housing.js'
import {residence} from '../src/indoors/landing.js'
import {styleFor} from '../src/render/district.js'
import {District,building} from '../src/render/buildings.js'

const w=new World(data)

test('Survey rows have unique, unchanged addresses and preserve door links and footprints',()=>{
  assert.equal(records.source,data.sourceSha256)
  const seen=new Set()
  let raised=0,lowered=0
  for(const [id,address,original,levels,structure] of records.homes){
    assert.ok(!seen.has(id))
    seen.add(id)
    const b=w.buildings[id],raw=data.buildings[id]
    assert.equal(b.id,id)
    assert.equal(raw.addr,address)
    assert.equal(raw.levels,original)
    if(id===13157){
      assert.equal(address,'улица Пушкина, 24')
      assert.equal(levels,5)
      assert.deepEqual(b.volumes.map(v=>v.levels),[8,5])
      assert.equal(b.levels,8)
    }else assert.equal(b.levels,levels)
    if(id===7870){
      // Lebedeva 43. The two inner returns face the diagonal stairwells.
      assert.equal(address,'улица Лебедева, 43')
      assert.deepEqual(raw.p.slice(2,6),[3538,1300,3587.2,1306.5])
      assert.deepEqual(b.p,[...raw.p.slice(0,2),3544.2159875494103,1300.8212178673002,
        3580.022368443743,1305.5517356683806,...raw.p.slice(6)],address)
    }else if(id===13157){
      assert.deepEqual(raw.p,[-5529.1,-258.9,-5513.8,-260.6,-5519.1,-309,-5534.3,-307.4])
      assert.deepEqual(b.p,[-5543.688,-258.877,-5528.359,-260.472,-5533.424,-308.911,-5548.741,-307.329])
    }else assert.deepEqual(b.p,raw.p,address)
    assert.ok(!b.parts&&!b.spans&&!b.mirny&&!b.kirov&&!b.ruem)
    if(id===7846){
      assert.equal(address,'Пролетарская улица, 23А')
      assert.equal(b.courtPassage.index,1)
      assert.equal(b.groundWings.length,1)
      assert.equal(b.upperVias.length,1)
      const [wall]=b.groundWings,[arch]=b.upperVias
      assert.equal(wall.h,3.08)
      assert.equal(arch.base,wall.h)
      assert.equal(arch.h,b.h)
      assert.equal(wall.p.length,raw.p.length)
      assert.deepEqual(wall.p.slice(0,2),raw.p.slice(0,2))
      assert.deepEqual(wall.p.slice(6),raw.p.slice(6))
      assert.notDeepEqual(wall.p.slice(2,6),raw.p.slice(2,6))
    }else assert.ok(!b.groundWings)
    if(levels!==original){
      if(levels>original)raised++
      else lowered++
      assert.equal(b.h,({1:3.7,2:6.8,3:9.9,5:16.1})[levels])
      for(const d of b.doors){
        assert.equal(w.doors[d.id],d)
        assert.equal(d.b,b)
        if(d.theme==='residential')assert.equal(residence(d).levels,levels)
      }
    }else assert.equal(b.h,id===13157?25.3:raw.h)
    if(structure){
      assert.ok(!raw.material&&!raw.structure)
      assert.equal(b.structure,structure)
      assert.equal(styleFor(b).panel,structure==='panel')
    }
  }
  assert.deepEqual([raised,lowered],[63,70])
})

test('Floor changes reach exterior, stairs and vertical collision at both higher and lower houses',()=>{
  for(const [id,door,levels,height] of [[448,3564,5,16.1],[4902,5296,2,6.8],[13408,6321,3,9.9]]){
    const b=w.buildings[id]
    assert.equal(w.doors[door].b,b)
    assert.equal(residence(w.doors[door],{floor:27}).floor,levels)
    assert.ok(w.solid(b.x,height-.1,b.z))
    assert.ok(!w.solid(b.x,height+.1,b.z))
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.get('district').pos.length)
      for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
    }
  }
  assert.equal(styleFor(w.buildings[448]).tile,2)
  assert.equal(w.buildings[418].addr,w.buildings[1183].addr)
  assert.equal(w.buildings[418].levels,3)
  assert.equal(w.buildings[1183].levels,5)
  assert.equal(w.buildings[21042].levels,3)
  assert.equal(w.buildings[21041].levels,14)
})

test('Skip another extract, address, measured height, custom passage or existing material',()=>{
  const original=data.buildings[448]
  function apply(change,sourceSha256=records.source){
    const b={...original,...change}
    applyHousing({buildings:{448:b},sourceSha256})
    return b
  }
  assert.deepEqual(apply({},'other'),original)
  for(const patch of [{addr:'другой дом'},{parts:[{}]},{spans:[{}]},{groundWings:[{}]},{levels:4}])
    assert.deepEqual(apply(patch),{...original,...patch})
  const measured=apply({h:14.2,structure:'brick'})
  assert.deepEqual(measured,{...original,h:14.2,structure:'brick'})
})
