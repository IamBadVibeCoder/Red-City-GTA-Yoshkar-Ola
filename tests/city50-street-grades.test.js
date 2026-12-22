import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,gradient,uphill,terrainNode} from '../src/geo/elevation.js'
import marks from '../tools/geo/sverdlova50.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import eastern from '../src/geo/grades48.json' with {type:'json'}
import corrections from '../src/geo/grades50.json' with {type:'json'}

test('Свердлова и Машиностроителей · 82 контрольные отметки вне расчёта на пяти улицах',()=>{
  const checks=marks.filter(q=>q[3]==='test')
  assert.equal(checks.length,82)
  assert.equal(marks.filter(q=>q[3]==='fit').length,329)
  assert.equal(marks.filter(q=>q[3]==='B').length,15)
  assert.equal(new Set(checks.map(q=>q[5])).size,5)
  assert.equal(new Set(marks.map(q=>q[4].split(':')[0])).size,4)
  const errors=checks.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...errors)<.60)
  assert.ok(errors.reduce((a,b)=>a+b)/errors.length<.14)
})
test('Сетка рельефа · восточная и западная поправки не накладываются, игра и карта совпадают',()=>{
  const seen=new Set(eastern.map(([x,z])=>x+','+z))
  for(const [x,z,c]of corrections){
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j)&&Number.isInteger(c))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00001)
    assert.ok(x>=-1856&&x<=-448&&z>=-1824&&z<=0)
    assert.ok(c!==0&&c>=-740&&c<160)
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
  }
  assert.ok(corrections.length>1100)
  assert.ok(Math.abs(elevation(-1105,-821)-98.24)<.25)
  assert.ok(Math.abs(elevation(-1247,-759)-99.66)<.20)
  assert.ok(Math.abs(elevation(-1172,-721)-99.10)<.12)
})
test('Уклон вдоль Свердлова спускается к перекрёстку плавно без вымышленного обрыва',()=>{
  const x=-1376,z=-795,dx=204,dz=74
  const yaw=Math.atan2(dx,-dz)
  assert.ok(elevation(x,z)-elevation(x+dx,z+dz)>2.1)
  for(let i=0;i<=220;i++){
    const a=x+i*dx/220,b=z+i*dz/220
    const grade=uphill(a,b,yaw),g=gradient(a,b)
    assert.ok(grade<.003&&grade>-.022,[a,b,grade])
    assert.ok(Math.hypot(g.x,g.z)<.024)
  }
})
