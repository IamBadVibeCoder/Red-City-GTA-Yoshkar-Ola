import test from 'node:test'
import assert from 'node:assert/strict'
const {w,fixtures,stream,open,walkers}=await import('../tools/city41/access-core.mjs')
import {streetMarks,missingWalk} from '../src/geo/street-marks.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
const {District}=await import('../src/render/buildings.js')
const {gradedBuilding}=await import('../src/render/grade-buildings.js')
const {testDrive}=await import('../tools/vehicles-drive.mjs')

test('Нагорный. На спуске от Энгельса чистый асфальт, в 1-м Кирпичном проезде грунт',()=>{
  const hill=w.segments[4816],alley=w.segments[11900]
  for(const s of [hill,alley]){
    assert.ok(streetMarks(w,s.r)[2]&4)
    for(const dir of [-1,1])assert.ok(missingWalk(w,s.r,dir))
    assert.equal(tyreSurface(w,(s.a.x+s.b.x)/2,(s.a.z+s.b.z)/2),s===hill?'paved':'earth')
  }
  assert.equal(w.segments[4818].r.width,8)
  assert.ok(!w.segments[4818].r.bareVerge)
})
test('Героев Сталинградской Битвы, 73, 78, 83 и 90. Сборка обоих уровней детализации и подъезд к воротам',async()=>{
  await walkers()
  assert.deepEqual(w.sites.nagorny51,[1402,6644,6710,6661])
  for(const id of w.sites.nagorny51){
    const b=w.buildings[id]
    assert.equal(b.levels,id===1402||id===6644?2:1)
    for(const detail of [false,true]){
      const group=new District(w)
      gradedBuilding(group,b,detail)
      assert.ok(group.batches.size>=2)
      for(const batch of group.batches.values())assert.ok(batch.pos.every(Number.isFinite))
    }
  }
  for(let z=1631.2;z<1633.8;z+=.18)for(let x=3354.1;x<3366.1;x+=.21){
    const p={x,z}
    stream(p)
    if(!open(p))assert.fail(JSON.stringify([p,fixtures.at(p.x,p.z,.28)?.kind]))
  }
  for(const f of w.layers.plotFence.around(3354,1782,11).filter(q=>q.house===6710)){
    stream(f)
    assert.ok(!w.structural(f.x,f.z,.4))
    assert.equal(fixtures.at(f.x,f.z,.1)?.kind,'picket')
  }
})
test('Съезд к Нагорному проезду. Оба поворота на 1-й Кирпичный и спуск в дождь и по сухому',()=>{
  const hill=w.segments[4816],alley=w.segments[11900]
  const top=hill.b,bottom=w.segments[4815].a,corner=hill.a,side=alley.b
  for(const route of [[top,corner,bottom],[top,corner,side],[bottom,corner,side]]){
    for(const path of [route,route.slice().reverse()])for(const rain of [0,1]){
      const b={...path.at(-1),radius:6}
      const r=testDrive(w,{a:path[0],b,path},{variant:2,rain,fixtures:true})
      assert.ok(r.ok&&r.hp>99,JSON.stringify(r))
    }
  }
})
