import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {connections,journeys,fare} from '../src/life/connections.js'
import {runsAt,passage} from '../src/life/timetable.js'
import {publicLines} from '../src/life/transit.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map),life=new Life(world),g=connections(life)
test('Пригород расширяет транспортную сеть по существующим и новым платформам',()=>{
  assert.equal(new Set(publicLines.slice(0,45).map(line=>line.ref)).size,41)
  assert.ok(world.stops.length>=653)
  assert.ok(world.stops.length-g.unserved.length>=547)
  assert.ok(g.entries.length>=1812)
  assert.ok(g.places.length>=703)
})

for(const [ref,terminal,name,platform,calls,length,week,weekend] of [
  ['108-П',13,'Шеклянур',7,28,44004,['07:25–17:30','06:15–18:20'],['07:25–17:30','06:15–18:20']],
  ['139-П',12,'Пемба, улица Зелёная',3,24,44058,['06:00–18:40','06:50–19:30'],['06:00–17:50','06:50–18:30']]
])test(ref+' · до конечной и назад без пересадок и повторной оплаты',()=>{
  const line=publicLines.find(l=>l.ref===ref)
  assert.equal(Math.round(line.length),length)
  const visits=g.byLine.get(line)
  assert.equal(visits.length,calls)
  assert.equal(visits[0].stop.name,'Автовокзал, платформа №'+platform)
  assert.equal(visits[terminal].stop.name,name)
  assert.equal(visits.at(-1).stop.name,'Автовокзал, высадка')
  life.day=0
  life.minutes=690
  for(const [i,[a,b]] of [[visits[0],visits[terminal]],[visits[terminal],visits.at(-1)]].entries()){
    assert.equal(passage(life,line,a.stop).timetable,week[i])
    assert.equal(passage({minutes:690,day:1},line,a.stop).timetable,weekend[i])
    assert.equal(runsAt({minutes:179,day:0},line,a.stop),false)
    const [plan]=journeys(life,a.wait,b.wait,a.platform)
    assert.equal(plan.fare,fare)
    assert.equal(plan.transfer,false)
    assert.equal(plan.stops,b.i-a.i)
    assert.equal(plan.legs[1].from.key,a.key)
    assert.equal(plan.legs[1].to.key,b.key)
  }
})
