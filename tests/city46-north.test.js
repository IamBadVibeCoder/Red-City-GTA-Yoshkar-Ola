import {Fixtures} from '../src/destruction.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {passage,runsAt} from '../src/life/timetable.js'
import {publicLines,wireAnchor} from '../src/life/transit.js'
import {linesAt} from '../src/life/departures.js'
import map from '../public/data/world.json' with {type:'json'}
import north from '../public/data/north46.json' with {type:'json'}

const w=new World(map),start={x:1064,z:-302}
await warmRooms()
test('Северные листы продолжают прежнюю сеть. На стыках нет торцов дорог и невидимых стен',()=>{
  const {firstSegment,firstRoad,firstNode,firstBuilding,firstPoi,firstDoor}=w.sites.north46
  assert.deepEqual([firstSegment,firstRoad,firstNode,firstBuilding,firstPoi,firstDoor],[96062,19100,82896,31550,3591,8462])
  assert.equal(north.buildings.length,2356)
  assert.equal(north.joins.length,19)
  assert.equal(north.retired.length,16)
  assert.equal(north.places.length,31)
  const exits=w.sites.exits.filter(q=>q.s.id>=firstSegment&&q.s.id<w.sites.south48.firstSegment)
  assert.equal(exits.length,36)
  assert.equal(exits.filter(q=>q.s.r===w.roads[firstRoad+353]).length,2)
  for(const [,,[x,z]]of north.joins){
    const n=w.nodes.find(q=>q.x===x&&q.z===z)
    assert.ok(n&&!n.exit,x+' '+z)
    assert.ok(n.links.some(s=>s.id<firstSegment)&&n.links.some(s=>s.id>=firstSegment))
  }
  for(const name of ['Ошлангер','Яндылетково','Азаново','Мари-Ушем']){
    const p=w.places.find(q=>q.name===name)
    assert.ok(p&&w.path(start,p).length>20,name)
  }
  for(const x of [8019.1,8020,8020.9])assert.ok(!w.blocked(x,-17037,1.26))
  assert.ok(w.blocked(9340,-16600,1))
})
test('Каждый из 14 домов в Азанове имеет собственный пронумерованный ряд входов',()=>{
  const houses=w.buildings.filter(b=>b.suburbHome==='azanovo')
  assert.equal(houses.length,14)
  const entries=houses.flatMap(b=>b.doors.filter(d=>d.porch))
  assert.equal(entries.length,42)
  for(const d of entries){
    const {i,u,stairNo}=d.porch
    assert.equal(d.label,'Подъезд № '+stairNo)
    assert.ok(dist(d,edge(d.b.p,i).point(u,.956))<.001)
    for(let dz=0;dz<3.51;dz+=.163)assert.equal(w.blocked(d.x+d.nx*dz,d.z+d.nz*dz,.43),false,d.b.addr)
  }
  const shop=w.sites.azanovo
  assert.equal(shop.length,9)
  assert.equal(w.sites.azanovoEntries.length,7)
  const point=key=>shop.find(t=>t.azanovo===key)
  assert.equal(point('mail'),w.pois[3592])
  assert.equal(point('ozon'),w.pois[3593])
  assert.equal(point('wb').addr,'Советская улица, 5')
  assert.equal(point('club').building,point('books').building)
  for(const t of shop){
    const b=w.buildings[t.building],d=b.doors.find(d=>d.tenants.includes(t))
    assert.ok(contains(t.x,t.z,b)&&d?.azanovo,t.name)
    const r=makeRoom(d,t)
    if(t===point('ozon'))assert.equal(r.profile.code,'ozAzanovo')
    if(t===point('mail'))assert.equal(r.profile.code,'425225')
    assert.ok(!r.blocked(r.start.x,r.start.z,.39))
    r.dispose()
  }
})
test('Четыре новых номера, посадка на общей платформе, расписание до города и в выходные',()=>{
  assert.equal(new Set(publicLines.map(l=>l.ref)).size,47)
  const lines=publicLines.slice(45,49)
  assert.deepEqual(lines.map(l=>l.ref),['174-С','184-С','124К','140-П'])
  for(const [i,l]of lines.entries()){
    const last=l.stops.at(-1),first=l.stops[0],turn=l.stops[[17,19,18,14][i]]
    assert.equal(last.name,'Автовокзал, высадка')
    assert.ok(first.name.endsWith('№'+[3,6,7,5][i]))
    const slots=w.stops.filter(s=>linesAt(publicLines,s).some(v=>v.stop===first))
    assert.equal(slots.length,1)
    const home=passage({day:0,minutes:1},l,last)
    assert.ok(home.estimated)
    assert.ok(home.wait>passage({day:0,minutes:1},l,turn).wait)
  }
  const line=lines[3],a=line.stops[0]
  assert.equal(runsAt({day:1,minutes:441},line,a),true)
  assert.equal(runsAt({day:2,minutes:441},line,a),false)
  assert.equal(runsAt({day:2,minutes:490},line,a),true)
})
test('Прежняя дверь магазина ведёт в нужный зал после объединения входов на Баумана, 11',()=>{
  const old=new World(map,{frontier:null})
  const game=(world,mobile,saved)=>{
    const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,saved||{})
    g.day=4
    g.minutes=676
    return g
  }
  const radar=w.doors[529]
  assert.ok(radar.nz>.99)
  assert.ok(radar.b.doors.some(d=>d.porch?.stairNo===2&&d.nz<-.99))
  assert.deepEqual(radar.tenants.map(t=>t.name),['Радар','Лада Деталь','Круиз'])
  for(const mobile of [true,false])for(const id of [528,529,531]){
    const d=old.doors[id],shop=d.tenants[0]
    const g=game(old,mobile)
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null})
    g.enter(d,shop)
    g.money=18943
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs))
    g.leave()
    const h=game(w,mobile,saved)
    assert.equal(h.tenant?.name,shop.name)
    assert.equal(h.door?.id,id===531?529:id)
    assert.equal(h.money,18943)
    h.save()
    const current=h.runs.explore
    assert.equal(updatedEntrance(w,current),current)
    h.leave()
  }
})

test('140-П проходит мимо всех четырёх секций ограждения у Азанова, включая свесы',()=>{
  const line=publicLines.find(l=>l.ref==='140-П'),f=new Fixtures(w)
  f.refresh(wireAnchor(w,line,24901))
  for(let i=0;i<400;i++){
    const p=wireAnchor(w,line,24884+i*.1)
    for(const t of [-3.475,-1.7375,0,1.7375,3.475]){
      const collision=f.at(p.x+t*Math.sin(p.yaw),p.z-t*Math.cos(p.yaw),1.165)
      assert.ok(!collision,collision?.id)
    }
  }
})
