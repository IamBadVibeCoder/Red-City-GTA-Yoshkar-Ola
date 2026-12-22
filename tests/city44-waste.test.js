import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {trackWood} from '../src/geo/wood.js'
import survey from '../src/geo/waste44.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w)
const refresh=p=>{f.refresh(p);trackWood(w,p)}
test('Контейнерные площадки · все тележки видны, стоят на покрытии и не перекрывают подход',()=>{
  const sites=w.sites.waste.filter(q=>q.osm)
  assert.equal(sites.length,76)
  assert.equal(new Set(sites.map(s=>s.osm)).size,76)
  let count=0
  for(const s of sites){
    refresh(s)
    const [,,,,style,row,width,p]=survey.sites.find(r=>r[0]===s.osm)
    assert.equal(style,s.style)
    assert.equal(s.covered,w.clearance(s.x,s.z,.1)<3)
    const bins=[...f.objects.values()].filter(o=>
      ['dumpster','domed','recycle','rustCart','blueCart'].includes(o.kind)&&dist(o,s)<s.width/2+.24)
    assert.equal(bins.length,row.replaceAll('_','').length)
    for(const bin of bins){
      assert.ok(contains(bin.x,bin.z,{p}))
      assert.equal(f.at(bin.x,bin.z),bin)
      assert.ok(!w.blocked(bin.x,bin.z,.41))
      count++
    }
    for(let u=.52-width*.5;u<width*.5-.51;u+=.13)for(const d of [.46,.84]){
      const {x,z}=s.at(u,s.depth/2+d)
      assert.ok(!w.blocked(x,z,.33)&&!f.at(x,z,.33),s.osm+' у '+[x,z])
    }
  }
  assert.equal(count,288)
})
test('Отдельные урны у дорожек и входов сохраняют свои координаты при повторной загрузке',()=>{
  assert.equal(survey.bins.length,31)
  for(const list of [survey.bins,survey.bins.toReversed()])for(const [x,z,,kind='bin'] of list){
    refresh({x,z})
    const t=f.at(x,z,.01)
    assert.equal(t?.kind,kind)
    assert.equal(t.x,x)
    assert.equal(t.z,z)
    assert.ok(!w.blocked(x,z,.307))
  }
})
