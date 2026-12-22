import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill} from '../src/geo/elevation.js'
import marks from '../tools/geo/engels51.json' with {type:'json'}

test('Южный склон Нагорного. Сверка спуска и соседних дорог с отложенными отметками',()=>{
  assert.equal(marks.filter(q=>q[3]==='fit').length,61)
  assert.equal(marks.filter(q=>q[3]==='B').length,13)
  const checks=marks.filter(q=>q[3]==='test')
  assert.equal(checks.length,16)
  assert.equal(new Set(checks.map(q=>q[5])).size,5)
  const errors=checks.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...errors)<.60)
  assert.ok(errors.reduce((a,b)=>a+b)/errors.length<.17)
})
test('Героев Сталинградской Битвы идёт вниз без сильного крена на прямой и выполаживается внизу',()=>{
  const x=z=>3356-.132*(z-1674)
  const yaw=Math.atan2(-.132,-1)
  const drop=elevation(x(1655),1655)-elevation(x(1806),1806)
  assert.ok(drop>6&&drop<6.65,drop)
  for(let z=1655;z<=1815;z++){
    const slope=uphill(x(z),z,yaw)
    assert.ok(slope<0&&slope>-.055,[z,slope])
    if(z<1760)assert.ok(slope<-.040,[z,slope])
    if(z>=1680)assert.ok(Math.abs(uphill(x(z),z,yaw+Math.PI*.5))<.018,z)
  }
  assert.ok(Math.abs(uphill(x(1827),1827,yaw))<.008)
})

import {Batch} from '../src/render/mesh.js'
import {terraceBatch} from '../src/render/ground-grid.js'

test('Песчаная обочина и асфальт разбиваются по одной сетке на длинном спуске',()=>{
  const geometry=kind=>{
    const mesh=new Batch()
    mesh.strip(0xffffff,3344.7,1789,3366.9,1625.5,.83,-.011,4.7,.37,3.72)
    terraceBatch(mesh,kind)
    return mesh
  }
  const verge=geometry('sand'),paved=geometry('tar')
  assert.ok(verge.idx.length>60)
  assert.deepEqual(verge.idx,paved.idx)
  assert.deepEqual(verge.pos,paved.pos)
  for(let i=0;i<verge.idx.length;i+=3){
    const zz=verge.idx.slice(i,i+3).map(k=>verge.pos[3*k+2])
    assert.ok(Math.max(...zz)-Math.min(...zz)<16.01)
  }
})
