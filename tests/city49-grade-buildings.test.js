import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {foundation,cappedHeight,floorShift} from '../src/geo/foundation49.js'
import {elevation} from '../src/geo/elevation.js'
import {building,District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import map from '../public/data/world.json' with {type:'json'}
const w=new World(map)
function slope(b){
  const before=[],after=[]
  for(let i=0;i<b.p.length;i+=2){
    const x=b.p[i],z=b.p[i+1],y=elevation(x,z)
    before.push(y);after.push(y+cappedHeight(b,x,z))
  }
  const span=a=>Math.max(...a)-Math.min(...a)
  return [span(before),span(after)]
}

test('Перепад по линии карниза уменьшается на склоне. Низкие крыши, арки и въезды без изменений',()=>{
  let count=0,large=0
  for(const b of w.buildings){
    const plane=foundation(b)
    if(!plane)continue
    count++
    assert.ok(b.h>=6.3&&!b.wingHeights&&!b.groundWings&&!b.spans?.length&&!b.parts?.length)
    const [old,now]=slope(b)
    assert.ok(Number.isFinite(now)&&now<=old+.03,b.id+' '+[old,now])
    if(old-now>.25)large++
    assert.equal(floorShift(plane,b.x,3.55,b.z),0)
    for(let i=0;i<b.p.length;i+=2){
      const x=b.p[i],z=b.p[i+1]
      assert.ok(Math.abs(cappedHeight(b,x,z)-b.h)<.181*(b.h-3.62))
    }
  }
  assert.ok(count>=1200&&large>count*.95)
  const [before,after]=slope(w.buildings[672])
  assert.ok(before>5&&after<.12)
  assert.ok(slope(w.buildings[576])[1]<.14)
  assert.ok(slope(w.buildings[578])[1]<1.8)
})

test('Одинаковые плоскости крыши в видимой геометрии и для выстрела по верхней кромке',()=>{
  for(const id of [672,576,512,677]){
    const b=w.buildings[id]
    assert.ok(foundation(b))
    const {p,x,z}=b
    let changed=false
    for(let i=0;i<p.length;i+=2){
      const a=p[i]*.87+x*.13,c=p[i+1]*.87+z*.13
      const top=cappedHeight(b,a,c)+(b.roofHeight||0)
      if(Math.abs(top-b.h)>.2)changed=true
      assert.ok(w.solid(a,top-.026,c),id+' lower')
      assert.ok(!w.solid(a,top+.026,c),id+' upper')
    }
    assert.ok(changed,id.toString())
  }
})

test('При смене детализации не смещаются земля, нижние двери, номера подъездов и соседний дом',()=>{
  for(const mode of [true,false]){
    const ref=new District(w),actual=new District(w)
    for(const id of [672,512,578,677]){
      const b=w.buildings[id],starts=new Map()
      for(const [name,batch]of actual.batches)starts.set(name,batch.pos.length)
      const n=actual.signs.length,plane=foundation(b)
      building(ref,b,mode);gradedBuilding(actual,b,mode)
      for(const [name,batch]of actual.batches){
        const p=batch.pos,r=ref.batches.get(name).pos
        assert.equal(p.length,r.length)
        for(let i=starts.get(name)||0;i<p.length;i+=3){
          assert.equal(p[i],r[i]);assert.equal(p[i+2],r[i+2])
          const y=r[i+1],shift=floorShift(plane,r[i],y,r[i+2])
          assert.ok(Math.abs(p[i+1]-y-shift)<1e-6)
          if(y<=3.62)assert.equal(p[i+1],y)
          r[i+1]=p[i+1]
        }
      }
      for(let j=n;j<actual.signs.length;j++){
        const s=ref.signs[j]
        s[2]+=floorShift(plane,s[1],s[2],s[3])
        assert.deepEqual(actual.signs[j],s)
      }
    }
    for(const [name,batch] of actual.batches)assert.deepEqual(batch.pos,ref.batches.get(name).pos)
  }
})

import west from '../tools/geo/kirova49.json' with {type:'json'}
test('Участок у Кирова проверен на отложенных точках всех четырёх улиц',()=>{
  const rows=west.filter(r=>r[3]==='test')
  assert.equal(rows.length,27)
  assert.equal(new Set(rows.map(r=>r[5])).size,4)
  assert.equal(new Set(west.map(r=>r[4])).size,west.length)
  const errors=rows.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...errors)<.6)
  assert.ok(errors.reduce((s,v)=>s+v)/rows.length<.15)
})
