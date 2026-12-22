import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,walkers,open} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {forestTile} from '../src/geo/wood.js'
import survey from '../src/geo/nagorny-gardens52.json' with {type:'json'}

test('Четырнадцать частных домов на спуске. Обе детализации, таблички и этажность',()=>{
  const front=w.sites.nagorny52
  assert.deepEqual(front,[6325,6718,6557,6568,6555,6687,6546,6559,6629,6646,6573,6691,6613,6683])
  for(const id of front){
    const b=w.buildings[id]
    assert.equal(b.levels,[6557,6555,6687,6629,6573].includes(id)?2:1)
    assert.ok(Number.isFinite(b.bitvyNumber.x+b.bitvyNumber.z))
    for(const detail of [false,true]){
      const group=new District(w)
      gradedBuilding(group,b,detail)
      assert.ok(group.batches.size>=2)
      for(const batch of group.batches.values())assert.ok(batch.pos.every(Number.isFinite))
    }
  }
})

test('У дома 80 въезд к каждому из двух гаражей свободен по всей ширине',async()=>{
  await walkers()
  const b=w.buildings[6555]
  assert.ok(!b.plot)
  for(const t of [.311,.706])for(let u=-1.52;u<1.53;u+=.16)for(let v=1;v<11.5;v+=.18){
    const x=3349.1+t*1.6+u*.125+v*.992,z=1675.2-t*12.7-u*.992+v*.125
    const p={x,z}
    stream(p)
    if(!open(p))assert.fail(JSON.stringify([p,fixtures.at(x,z,.28)?.kind]))
  }
})

test('Палисадники на Героев Сталинградской Битвы растут на своих местах после фильтрации',()=>{
  const actual=new Set()
  for(let i=25;i<=26;i++)for(let j=12;j<=14;j++){
    const t=forestTile(w,i,j)
    for(const p of [...t.plants,...t.gardens])if(p.site==='planted')actual.add(p.x+','+p.z)
  }
  assert.ok(survey.tall.length>=30)
  for(const [id,x,z]of survey.tall){
    assert.ok(w.sites.nagorny52.includes(id))
    assert.ok(actual.has(x+','+z),[id,x,z].join(','))
  }
})

test('Синий забор дома 96 оставляет проезд между деревьями',async()=>{
  await walkers()
  const panels=w.layers.plotFence.around(3329,1834,18).filter(p=>p.house===6683)
  assert.equal(panels.length,9)
  for(const p of panels){
    stream(p)
    assert.ok(!w.structural(p.x,p.z,.4))
    assert.equal(fixtures.at(p.x,p.z,.1)?.kind,'picket')
  }
  for(let x=3326.5;x<3338;x+=.19)for(let z=1831.88;z<1834.55;z+=.18){
    const p={x,z:z+(x-3329)*.135}
    stream(p)
    if(!open(p))assert.fail(JSON.stringify([p,fixtures.at(x,p.z,.28)?.kind]))
  }
})
