import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {courtSets,flowerBed} from '../src/geo/courts42.js'
import {climbGeometry} from '../src/geo/climb-geometry.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {Fixtures} from '../src/destruction.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),f=new Fixtures(w),game={world:w,fixtures:f}
const all=w.sites.courts42
const count=k=>courtSets.reduce((n,a)=>n+a[k].length,0)
const at=p=>'у '+Math.round(p.x)+', '+Math.round(p.z)

test('Оборудование дворов добавляется поверх исходных площадок, все позиции уникальны',()=>{
  const items=w.sites.recreation.filter(p=>p.court)
  assert.equal(items.length,count('rows'))
  for(const key of ['beds','benches','rails'])assert.equal(all[key].length,count(key))
  const points=[...items,...all.beds,...all.benches,...all.rails]
  assert.equal(new Set(points.map(p=>p.x+','+p.z)).size,points.length)
  for(const p of points){
    assert.ok(!w.onTurnPad(p.x,p.z,.12),at(p))
    assert.ok(!w.rail(p.x,p.z,.12),at(p))
    assert.ok(!w.parkingLane(p.x,p.z,.12),at(p))
    assert.ok(!w.steps(p.x,p.z),at(p))
  }
})

test('Высота клумбы действует только внутри бордюра, звук меняется на траву',()=>{
  for(const p of all.beds){
    assert.equal(flowerBed(w,p.x,p.z),p)
    assert.equal(w.floor(p.x,p.z),.134,at(p))
    assert.equal(shoeSurface(game,{ground:.134},p.x,p.z),'grass')
    for(const k of [-1,1]){
      const d=(p.depth*.5+.03)*k
      assert.notEqual(flowerBed(w,p.x-p.s*d,p.z+p.c*d),p)
    }
  }
})

test('Скамейки и оградки загружаются у самих домов, ширина коллизий совпадает с видимыми секциями',()=>{
  const ids=new Set()
  for(const [list,kind] of [[all.rails,'edging'],[all.benches,'bench']])for(const p of list){
    f.refresh(p)
    const o=f.at(p.x,p.z,.05)
    assert.equal(o?.kind,kind,at(p))
    assert.ok(!ids.has(o.id))
    ids.add(o.id)
    if(kind==='bench')continue
    assert.ok(o.width>0&&o.width<=2.46)
    const panel=climbGeometry(game,p.x,p.z,.44).find(q=>q.fixture===o)
    assert.ok(panel,at(p))
    assert.equal(panel.top-panel.base,.65)
    const d=o.width*.5
    assert.ok(panel.contains(p.x+(d-.08)*o.cos,p.z+(d-.08)*o.sin,0))
    assert.ok(!panel.contains(p.x+(d+.08)*o.cos,p.z+(d+.08)*o.sin,0))
  }
})

test('Разрушенная секция не мешает проходу после восстановления сохранения',()=>{
  const p=all.rails[0]
  f.refresh(p)
  const o=f.at(p.x,p.z,.02)
  assert.equal(o.kind,'edging')
  assert.ok(f.damage(o,50,{x:1,z:0}))
  const fixtures=new Fixtures(w)
  fixtures.restore(JSON.parse(JSON.stringify(f.snapshot())))
  fixtures.refresh(p)
  assert.equal(fixtures.at(p.x,p.z,.02),null)
  assert.ok(!climbGeometry({world:w,fixtures},p.x,p.z,.46).some(q=>q.id===o.id))
})
