import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {connections} from '../src/life/connections.js'
import {readRoute,publicLines,resumeTransit,saveTransit,wireAnchor} from '../src/life/transit.js'
import {stopDetails} from '../src/vehicles/stops.js'
import {filters,nearby} from '../src/geo/outings.js'
import {stopPins,stopRow} from '../src/geo/stop-map.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import map from '../public/data/world.json' with {type:'json'}
import oldBuses from '../src/life/bus-lines.json' with {type:'json'}
import aliases from '../src/geo/stop-aliases41.json' with {type:'json'}

const w=new World(map),origin={x:0,z:0},entries=directory(w),life=new Life(w)
const graph=connections(life)
test('Все физические платформы есть в каталоге, на большой карте и на радаре',()=>{
  const halts=nearby(w,entries,5,origin,Infinity).filter(r=>r.type==='stop')
  assert.equal(halts.length,w.stops.length)
  assert.equal(new Set(halts.map(q=>q.point)).size,w.stops.length)
  assert.ok(w.stops.length>=645)
  assert.equal(graph.byPlatform.size,w.stops.length)
  for(const p of w.stops){
    const row=stopRow(w,p)
    assert.ok(targetFor(w,row,origin).stop)
    const v={x:p.x,z:p.z,k:.51,w:138,h:138,yaw:1.55}
    const pins=stopPins(w,v,true)
    assert.ok(pins.some(o=>o.entry.point===p),row.label)
    assert.ok(pins.length<=3)
    const city={...v,w:812,h:375,k:.22}
    assert.deepEqual(stopPins(w,city),[])
    assert.deepEqual(stopPins(w,city,false,filters[1]),[])
    assert.ok(stopPins(w,city,false,filters[5]).some(t=>t.entry.point===p),row.label)
    assert.ok(stopPins(w,{...city,k:.6}).some(t=>t.entry.point===p))
    const rows=graph.byPlatform.get(p)
    assert.equal(rows.length>0,stopDetails(p).length>0)
  }
  assert.ok(graph.unserved.length>0)
  assert.ok(w.stops.length-graph.unserved.length>=529)
})

test('У двух направлений есть отдельные результаты и прежние названия по ИТС',()=>{
  const rows=entries.filter(e=>e.type==='stop')
  for(const [x,z,...names] of aliases){
    if(!names.length)continue
    const p=rows.find(e=>e.point.x===x&&e.point.z===z)
    assert.ok(p,[x,z,names])
    for(const name of names)assert.ok(search(rows,name,p.point,Infinity).includes(p),name)
  }
  const both=search(rows,'Марий Парк',origin)
  for(const x of [1081.5,1143.2])assert.ok(both.find(e=>e.point.x===x))
})

test('Ипподром и Туруново. На новых схемах есть обе стороны, старые петли сняты с линии',()=>{
  assert.equal(new Set(publicLines.slice(0,43).map(l=>l.ref)).size,39)
  assert.ok(publicLines.length>=43)
  assert.ok(publicLines.every(line=>!line.retired))
  const six=publicLines[9],seven=publicLines[10]
  assert.equal(six.stops.filter(s=>s.name==='Ипподром').length,2)
  assert.ok(six.stops.some(s=>s.name.includes('Мосолова')))
  assert.ok(seven.stops.some(s=>s.name==='Туруново-3'))
  assert.ok(seven.length<38000)
  assert.ok(!seven.stops.some(s=>s.name==='улица Кирова'))
})

test('Повторная загрузка старого билета сохраняет оплаченную поездку на прежнем участке пути',()=>{
  for(const route of [9,10]){
    const before=readRoute(oldBuses[route-6])
    assert.equal(before.ref,publicLines[route].ref)
    for(const [i,s] of before.stops.entries()){
      const data={route,ref:before.ref,length:Math.round(before.length),at:s.at,offset:1.73,
        heard:false,next:(i+1)%before.stops.length,last:i,open:true,exchanged:true,speed:0,
        shortBus:true,hp:79,riders:[[3,5,97]]}
      const p=wireAnchor(w,before,s.at)
      const l=new Life(w)
      assert.ok(resumeTransit(l,p,data),[route,i,s.name])
      assert.ok(p.passenger.line.retired)
      assert.equal(p.passenger.lastPlatform.name,s.name)
      const q=JSON.parse(JSON.stringify(saveTransit(p)))
      assert.equal(q.route,route)
      const again={x:p.x,z:p.z}
      assert.ok(resumeTransit(new Life(w),again,q))
      assert.equal(again.x,p.x)
      assert.equal(again.z,p.z)
      assert.deepEqual(again.passenger.riders,[{variant:3,stops:5,hp:97}])
    }
  }
})
