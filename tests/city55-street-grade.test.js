import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill,terrainNode} from '../src/geo/elevation.js'
import observations from '../tools/geo/sport55.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import east from '../src/geo/grades48.json' with {type:'json'}
import north from '../src/geo/grades50.json' with {type:'json'}
import central from '../src/geo/grades53.json' with {type:'json'}
import {w} from '../tools/city41/access-core.mjs'

import other from '../src/geo/grades54.json' with {type:'json'}
import patch from '../src/geo/grades55.json' with {type:'json'}
import {testDrive} from '../tools/vehicles-drive.mjs'
import {along} from '../src/geo/index.js'


test('Молодёжный и Спортивный. По 120 контрольным отметкам проверяется итоговый рельеф',()=>{
  const validation=observations.filter(q=>q[3]==='test')
  assert.equal(validation.length,120)
  assert.equal(observations.filter(q=>q[3]==='fit').length,242)
  assert.equal(observations.filter(q=>q[3]==='B').length,95)
  assert.equal(new Set(observations.map(q=>q[4])).size,observations.length)
  for(const [x,z,y,k,p,,project] of observations){
    assert.ok(x>1100&&x<2500&&z>-1320&&z<150&&y>80&&y<95)
    if(project&&project!==y)assert.equal(k,'B',p)
  }
  const error=validation.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...error)<.48)
  assert.ok(error.filter(n=>n>.34).length<=3)
  assert.ok(error.reduce((s,n)=>s+n,0)/error.length<.105)
})
test('Северные кварталы левобережья не получают двойную поправку. Сетка совпадает с рельефом физики',()=>{
  const seen=new Set([...east,...north,...central,...other].map(([x,z])=>x+','+z))
  assert.ok(patch.length>950)
  for(const [x,z,c] of patch){
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
    assert.ok(Number.isInteger(c)&&c&&Math.abs(c)<650)
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00002)
    assert.ok(x>=1120&&x<=2464&&z>=-1312&&z<=128)
  }
})

const range=(start,end)=>Array.from({length:1+end-start},(_,i)=>start+i)
const streets=[
  ['Воскресенский проспект',[59750,59749,59739,59747,59748,59730,...range(59740,59746)],.37,.0056],
  ['улица Воинов-Интернационалистов',range(17346,17353),.82,.0054],
  ['бульвар 70-летия Победы в Великой Отечественной Войне',range(29654,29660),.21,.0036]
]
for(const [name,ids,rise,peak] of streets){
  test(name+' · профиль и уклон обеих полос',()=>{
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
test('Служебный проезд у бульвара. Стык проезжей части без прежнего перелома',()=>{
  const s=w.segments[41271]
  for(let i=0;i<s.len;i+=.2){
    const p=along(s,i)
    assert.ok(Math.abs(uphill(p.x,p.z,Math.atan2(s.dx,-s.dz)))<.009)
  }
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
test('Берег в зоне коррекции остаётся на уровне водохранилища, включая длинные отрезки',()=>{
  let checked=0
  for(const id of [2392,2889]){
    const {p}=w.areas[id]
    for(let i=0;i<p.length;i+=2){
      const u=p[i],v=p[i+1],dx=p[(i+2)%p.length]-u,dz=p[(i+3)%p.length]-v
      const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)))
      for(let j=0;j<n;j++){
        const x=u+dx*j/n,z=v+dz*j/n
        if(x<1000||x>2600||z< -1440||z>256)continue
        assert.ok(Math.abs(elevation(x,z)-85.7)<.065)
        checked++
      }
    }
  }
  assert.ok(checked>5300)
})
