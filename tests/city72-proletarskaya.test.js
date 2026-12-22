import {venueHours} from '../src/geo/opening-hours.js'
import {Run} from '../src/run.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,dist} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {slotKey} from '../src/life/bays.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {localGoods} from '../src/indoors/goods.js'
import {District,building} from '../src/render/buildings.js'
import {warmRooms} from '../src/venue-loader.js'

await warmRooms()
await walkers()

const {doors,stairs,gates}=w.sites.proletarskaya72
const houses=[10507,10508,10512,20027]
const north=w.buildings[10507]
const arch=north.crossing72
const fr=edge(north.p,2)
const parking=w.sites.proBays72,life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(parking.first,parking.first+parking.count)
const full=w.parking.filter(b=>slots.some(p=>dist(p,b)<21))
  .map(q=>({...q,variant:2,parked:true,uncrewed:true,speed:0}))

test('Пролетарская, 40. Три секции и пристрой, один адрес и десять подъездов',()=>{
  assert.equal(doors.length,10)
  assert.deepEqual(houses.map(i=>w.buildings[i].levels),[6,9,6,1])
  assert.deepEqual(stairs.map(d=>d.porch.stairNo),[1,2,3,4,5,6,7,8,9,10])
  assert.deepEqual(stairs.slice(4,6).map(d=>d.id),[5905,5904])
  assert.equal(gates.equipment.id,1321)
  assert.equal(gates.salon.id,1322)
  assert.equal(gates.parcel.id,1324)
  assert.equal(gates.cheese.id,7498)
  for(const id of houses)for(const detail of [true,false]){
    assert.equal(w.buildings[id].addr,'Пролетарская улица, 40')
    const g=new District(w)
    building(g,w.buildings[id],detail)
    for(const batch of g.batches.values())if(batch.pos)assert.ok(batch.pos.every(Number.isFinite))
  }
  for(const d of [...stairs,...doors]){
    const {path}=approachPath(w,d)
    assert.ok(path.length>0)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i]
      for(let j=0;j<=32;j++){
        const p={x:a.x+(b.x-a.x)*j/32,z:a.z+(b.z-a.z)*j/32}
        stream(p)
        assert.ok(open(p,w.floor(p.x,p.z)),d.id+' '+i+' '+j)
      }
    }
  }
})

test('Поиск и доступ в 17 организаций на Пролетарской',()=>{
  const units=directory(w)
  assert.equal(doors.flatMap(d=>d.tenants).length,17)
  for(const d of doors){
    const e=edge(d.b.p,d.proletarskaya72.i)
    assert.ok(dist(d,e.point(d.proletarskaya72.u))<.006)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),t.name)
      assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
      const r=makeRoom(d,t)
      if(t.name==='Привал')assert.ok(localGoods(t).some(q=>q.id==='float'))
      if(t.name==='Йошкин КотоХод'){
        assert.equal(r.profile.code,'cats72')
        assert.ok(venueHours(t,{day:3,minutes:670}).open)
        assert.ok(!venueHours(t,{day:3,minutes:1320}).open)
      }
      assert.ok(!r.blocked(r.exit.x,r.exit.z,.33))
      r.dispose()
    }
  }
})

test('Сквозной проезд в обе стороны под северным крылом в дождь',()=>{
  assert.ok(arch.end-arch.start>2.7&&arch.base>2.9)
  const a=fr.point((arch.start+arch.end)/2,5.4)
  const b=fr.point((arch.start+arch.end)/2,-18.54)
  for(const variant of [2,0])for(const path of [[a,b],[b,a]]){
    const r=testDrive(w,{a:path[0],b:{...path[1],radius:1.04},path},{variant,fixtures:true,rain:.45})
    assert.ok(r.ok&&r.hp===100&&!r.shifts)
  }
  for(const side of [.53,1.35,2.1])for(let u=-17;u<4;u+=.074){
    const p=fr.point(arch.start+side,u)
    stream(p)
    assert.ok(open(p,w.floor(p.x,p.z)))
  }
})

test('Дворовые стоянки у дома 40. Отъезд фургона и сквозной проезд в обе стороны',t=>{
  assert.equal(slots.length,11)
  const keys=new Set(w.parking.slice(0,parking.first).map(slotKey))
  let turns=0,probes=0
  for(const slot of slots){
    const key=slotKey(slot),car=full.find(c=>dist(slot,c)<.01)
    assert.ok(car&&!keys.has(key))
    keys.add(key)
    assert.equal(tyreSurface(w,car.x,car.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},car.x,car.z),'tar')
    const hit=aisleAt(w,car)
    assert.ok(hit)
    const near=full.filter(p=>p!==car&&dist(car,p)<20)
    stream(car)
    for(const dir of [-1,1]){
      const route=parkingPath(car,hit,dir)
      assert.ok(route)
      for(let i=0;i<=120;i++){
        assert.ok(lotClear(life,car,samplePath(route.path,route.length*i/120),near),[key,i])
        probes++
      }
      turns++
    }
  }
  for(const id of [712,713,1252,1253,1254,1581,1582,1583,1584,6385,6562,6563,6564,6565,83115])for(const dir of [-1,1]){
    const s=w.segments[id]
    for(let i=0;i<=Math.ceil(s.len/.13);i++){
      const p=laneAt(s,Math.min(s.len,i*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,full),[id,i,dir])
      probes++
    }
  }
  assert.equal(turns,22)
  t.diagnostic('Выездов '+turns+', положений '+probes)
})

test('Переход со старых адресов сохраняет владельца кассы, деньги, выход в город',()=>{
  const {earlier}=w.sites.proletarskaya72
  assert.ok(earlier.length>=4)
  for(const {old,d,t}of earlier){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:8151,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=new Run({world:w,mobile:true,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:data})
    assert.equal(g.money,8151)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    g.leave()
    assert.ok(dist(g.player,d)<4)
    assert.ok(!w.blocked(g.player.x,g.player.z,.34))
  }
})

test('У крыльца парикмахерской путь поворачивает только после последней ступени',()=>{
  const d=gates.salon
  const {path}=approachPath(w,d)
  const {stairs:s}=d
  assert.ok(path.length>=5)
  for(const side of [-.35,0,.35]){
    let a=s.at(side,0),y=w.floor(a.x,a.z)
    for(let i=1;i<path.length;i++){
      const b={x:path[i].x+side*s.nz,z:path[i].z-side*s.nx}
      for(let j=1;j<=48;j++){
        const level=w.floor(a.x+(b.x-a.x)*j/48,a.z+(b.z-a.z)*j/48)
        assert.ok(Math.abs(level-y)<.165)
        y=level
      }
      a=b
    }
  }
})
