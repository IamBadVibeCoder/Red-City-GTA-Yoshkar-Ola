import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,fixtures,stream} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {District,building} from '../src/render/buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {Run} from '../src/run.js'
import {venueHours} from '../src/geo/opening-hours.js'

const {first,doors,gates,earlier}=w.sites.orayaEast75

test('Орая. Семь выходов во двор, у 49-го нет крыльца на улице, у 51-го два подъезда',()=>{
  for(const [id,count,h]of [[5714,1,2],[5720,2,2],[873,2,6],[874,2,2]]){
    const b=w.buildings[id]
    assert.equal(b.levels,h)
    assert.equal(b.porches.length,count)
    for(const p of b.porches)assert.ok(p.nx>.9&&p.nz>.28)
    for(const d of b.doors)if(d.porch)assert.ok(approachPath(w,d)?.path.length>1,d.id)
  }
  assert.equal(w.doors[first].b.id,874)
  assert.equal(w.doors[first+1].porch.stairNo,2)
  assert.equal(w.doors[4231].savedAlias,true)
  assert.equal(w.doors[4231].previousLobby,4230)
})

test('Орая, 51 и 51А. Поиск, отдельные помещения, расписание, зеркала и свободные проходы',()=>{
  const units=directory(w)
  assert.equal(doors.length,4)
  for(const d of doors){
    const {i,u,key}=d.orayaEast75,t=d.tenants[0]
    assert.ok(dist(d,edge(d.b.p,i).point(u))<.006)
    assert.ok(approachPath(w,d)?.path.length>=2,d.id)
    assert.ok(contains(t.x,t.z,d.b)&&dist(d,t)<3.05,t.name)
    assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
    assert.ok(venueHours(t,{day:3,minutes:645}).open)
    assert.equal(venueHours(t,{day:3,minutes:743}).open,key!=='roads')
    const r=makeRoom(d,t)
    assert.equal(r.profile.code,key+'75')
    if(key==='mania')assert.ok(r.mirror&&r.profile.industrial)
    for(let j=0;j<=60;j++){
      const a=j/60
      assert.ok(!r.blocked(0,r.exit.z*(1-a)+r.counter.z*a,.337),t.name)
    }
    r.dispose()
  }
  assert.equal(gates.roads.id,467)
})

test('Орая. Старая дверь офиса и прежний шестой этаж возвращают игрока в тот же дом',()=>{
  const samples=earlier.map(({old,d})=>[old,d])
  assert.equal(earlier.length,1)
  for(const id of [5354,5355,4230,4231,4232]){
    const d=w.doors[id]
    samples.push([{id,name:'Подъезд',type:'residential',floor:6,...d.previousPorch},w.doors[d.previousLobby??id]])
  }
  for(const [old,d]of samples){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:8151,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    for(const mobile of [true,false]){
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,{explore:data})
      assert.equal(g.money,8151)
      assert.equal(g.bank,4265)
      assert.equal(g.door?.id,d.id)
      if(!d.porch)assert.equal(g.tenant?.name,d.tenants[0].name)
      else assert.equal(g.room.home.levels,d.b.levels)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3)
    }
  }
})

test('Орая. Оба вида домов, вывески и площадка перед проходной',t=>{
  for(const detail of [false,true])for(const id of [868,873,874,5714,5720]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    if(detail&&id===873)for(const text of ['МАНИЯ','PROSTRANSTVO BY M'])assert.ok(g.signs.some(s=>s[0]===text),text)
    if(detail&&id===868)for(const text of ['НОРВУД','ДОРСТРОЙ'])assert.ok(g.signs.some(s=>s[0]===text),text)
    let triangles=0
    for(const b of g.batches.values()){
      assert.ok(b.pos.every(Number.isFinite)&&b.idx.every(i=>i<b.pos.length/3))
      triangles+=b.idx.length/3
    }
    assert.ok(triangles>=40&&triangles<(detail?10500:4400),id+' '+triangles)
    t.diagnostic([id,detail,triangles].join(' '))
  }
})
test('Орая 51 и 51А. Полосы, парковка с полностью занятыми местами, встречный проезд',t=>{
  const bays=w.sites.orayaParking75
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const cars=w.parking.slice(bays.first,bays.first+bays.count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  assert.equal(cars.length,15)
  let turns=0,probes=0
  for(const c of cars){
    const hit=aisleAt(w,c)
    assert.ok((c.parallel?hit?.s.id===1431:[25032,93049].includes(hit?.s.id)),JSON.stringify([c.x,c.z,hit?.s.id]))
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    const near=cars.filter(q=>q!==c)
    stream(c)
    for(const dir of c.parallel?[1]:[-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route)
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[turns,j])
        probes++
      }
      turns++
    }
  }
  for(const s of [w.segments[1431],w.segments[25032],w.segments[93049]])
  for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.13);i++){
    const p=laneAt(s,Math.min(s.len,i*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,cars),[i,dir])
    probes++
  }
  t.diagnostic('Выездов '+turns+', положений '+probes)
})
