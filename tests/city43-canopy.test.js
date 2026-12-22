import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {forestTile,trackWood} from '../src/geo/wood.js'
import data from '../public/data/world.json' with {type:'json'}
import {Fixtures} from '../src/destruction.js'
import survey from '../src/geo/canopy43.json' with {type:'json'}
import {plantingSurveys} from '../src/geo/canopy43.js'
import {localCell,replaceable} from '../src/geo/canopy43.js'
const w=new World(data),f=new Fixtures(w)
const index=p=>Math.floor(p.x/128)*10000+Math.floor(p.z/128)
function tile(k){
  const i=Math.round(k/10000),j=k-i*10000
  return forestTile(w,i,j)
}

test('Деревья по высоте крон вне проездов, тротуаров, стен, крылец и мебели',()=>{
  let trees=0
  assert.equal(w.sourceSha256,survey.source)
  for(const [id,[cut,encoded]] of Object.entries(survey.tiles)){
    const k=Number(id),{plants}=tile(k)
    const points=plants.filter(p=>p.site==='canopy')
    assert.equal(points.length*3,atob(encoded).length,id)
    assert.ok(points.length<=34)
    const bytes=atob(cut),removed=new Set()
    for(let i=0;i<bytes.length;i+=2)removed.add(bytes.charCodeAt(i)+256*bytes.charCodeAt(i+1))
    for(const p of plants)if(replaceable(p))assert.ok(!removed.has(localCell(p.x,p.z)))
    for(const p of points){
      const {x,z,kind,h}=p,tag=x+' '+z
      assert.equal(index(p),k)
      assert.ok(h>=4&&h<=18&&p.tree&&kind>=0&&kind<=2)
      assert.ok(!w.structural(x,z,1.52)&&!w.steps(x,z)&&!w.parkingLane(x,z,1.52)&&!w.courtSurface(x,z,1.52),tag)
      f.refresh(p)
      assert.ok(!f.at(x,z,1.09),tag)
      trees++
    }
  }
  assert.ok(trees>8100)
})

test('Посадки по панорамам сохраняются после вытеснения тайла, у стволов есть коллизия',()=>{
  const counts=new Map()
  for(const [id,x,z,h,kind] of plantingSurveys.flatMap(s=>s.tall)){
    const t=tile(index({x,z})),list=h>0?t.plants:t.gardens
    const p=list.find(p=>p.site==='planted'&&p.x===x&&p.z===z)
    assert.ok(p&&p.id===id&&p.kind===kind&&p.h===Math.abs(h),[id,x,z].join(' '))
    if(p.tree){
      trackWood(w,p)
      assert.ok(w.trunks.hit(p.x,p.z,.12,0))
      f.refresh(p)
      assert.ok(!f.at(x,z,.67),[id,x,z].join(' '))
    }
    const a=counts.get(id)||[0,0]
    a[h>0?0:1]++
    counts.set(id,a)
  }
  assert.deepEqual(counts.get(1349),[4,14])
  assert.deepEqual(counts.get(1327),[5,0])
  const p={x:-5268,z:-431},key=index(p)
  const snapshot=structuredClone(tile(key).plants)
  for(const id of Object.keys(survey.tiles).slice(0,395))tile(Number(id))
  assert.deepEqual(tile(key).plants,snapshot)
})

test('Скамейки и новые остановки не меняют места уже найденных предметов и не закрывают двери',async()=>{
  const {caches}=await import('../src/activities.js')
  const baseline=caches(w,[3,15,20,48,69])
  const changed=Object.create(w)
  changed.benches=[{x:0,z:0},...w.benches]
  changed.stops=w.stops.slice().reverse()
  assert.deepEqual(caches(changed,[3,15,20,48,69]),baseline)
  assert.equal(baseline.length,72)
  for(const p of baseline){
    assert.ok(!w.near(p.x,p.z,4,'doors').some(d=>Math.hypot(d.x-p.x,d.z-p.z)<3.15),p.id+' door')
    trackWood(w,p)
    f.refresh(p)
    assert.ok(!w.trunks.hit(p.x,p.z,.47,0)&&!f.at(p.x,p.z,.54)&&!w.blocked(p.x,p.z,.44),p.id+' collision')
  }
})
