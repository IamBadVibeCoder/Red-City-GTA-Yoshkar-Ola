import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill,terrainNode} from '../src/geo/elevation.js'
import observations from '../tools/geo/north57.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import east from '../src/geo/grades48.json' with {type:'json'}
import north from '../src/geo/grades50.json' with {type:'json'}
import central from '../src/geo/grades53.json' with {type:'json'}
import {w} from '../tools/city41/access-core.mjs'

import other from '../src/geo/grades54.json' with {type:'json'}
import sport from '../src/geo/grades55.json' with {type:'json'}
import patch from '../src/geo/grades57.json' with {type:'json'}
import {testDrive} from '../tools/vehicles-drive.mjs'
import {along} from '../src/geo/index.js'


test('У Дома быта и детской больницы. По 63 контрольным отметкам проверяется итоговый рельеф',()=>{
  const validation=observations.filter(q=>q[3]==='test')
  assert.equal(validation.length,63)
  assert.equal(observations.filter(q=>q[3]==='fit').length,140)
  assert.equal(new Set(observations.map(q=>q[4])).size,observations.length)
  for(const [x,z,y,k,p] of observations){
    assert.ok(x> -300&&x<750&&z> -1310&&z< -610&&y>88&&y<95)
    assert.ok(['fit','test'].includes(k)&&/^p(134-15|186-9|126-1|59-9):/.test(p))
  }
  const error=validation.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...error)<.50)
  assert.ok(error.filter(n=>n>.34).length<=3)
  assert.ok(error.reduce((s,n)=>s+n,0)/error.length<.13)
})
test('Кварталы у Красноармейской не получают двойную поправку. Сетка совпадает с рельефом физики',()=>{
  const seen=new Set([...east,...north,...central,...other,...sport].map(([x,z])=>x+','+z))
  assert.ok(patch.length>950)
  for(const [x,z,c] of patch){
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
    assert.ok(Number.isInteger(c)&&c&&Math.abs(c)<800)
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00002)
    assert.ok(x>=-576&&x<=1056&&z>=-1632&&z<=-288)
  }
})

const range=(start,end)=>Array.from({length:1+end-start},(_,i)=>start+i)
const streets=[
  ['Красноармейская улица',range(8200,8207),-1.14,.00694],
  ['Красноармейская улица',range(5253,5257),1,.006],
  ['улица Волкова',range(11694,11699),-1.45,.01053]
]
for(const [name,ids,rise,peak] of streets){
  test(name+' '+ids[0]+' · профиль и уклон обеих полос',()=>{
    let start,end,max=0
    for(const i of ids){
      const {a,b,r,len,dx,dz}=w.segments[i]
      assert.equal(r.name,name)
      if(end)assert.equal(a,end)
      start??=a
      end=b
      const yaw=Math.atan2(dx,-dz)
      for(let j=0;j<=len;j+=.5){
        const g=uphill(a.x+dx*j,a.z+dz*j,yaw)
        max=Math.max(max,Math.abs(g))
        for(const y of [-2,2]){
          const p=along(w.segments[i],j,y)
          assert.ok(Math.abs(uphill(p.x,p.z,yaw))<.012)
          assert.ok(Math.abs(uphill(p.x,p.z,yaw+Math.PI/2))<.018)
        }
      }
    }
    assert.ok(Math.abs(elevation(end.x,end.z)-elevation(start.x,start.z)-rise)<.08)
    assert.ok(Math.abs(max-peak)<.0008)
  })
}
test('Дом быта. Нет искусственной горки напротив главного входа и волны у остановки',()=>{
  const s=w.segments[8206]
  for(let i=0;i<s.len;i+=.2){
    const p=along(s,i)
    assert.ok(Math.abs(uphill(p.x,p.z,Math.atan2(s.dx,-s.dz)))<.005)
    assert.ok(Math.abs(elevation(p.x,p.z)-91.57)<.154)
  }
  assert.ok(Math.abs(elevation(248.99,-760.64)-91.57)<.089)
})
test('Заезды с двух концов улиц. Легковой автомобиль и фургон в дождь',()=>{
  for(const [,ids]of streets){
    const first=ids[0],last=ids.at(-1)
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
