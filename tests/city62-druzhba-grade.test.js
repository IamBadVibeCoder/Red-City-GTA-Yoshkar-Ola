import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill,terrainNode} from '../src/geo/elevation.js'
import observations from '../tools/geo/druzhba62.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import east from '../src/geo/grades48.json' with {type:'json'}
import north from '../src/geo/grades50.json' with {type:'json'}
import central from '../src/geo/grades53.json' with {type:'json'}
import {w} from '../tools/city41/access-core.mjs'

import other from '../src/geo/grades54.json' with {type:'json'}
import sport from '../src/geo/grades55.json' with {type:'json'}
import historic from '../src/geo/grades57.json' with {type:'json'}
import patch from '../src/geo/grades62.json' with {type:'json'}
import {testDrive} from '../tools/vehicles-drive.mjs'
import {along} from '../src/geo/index.js'


test('Дружбы. Контрольные точки двух планов исключены из расчёта',()=>{
  const validation=observations.filter(q=>q[3]==='test')
  assert.equal(validation.length,47)
  assert.equal(observations.filter(q=>q[3]==='fit').length,140)
  assert.equal(new Set(observations.map(q=>q[4])).size,observations.length)
  for(const [x,z,y,k,p] of observations){
    assert.ok(x> -2220&&x< -860&&z> -2300&&z< -1570&&y>89&&y<95)
    assert.ok(['fit','test'].includes(k)&&/^p(125-1|26-5):/.test(p))
  }
  const error=validation.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...error)<1.02)
  assert.ok(error.reduce((a,b)=>a+b)/error.length<.18)
  const west=observations.slice(0,8).map(([x,z])=>elevation(x,z))
  assert.ok(west.every((h,i)=>!i||west[i-1]>h))
  assert.ok(west[0]-west[7]>.72&&west[0]-west[7]<.84)
})
test('Новые участки Дружбы согласованы с сеткой на Машиностроителей',()=>{
  const seen=new Set([east,north,central,other,sport,historic].flat().map(([x,z])=>x+','+z))
  for(const [x,z,c]of patch){
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
    assert.ok(Number.isInteger(c)&&c&&Math.abs(c)<600)
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00002)
    assert.ok(x>=-2432&&x<=-576&&z>=-2592&&z<=-1408)
  }
  // Old shoulder plus new survey used to create an unsupported crest
  // with 7% grades across the joint of the two source sheets.
  for(const id of [20525,20510,80422,80421,80420]){
    const s=w.segments[id],yaw=Math.atan2(s.dx,-s.dz)
    for(let i=0;i<s.len;i+=.3){
      const p=along(s,i)
      assert.ok(Math.abs(uphill(p.x,p.z,yaw))<.036)
    }
  }
})

const range=(start,end)=>Array.from({length:1+end-start},(_,i)=>start+i)
const streets=[
  ['улица Дружбы',range(8186,8199),-1.37,.00469],
  ['улица Дружбы',[...range(8171,8185),...range(80460,80466),...range(44786,44792)],-.45,.00556]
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
