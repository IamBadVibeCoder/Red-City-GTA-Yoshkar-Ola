import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {directory,targetFor} from '../src/geo/places.js'
import {entranceFrame} from '../src/geo/civic-square.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {writer,roundBasin,cascade,landingDepth} from '../src/geo/chavayn.js'
import {chavaynAlley} from '../src/render/boulevard.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),entries=directory(w)

test('Оба подхода к суши-бару выводят на общую площадку, без входа с тротуара через парапет',()=>{
  const d=w.doors[340],f=entranceFrame(d)
  const spot=targetFor(w,entries.find(t=>t.door===d),d)
  assert.equal(d.sideStairs.length,2)
  assert.equal(w.floor(spot.x,spot.z),.984)
  assert.ok(approachPath(w,d))
  for(const off of [1.34,1.74,2]){
    const p=f.at(0,off)
    assert.equal(w.floor(p.x,p.z),.984)
    assert.equal(w.blocked(p.x,p.z,.5),false)
  }
  for(const s of d.sideStairs){
    let h=.984
    for(let i=0;i<36;i++){
      const p=s.at(0,i*.104),q=w.floor(p.x,p.z)
      assert.ok(h>=q&&h-q<.13)
      assert.ok(!w.blocked(p.x,p.z,.39))
      if(i<32)assert.ok(w.blocked(p.x,p.z,.42,0,true))
      h=q
    }
    assert.equal(h,0)
    const p=f.at(s.side*1.707,landingDepth)
    assert.ok(w.blocked(p.x,p.z,.31))
  }
})

test('По обеим велополосам и дорожкам проходят прохожие с запасом по сторонам',()=>{
  const fixtures=new Fixtures(w),site=w.sites.chavaynAlley
  const walks=[11735,11736,11737,11738,11739,11740,11821,11822,11823,11824,11825,11826,
    65849,69033,69036,81193,92906,92907,92908,92909,92910,92911,92912]
  assert.equal(site.cycle.length,25)
  let count=0
  for(const s of [...site.cycle,...walks.map(i=>w.segments[i])]){
    for(let t=0;t<s.len;t+=.25)for(const off of [0,.28,-.28]){
      const p=along(s,t,off)
      if(!off&&t%24===0){
        fixtures.refresh(p)
        trackWood(w,p)
      }
      const hit=fixtures.at(p.x,p.z,.337)
      if(hit||w.blocked(p.x,p.z,.337))assert.fail([s.id,t,off,hit?.id].join('/'))
      count++
    }
  }
  assert.ok(count>21500)
  for(const p of [writer,roundBasin,cascade])assert.ok(w.blocked(p.x,p.z,.24))
  for(const p of site.benches){
    fixtures.refresh(p)
    assert.equal(fixtures.at(p.x,p.z,.18)?.kind,'bench')
  }
})

test('У восьмигранных павильонов Чавайна есть двери, купола и корректный радиус у макушки',()=>{
  const all=w.buildings.filter(b=>b.octagonal)
  assert.equal(all.length,8)
  for(const b of all){
    assert.equal(b.p.length,16)
    assert.ok(approachPath(w,b.doors[0]))
    assert.ok(w.solid(b.x,4.87,b.z))
    assert.ok(!w.solid(b.x+.97,4.86,b.z))
    assert.ok(!w.solid(b.x,5.51,b.z))
  }
  assert.equal(w.chavayn.length,5)
  for(const [i,t] of w.chavayn.entries()){
    const d=w.doors[7568+i]
    assert.equal(d.tenants[0],t)
    assert.ok(approachPath(w,d))
  }
})

test('Проверка геометрии семи угловых фасадов, киосков и бульвара на двух дистанциях',()=>{
  const corners=w.buildings.filter(b=>b.chavaynCorner)
  assert.equal(corners.length,7)
  for(const near of [false,true]){
    const g=new District(w)
    chavaynAlley(g,420,-100,()=>true,near)
    for(const b of [...corners,...w.buildings.filter(b=>b.octagonal)])building(g,b,near)
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(n=>Number.isFinite(n)&&Math.abs(n)<730)&&batch.tex.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
    }
    if(near){
      const names=g.signs.map(s=>s[0])
      assert.ok(names.includes('ГОСУДАРЕВЫ ПЕКАРНИ'))
      assert.ok(names.includes('САБДЖОЙ'))
      assert.ok(names.includes('ИНЬ'))
      assert.ok(names.includes('ЧАВАЙН'))
    }
  }
})
