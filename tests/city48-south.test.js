import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {runsAt} from '../src/life/timetable.js'
import {publicLines} from '../src/life/transit.js'
import {linesAt} from '../src/life/departures.js'
import data from '../public/data/world.json' with {type:'json'}
import south from '../public/data/south48.json' with {type:'json'}
const w=new World(data)
await warmRooms()
test('До Сурка, Пембы и обеих деревень Шапы можно добраться из центра и обратно',()=>{
  const a={x:1064,z:-302}
  const {firstSegment,firstRoad,firstNode,firstBuilding,firstPoi,firstDoor}=w.sites.south48
  assert.deepEqual([firstSegment,firstRoad,firstNode,firstBuilding,firstPoi,firstDoor],[99187,19491,85912,33906,3681,8739])
  assert.equal(south.buildings.length,1150)
  assert.equal(south.joins.length,4)
  assert.equal(south.priorStops.length,13)
  assert.equal(south.terminals.length,43)
  for(const [,,[x,z]]of south.joins){
    const n=w.nodes.find(q=>q.x===x&&q.z===z)
    assert.ok(n&&!n.exit,x+' '+z)
    assert.ok(n.links.some(s=>s.id<firstSegment)&&n.links.some(s=>s.id>=firstSegment))
  }
  for(const name of ['Сурок','Пемба','Большие Шапы','Малые Шапы']){
    const b=w.places.find(q=>q.name===name)
    assert.ok(b&&w.path(a,b).length>20&&w.path(b,a).length>20,name)
  }
})
test('Сурок. 20 многоквартирных домов, нумерация, 14 организаций и общий вход почты и пункта выдачи',()=>{
  const houses=w.buildings.filter(b=>b.suburbHome==='surok')
  assert.equal(houses.length,20)
  const entries=houses.flatMap(b=>b.doors.filter(d=>d.porch))
  assert.equal(entries.length,58)
  for(const d of entries){
    const {i,u,stairNo}=d.porch
    assert.equal(d.label,'Подъезд № '+stairNo)
    assert.ok(dist(d,edge(d.b.p,i).point(u,.956))<.001)
    for(let dz=0;dz<3.51;dz+=.163)assert.equal(w.blocked(d.x+d.nx*dz,d.z+d.nz*dz,.43),false,d.b.addr)
  }
  assert.equal(w.sites.surok.length,14)
  assert.equal(w.sites.surokEntries.length,13)
  for(const t of w.sites.surok){
    const b=w.buildings[t.building],d=b.doors.find(d=>d.tenants.includes(t))
    assert.ok(contains(t.x,t.z,b)&&d?.surok,t.name)
    const r=makeRoom(d,t)
    if(t.surok==='ozon')assert.equal(r.profile.code,'ozSurok')
    if(t.surok==='pharmacy')assert.equal(r.profile.code,'mar48')
    if(t.surok==='mail'){
      assert.equal(r.profile.code,'424901')
      assert.ok(d.tenants.some(s=>s.surok==='postWb'))
    }
    assert.ok(!r.blocked(r.start.x,r.start.z,.39),t.name)
    r.dispose()
  }
})
test('103-П и 138-П. Отдельные платформы, часы разворота и окончание смены в выходной',()=>{
  const [sh,su]=['103-П','138-П'].map(ref=>publicLines.find(l=>l.ref===ref))
  for(const [l,gate,count] of [[sh,7,33],[su,3,27]]){
    assert.equal(l.stops.length,count)
    const first=l.stops[0]
    assert.equal(first.name,'Автовокзал, платформа №'+gate)
    assert.equal(l.stops.at(-1).name,'Автовокзал, высадка')
    assert.equal(w.stops.filter(s=>linesAt(publicLines,s).some(v=>v.stop===first)).length,1)
  }
  for(const [l,i,day,minutes,on]of [[sh,0,1,320,true],[sh,0,1,390,false],[sh,15,1,390,true],[su,13,0,1165,true],[su,13,1,1165,false],[su,13,1,1090,true]]){
    assert.equal(runsAt({day,minutes},l,l.stops[i]),on,l.ref+' '+i+' '+minutes)
  }
})
