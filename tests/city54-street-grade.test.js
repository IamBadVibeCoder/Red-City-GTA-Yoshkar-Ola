import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill,terrainNode} from '../src/geo/elevation.js'
import observations from '../tools/geo/zoya54.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import east from '../src/geo/grades48.json' with {type:'json'}
import north from '../src/geo/grades50.json' with {type:'json'}
import central from '../src/geo/grades53.json' with {type:'json'}
import {w} from '../tools/city41/access-core.mjs'

import patch from '../src/geo/grades54.json' with {type:'json'}
import {testDrive} from '../tools/vehicles-drive.mjs'
import {along} from '../src/geo/index.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'

test('Заречье. 79 контрольных отметок от Тельмана до Карла Либкнехта',()=>{
  const validation=observations.filter(q=>q[3]==='test')
  assert.equal(validation.length,79)
  assert.equal(observations.filter(q=>q[3]==='fit').length,168)
  assert.equal(observations.filter(q=>q[3]==='B').length,35)
  assert.equal(new Set(observations.map(q=>q[4])).size,observations.length)
  const error=validation.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  // The side lane at Telmana has one local crest shorter than a grid cell.
  assert.ok(Math.max(...error)<.78)
  assert.ok(error.filter(n=>n>.34).length<=1)
  assert.ok(error.reduce((s,n)=>s+n,0)/error.length<.10)
})
test('Соседние участки не получают двойную поправку. Сетка совпадает с рельефом физики',()=>{
  const seen=new Set([...east,...north,...central].map(([x,z])=>x+','+z))
  assert.ok(patch.length>950)
  for(const [x,z,c] of patch){
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
    assert.ok(Number.isInteger(c)&&c&&Math.abs(c)<650)
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00002)
    assert.ok(x>=2912&&x<=4192&&z>=-1440&&z<=-192)
  }
})
const streets=[
  ['улица Зои Космодемьянской',4907,4919,5.52,.0245],
  ['улица 8 Марта',7175,7186,4.95,.0207]
]
for(const [name,first,last,rise,peak] of streets){
  test(name+' от Карла Либкнехта. Перепад и наибольшая крутизна',()=>{
    let start,end,min=1,max=-1
    for(let i=first;i<=last;i++){
      const {a,b,r,len,dx,dz}=w.segments[i]
      assert.equal(r.name,name)
      if(end)assert.equal(a,end)
      start??=a
      end=b
      const yaw=Math.atan2(dx,-dz)
      for(let j=0;j<=len;j+=.5){
        const g=uphill(a.x+dx*j,a.z+dz*j,yaw)
        min=Math.min(min,g)
        max=Math.max(max,g)
      }
    }
    assert.ok(Math.abs(elevation(end.x,end.z)-elevation(start.x,start.z)-rise)<.08)
    assert.ok(min>-.0002&&Math.abs(max-peak)<.001)
  })
}
test('Две улицы и переулок Розы Люксембург проезжаются в обе стороны, включая мокрую дорогу',()=>{
  for(const [,first,last]of [...streets,['переулок',10049,10050]]){
    const from=along(w.segments[first],4)
    const to=along(w.segments[last],w.segments[last].len-4)
    for(const [a,end] of [[from,to],[to,from]]){
      const b={...end,radius:4}
      const path=w.path(a,b)
      for(const [variant,rain] of [[0,0],[2,1]]){
        const ride=testDrive(w,{a,b,path},{variant,rain,fixtures:true})
        assert.ok(ride.ok&&ride.peak===0,[first,a.x,variant,ride.reason,ride.x,ride.z].join(' '))
      }
    }
  }
})
test('От галереи на Ленинском, 26Б до улицы остаётся запас при занятой стоянке',()=>{
  const d=w.doors[1756],q=approachPath(w,d)
  const cars=w.near(d.x,d.z,34,'parking').map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true}))
  assert.equal(q.road.id,80126)
  assert.ok(cars.length>=16)
  for(let i=1;i<q.path.length;i++){
    const a=q.path[i-1],b=q.path[i]
    for(let j=0;j<=400;j++){
      const p={x:a.x+(b.x-a.x)*j/400,z:a.z+(b.z-a.z)*j/400}
      assert.ok(!cars.some(c=>insideCar(p,c,.81)))
      assert.ok(!w.blocked(p.x,p.z,.37))
    }
  }
})
test('Переулок у Тельмана. Оба узла остаются общими, узкий грунт не заходит в ограду',async()=>{
  const {stream,fixtures}=await import('../tools/city41/access-core.mjs')
  const {forestTile}=await import('../src/geo/wood.js')
  const {default:survey}=await import('../src/geo/telmana-gardens54.json',{with:{type:'json'}})
  const [a,b]=w.segments.slice(10049,10051)
  assert.equal(w.segments[4926].a,a.a)
  assert.equal(a.b,b.a)
  assert.equal(b.b,w.segments[7180].a)
  assert.equal(w.segments[4926].r.surface,'gravel')
  assert.equal(w.buildings[23052].roofShape,'gambrel')
  for(const id of [2102,21430,23078,23052,23053])assert.ok(w.buildings[id].bitvyNumber)
  stream({x:3624,z:-1057})
  const poles=[...fixtures.objects.values()].filter(o=>o.vergePole)
  assert.deepEqual(poles.map(o=>o.vergePole).sort((a,b)=>a-b),[-45,-44,-43,-42,-41,51,52,53,54,55,56])
  for(const s of [a,b]){
    assert.equal(s.r.width,3.85)
    assert.equal(s.r.surface,'earth')
    for(let i=0;i<s.len;i+=.2)for(const y of [-1.52,0,1.52]){
      const p=along(s,i,y)
      assert.ok(!w.blocked(p.x,p.z,.385))
      assert.ok(!fixtures.at(p.x,p.z,.385))
    }
  }
  const plants=new Set()
  for(let i=27;i<30;i++)for(let j=-10;j<=-8;j++){
    const t=forestTile(w,i,j)
    for(const p of [...t.plants,...t.gardens])if(p.site==='planted')plants.add(p.x+','+p.z)
  }
  assert.equal(survey.tall.length,64)
  for(const [,x,z]of survey.tall)assert.ok(plants.has(x+','+z))
})
