import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {theatreFrame,theatreTop} from '../src/geo/patriarchal.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {forestTile} from '../src/geo/wood.js'
import {theatre,distantTheatre} from '../src/render/puppet-castle.js'
import {market,distantMarket} from '../src/render/market-flank.js'
import {cityInscription} from '../src/render/river-margin.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Царьградский и Брюгге · восемь независимых входов, общие пролёты и открытые выходы',()=>{
  const keys=[1603,7566,7567,2497,2498,2499,2500,2501]
  assert.deepEqual(w.buildings[13300].doors.map(d=>d.id),keys.slice(0,3))
  assert.equal(w.doors[7566].tenants[0].name,'Кофевилль')
  assert.equal(w.doors[7567].tenants[0].name,'Пол-неба')
  assert.equal(w.doors[1451].tenants.filter(t=>t.name==='Пол-неба').length,1)
  for(const id of keys){
    const d=w.doors[id]
    if(d.lyceum)assert.ok(d.extra&&d.estimated)
    if(id===7566||id===7567)assert.equal(d.source,'osm')
    let previous=0
    for(let i=40;i>=7;i--){
      const x=d.x+d.nx*i*.1,z=d.z+d.nz*i*.1
      const h=w.floor(x,z)
      assert.ok(h>=previous-.001&&h<=previous+(previous===0?.125:.051),id)
      assert.ok(!w.blocked(x,z,.41),id)
      previous=h
    }
    assert.equal(previous,d.lyceum?.867:.582)
    const walk=approachPath(w,d)
    assert.ok(walk?.path.length>=2,id)
    for(let i=1;i<walk.path.length;i++)
      assert.equal(clearPath(w,walk.path[i-1],walk.path[i],.369),true,id)
  }
})
test('Царьградский, 37 · четырём входам не мешают внешние опоры и козырьки',()=>{
  for(const id of [2088,2089,2091,2092]){
    const d=w.doors[id],x=d.x+d.nx,z=d.z+d.nz
    assert.ok(d.noGlass)
    assert.ok(approachPath(w,d)?.path.length>=2)
    assert.ok(!w.blocked(x,z,.47))
    assert.ok(!w.solid(x,2.38,z))
    assert.ok(w.solid(x,3.126,z))
  }
})
test('Театр кукол · верхние границы башен, арки и портала',()=>{
  const b=w.buildings[29742]
  assert.ok(b.puppet)
  for(const [u,v,h] of [[0,5,3.965],[0,-5,16.794],[-15.284,-16.94,32.117],[16.875,-13.737,29.93]]){
    const {x,z}=theatreFrame.at(u,v)
    assert.ok(contains(x,z,b))
    assert.ok(Math.abs(theatreTop(x,z)-h)<.01)
    assert.ok(w.solid(x,h-.12,z))
    assert.ok(!w.solid(x,h+.12,z))
  }
})
test('Ограда площади · место для фото Барсика, скамьи без пересечений и ряды деревьев на газонах',()=>{
  for(const p of w.sites.benches)for(const l of w.sites.lamps)assert.ok(dist(p,l)>1.49)
  assert.ok(clearPath(w,{x:1117.2,z:-270.4},{x:1122.3,z:-264.4},.41))
  assert.equal(w.sites.theatreTrees.length,29)
  for(const p of w.sites.theatreTrees){
    assert.ok(w.near(p.x,p.z,1,'areas').some(a=>a.type==='grass'&&contains(p.x,p.z,a)))
    const tile=forestTile(w,Math.floor(p.x/128),Math.floor(p.z/128))
    assert.ok(tile.plants.includes(p))
    assert.ok(!w.structural(p.x,p.z,.71))
  }
})
test('Патриаршая площадь · геометрия без NaN в обоих уровнях детализации',()=>{
  for(const [fn,max] of [[theatre,16500],[distantTheatre,2150],[market,7800],[distantMarket,1250],[cityInscription,840]]){
    const b=new DistrictBatch()
    fn(b,true)
    assert.ok(b.pos.length>0&&b.pos.every(Number.isFinite),fn.name)
    assert.ok(b.idx.length/3<=max,fn.name)
  }
})
