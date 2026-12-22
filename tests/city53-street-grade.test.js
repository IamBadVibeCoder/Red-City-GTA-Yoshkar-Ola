import {test} from 'node:test'
import assert from 'node:assert/strict'
import {elevation,uphill,terrainNode} from '../src/geo/elevation.js'
import observations from '../tools/geo/central53.json' with {type:'json'}
import grid from '../src/geo/relief-grid.json' with {type:'json'}
import east from '../src/geo/grades48.json' with {type:'json'}
import north from '../src/geo/grades50.json' with {type:'json'}
import central from '../src/geo/grades53.json' with {type:'json'}
import {w} from '../tools/city41/access-core.mjs'

test('Улицы по обе стороны Гагарина. 92 отложенные высоты из трёх опорных планов',()=>{
  const validation=observations.filter(q=>q[3]==='test')
  assert.equal(validation.length,92)
  assert.equal(observations.filter(q=>q[3]==='fit').length,209)
  assert.equal(observations.filter(q=>q[3]==='B').length,61)
  assert.equal(new Set(validation.map(q=>q[4].split(':')[0])).size,3)
  assert.equal(new Set(observations.map(q=>q[4])).size,observations.length)
  const error=validation.map(([x,z,y])=>Math.abs(elevation(x,z)-y))
  assert.ok(Math.max(...error)<.35)
  assert.ok(error.reduce((s,n)=>s+n,0)/error.length<.11)
})
test('Узлы поправки совпадают у карты, физики и текстуры. Нет повторных поправок на границах',()=>{
  const seen=new Set([...east,...north].map(([x,z])=>x+','+z))
  assert.ok(central.length>1000)
  for(const [x,z,c] of central){
    assert.ok(!seen.has(x+','+z))
    seen.add(x+','+z)
    assert.ok(Number.isInteger(c)&&c&&Math.abs(c)<680)
    const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
    assert.ok(Number.isInteger(i)&&Number.isInteger(j))
    assert.ok(Math.abs(terrainNode(i,j)-elevation(x,z))<.00002)
    assert.ok(x>=-1024&&x<=384&&z>=0&&z<=1312)
  }
})
test('От Первомайской до Волкова по Успенской и Вашской дорога всё время идёт вниз',()=>{
  const ids=[...Array.from({length:14},(_,i)=>4873+i),...Array.from({length:7},(_,i)=>43297+i)]
  let begin,end,currentMin=1,currentMax=-1,previous
  for(const id of ids){
    const {a,b,r}=w.segments[id]
    assert.equal(r.name,id<=4886?'Успенская улица':'Вашская улица')
    if(previous)assert.equal(Math.hypot(previous.x-a.x,previous.z-a.z),0)
    previous=b
    begin??=elevation(a.x,a.z)
    end=elevation(b.x,b.z)
    const length=Math.hypot(b.x-a.x,b.z-a.z),yaw=Math.atan2(b.x-a.x,a.z-b.z)
    for(let i=0;i<length;i+=.5){
      const x=a.x+(b.x-a.x)*i/length,z=a.z+(b.z-a.z)*i/length
      const slope=uphill(x,z,yaw)
      currentMin=Math.min(currentMin,slope)
      currentMax=Math.max(currentMax,slope)
    }
  }
  assert.ok(begin-end>8.3&&begin-end<8.7)
  assert.ok(currentMin<-.021&&currentMin>-.024)
  assert.ok(currentMax<-.0025)
})
