import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,dist} from '../tools/city41/access-core.mjs'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {approachPath} from '../src/geo/walk.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {productIds} from '../src/indoors/food-shelf.js'
import {District,building} from '../src/render/buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {Run} from '../src/run.js'
import {venueHours} from '../src/geo/opening-hours.js'

const {oraya74:ora,medvedevo74:med,orayaBays74:bays}=w.sites
const doors=[...ora.doors,...med.doors]

test('Орая, Пролетарская и Советская. Выбор правильной двери в поиске, обстановка и товары',()=>{
  const units=directory(w)
  assert.equal(ora.doors.flatMap(d=>d.tenants).length,11)
  assert.equal(med.doors.flatMap(d=>d.tenants).length,12)
  const dairy=[]
  for(const d of doors){
    const q=d.oraya74||d.medvedevo74
    assert.ok(dist(d,edge(d.b.p,q.i).point(q.u))<.006)
    assert.ok(approachPath(w,d)?.path.length>=2,d.id)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b)&&dist(d,t)<3.05,t.name)
      assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
      const r=makeRoom(d,t)
      if(t.name==='Семол'){
        dairy.push(d.id)
        assert.equal(r.profile.code,'semol')
        assert.ok(productIds(t,'cheese','milk').includes('s32'))
        assert.ok(venueHours(t,{day:3,minutes:670}).open)
        assert.ok(!venueHours(t,{day:3,minutes:1320}).open)
      }
      if(t.name==='Акулёнок'){
        assert.equal(r.profile.code,'akula74')
        assert.equal(r.shop.category,'education')
        assert.equal(r.shop.action,'Узнать расписание')
        assert.ok(r.blocked(-3,.5,.37))
        assert.ok(!r.blocked(0,.5,.37))
      }
      if(t.name==='Дары моря')assert.ok(productIds(t,'fresh','fish').includes('salmon'))
      if(t.name==='Хмель и солод')assert.equal(r.shop.category,'drinks')
      if(t.name==='Anna Kocheva Style')assert.ok(r.mirror&&r.profile.code==='kocheva74')
      if(t.name==='Студия Дарьи Гулиной')assert.equal(r.profile.code,'gulina74')
      for(let j=0;j<=60;j++){
        const a=j/60
        assert.ok(!r.blocked(0,r.exit.z*(1-a)+r.counter.z*a,.337),t.name)
      }
      r.dispose()
    }
  }
  assert.deepEqual(dairy,[9456,9466])
  assert.equal(ora.gates.magnit.tenants.some(t=>t.name==='Семол'),false)
  const {king,semol45,fish45,yola}=med.gates
  assert.deepEqual(yola.tenants.map(t=>t.name),['Йола-маркет','Сладкий мир'])
  assert.deepEqual(w.doors[1168].tenants.map(t=>t.name),['Звениговский','Общественная приёмная'])
  const [grocer,office]=w.doors[1168].tenants
  assert.equal(grocer.savedTill,'-5366.1|-328.3|Звениговский')
  assert.ok(search(units,'Казанкова Советская 45',yola).some(v=>v.door===w.doors[1168]))
  assert.ok(venueHours(office,{day:5,minutes:730}).open)
  assert.ok(!venueHours(office,{day:6,minutes:730}).open)
  assert.equal(king.id,8894)
  assert.ok(search(units,'Король дыма',king).some(entry=>entry.door===king))
  assert.ok([king,semol45,fish45].every(d=>d.medvedevo74.i===6))
  assert.ok(semol45.trade48.u+6<king.trade48.u&&king.trade48.u+3.6<fish45.trade48.u)
  assert.ok(med.gates.yola.trade48.u<med.gates.zdrav45.trade48.u)
})

test('Орая и Медведево. Все десять переносов совместимы с предыдущей версией',()=>{
  const entries=[...ora.earlier,...med.earlier]
  assert.equal(entries.length,10)
  for(const {old,d,t} of entries){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:8151,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    if(old.id===8894)assert.equal(t.savedTill,'-5373|-387|Kings')
    else if(old.id===9468)assert.equal(t.savedTill,'-5385.34|-401.265|'+old.name)
    else assert.ok(t.savedTill.endsWith('|'+old.name))
    for(const mobile of [true,false]){
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,{explore:data})
      assert.equal(g.money,8151)
      assert.equal(g.bank,4265)
      assert.equal(g.door?.id,d.id)
      assert.equal(g.tenant?.name,t.name)
      g.leave()
      assert.ok(!g.door&&dist(g.player,d)<3)
    }
  }
})

test('Северный угол Советской, 45. Четыре новых входа и видимые названия магазинов',()=>{
  const g=new District(w)
  building(g,w.buildings[8290],true)
  assert.deepEqual(med.gates.semol45.tenants.map(t=>t.name),['Семол','Новый табачок'])
  for(const t of ['СЕМОЛ','МОЛОЧНЫЕ ПРОДУКТЫ','КОРОЛЬ ДЫМА','Сладкий мир','Йола','Продукты','Дары моря','Овощи и фрукты','Здравсити · Аптека','Хмель и солод'])
    assert.ok(g.signs.some(s=>s[0]===t),t)
  const solids=g.batches.get('venue')
  assert.ok(solids.pos.every(Number.isFinite)&&solids.idx.every(i=>i<solids.pos.length/3))
  assert.equal(med.doors.filter(d=>d.id>=med.first).length,4)
})

test('Двор Орая, 66. Качели, парковка с полностью занятыми местами, встречный проезд',t=>{
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const cars=w.parking.slice(bays.first,bays.first+bays.count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  assert.equal(cars.length,16)
  assert.ok(w.sites.recreation.some(p=>p.kind==='swing'&&p.x===270.076&&p.z===-1362.713))
  let turns=0,probes=0
  for(const c of cars){
    const hit=aisleAt(w,c)
    assert.equal(hit?.s.id,41384)
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    const near=cars.filter(q=>q!==c)
    stream(c)
    for(const dir of [-1,1]){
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
  const s=w.segments[41384]
  for(const dir of [-1,1])for(let i=0;i<=Math.ceil(s.len/.13);i++){
    const p=laneAt(s,Math.min(s.len,i*.13),dir)
    stream(p)
    assert.ok(lotClear(life,{variant:2},p,cars),[i,dir])
    probes++
  }
  t.diagnostic('Выездов '+turns+', положений '+probes)
})
