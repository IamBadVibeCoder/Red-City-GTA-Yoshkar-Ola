import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Listed tenants share one point with their shopfront, building, map and interior',()=>{
  const offices=w.branches
  assert.equal(offices.length,27)
  assert.equal(offices.filter(t=>t.type==='pawnbroker').length,17)
  assert.equal(offices.filter(t=>t.type==='bank').length,3)
  const surveyed=w.pois.filter(t=>t.source==='surok48'||t.source==='baumana46'||t.source==='azanovo46'||t.source==='wing46'||t.source==='academy59'||t.source==='aromat61'||t.source==='shawarma65').length
  assert.equal(w.coverage.listed,surveyed+w.sites.chavaynaShops.filter(d=>d.tenants[0].source==='chavayna47').length+w.outlets.length+offices.length+w.offices.length+w.hospitality.length+w.libraries.length+w.salons.length+w.village.length+w.dairy.length+w.household.length+w.academy.length+w.decor.length+w.observation.length+w.furnishing.length+w.quayShops.length+w.prospect.length+w.clinics.length+w.bakeries.length+w.family.length+w.fitness.length+w.coffee.length+w.chavayn.length+w.motorBranches.length+w.firstMay.length+w.sombatheiOutlets.length+w.parkShops.length+w.groceries.length+w.sixth.length+w.restobars.length+w.additionalDining.length+w.cosmeticShops.length+w.suburbVenues.length+w.frontierVenues.length+w.semVenues.length+w.nolkaForestry.length+w.semShops.length+w.polevayaVenues.length+w.petrovaVenues.length+w.morePetrovaVenues.length+w.peledyshVenues.length+w.tennisCentre.length+w.sportHalls.length+w.mallBranches.length+w.mirnyShops.length+w.streetRetail47.length+w.trade48.length+w.university49.length+w.nagorny50.length+w.sverdlova51.length+w.stationVenues.length+w.angling53.length+w.ryzhik54.length+w.essen54.length+w.service55.length+w.medCentres57.length+w.torg58.length+w.market59.length+w.pushkin60.length+w.century61.length+w.coliseum62.length+w.taps63.length+w.kyrli63.length+w.cherry64.length+w.remzavod65.length+w.family66.length+w.kirpichnaya67.length+w.ruem66.length+w.bar66.length+w.boulevard67.length+w.medical67.length+w.pivteka63.length+w.mashin63.length+w.saturn64.length+w.libknekhtaShops62.length+w.beautyHouse60.length+w.medical65.length+w.druzhby68.length+w.stroiteley70.length+w.prokhorova71.length+w.vasilyeva71.length+w.vasilyeva72.length+w.prokhorova72.length+w.prokhorova73.length+w.prokhorova74.length+w.festival69.length+w.arcade71.length+w.proletarskaya72.length+w.onar70.length+w.festival70.length+w.kyrli71.length+w.kyrli72.length+w.salon73.length+w.oraya74.length+w.orayaEast75.length+w.medvedevo74.length+w.eshkininaShops75.length+w.eshkinina76.length+w.pushkina77.length+w.begemot77.length+w.nolkaNorth77.length)
  assert.equal(w.coverage.entrances,w.doors.filter(d=>d.tenants.length).length)
  assert.equal(w.coverage.shared,w.doors.filter(d=>d.tenants.length>1).length)
  const entries=directory(w),seen=new Set()
  let attached=0,newDoor=0
  for(const t of offices){
    const b=w.buildings[t.building]
    assert.ok(b.addr===t.addr||b.otherAddress===t.addr)
    assert.ok(contains(t.x,t.z,b))
    assert.ok(t.estimated)
    const list=b.doors.filter(d=>d.tenants.includes(t))
    assert.equal(list.length,t.source==='marimedia-alpha'?2:1)
    const d=list[0]
    assert.ok(!d.porch&&!d.extra)
    if(d.id<7451)attached++
    else newDoor++
    const key=t.addr+' '+t.name
    assert.ok(!seen.has(key))
    seen.add(key)
    const row=search(entries,key,d).find(r=>r.door===d)
    assert.ok(row,key)
    const dest=targetFor(w,row,d)
    assert.ok(!w.blocked(dest.x,dest.z,.52))
    assert.ok(dist(dest,d)<2.78)
    const route=approachPath(w,d)
    assert.ok(route?.path.length>=2)
    for(let i=1;i<route.path.length;i++)
      assert.equal(clearPath(w,route.path[i-1],route.path[i],.369),true)
    const room=makeRoom(d,t)
    assert.ok(!room.home&&!room.blocked(room.start.x,room.start.z,.36))
    assert.ok(!room.blocked(room.exit.x,room.exit.z,.36))
    room.dispose()
  }
  assert.equal(attached,6)
  assert.equal(newDoor,21)
  const pawns=search(entries,'ломбард',{x:0,z:0},120).filter(r=>r.type==='pawnbroker')
  assert.equal(pawns.length,24)
  assert.equal(pawns.filter(r=>r.door===w.sites.prokhorova73.gates.pawn).length,1)
  const corner=w.doors[1382].b.doors.flatMap(d=>d.tenants.map(t=>t.type))
  assert.deepEqual(corner.sort(),['alcohol','hairdresser','pawnbroker','pharmacy'])
  assert.equal(w.doors[2110].tenants[0].name,'Кировский')
  assert.equal(w.doors[7439].opposite.id,7440)
})

test('Megahand on Suvorova and the actual Sverdlova 42A are distinct addresses',()=>{
  const entry=w.doors[1069]
  assert.equal(entry.tenants[0].name,'Мегахенд')
  assert.equal(entry.b.addr,'улица Суворова, 42А')
  assert.equal(w.buildings[7894].addr,'улица Свердлова, 42А')
})

test('The 2026 branch move retains d455 and does not leave a stale point in either spatial layer',()=>{
  const d=w.doors[455],t=d.tenants[0]
  assert.equal(d.b.addr,'улица Воинов-Интернационалистов, 22/2')
  assert.equal(t.addr,d.b.addr)
  assert.equal(t.name,'ВТБ')
  assert.equal(w.pois[2218],t)
  assert.equal(w.doors[4201].b.addr,'Советская улица, 141')
  assert.ok(!w.doors[4201].b.doors.includes(d))
  assert.ok(!w.layers.doors.at(414.485,35.746).includes(d))
  assert.ok(!w.layers.pois.at(420.6,38).includes(t))
  assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
  assert.ok(w.layers.pois.at(t.x,t.z).includes(t))
  assert.ok(w.doors[2015].b===d.b&&w.doors[2016].b===d.b)
  assert.ok(approachPath(w,d)&&contains(t.x,t.z,d.b))
  const corner=w.doors[2208]
  assert.equal(corner.b.addr,'Комсомольская улица, 88')
  assert.equal(corner.tenants[0].addr,corner.b.addr)
})

test('Street and embankment doors share one tenant, while the department store is reachable by either public address',()=>{
  const main=w.doors[7466],other=w.doors[7468]
  assert.equal(main.b.addr,'улица Эшкинина, 10Д')
  assert.equal(main.tenants[0].name,'Альфа-Банк')
  assert.equal(other.alternate,main.id)
  assert.equal(main.tenants[0],other.tenants[0])
  assert.ok(main.nx*other.nx+main.nz*other.nz<-.99)
  assert.ok(dist(main,other)>14)
  const entries=directory(w)
  for(const d of [main,other]){
    const results=search(entries,'Альфа-Банк Эшкинина',d)
    assert.equal(results.length,1)
    assert.equal(results[0].door,d)
    assert.ok(approachPath(w,d))
  }
  const b=w.doors[2193].b
  for(const address of ['Советская 120','Чавайна 36'])
    assert.equal(search(entries,address,b)[0].b,b)
  const apple=search(entries,'Яблоко Советская 120',b)
  assert.equal(apple.length,1)
  assert.equal(apple[0].door.b,b)
  assert.equal(apple[0].door.sovetskaya69.key,'apple')
  assert.ok(w.doors[1451].tenants.some(t=>t.name==='ДНС'&&t.level===3))
  assert.equal(w.doors[7467].tenants[0].name,'Алло-весло')
})

test('Public reading rooms use the six additional addresses and the existing civic hall',()=>{
  const keys=['olalib-1','olalib-4','olalib-7','olalib-19','olalib-27','olalib-28']
  const entries=directory(w)
  assert.deepEqual(w.libraries.map(t=>t.source),keys)
  for(const [i,t] of w.libraries.entries()){
    const d=w.doors[[7475,264,7476,7477,7478,7479][i]]
    assert.equal(d.tenants[i===1?1:0],t)
    assert.equal(t.addr,d.b.addr)
    assert.equal(t.type,'library')
    assert.ok(contains(t.x,t.z,d.b))
    const row=search(entries,t.name+' '+t.addr,d).find(r=>r.door===d)
    assert.ok(row,t.name)
    const p=targetFor(w,row,d)
    assert.ok(!w.blocked(p.x,p.z,.47))
    const {path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    const room=makeRoom(d,t)
    assert.equal(room.blocked(room.start.x,room.start.z,.36),false)
    assert.equal(room.blocked(room.exit.x,room.exit.z,.36),false)
    room.dispose()
  }
  assert.equal(w.doors[264].tenants[0].name,'ДК Российской Армии')
  assert.equal(w.doors[264].tenants[1].level,2)
  assert.equal(w.doors[1849].b.addr,'улица Волкова, 64')
  assert.equal(w.doors[1636].b.addr,'село Нурма, улица Кедровой, 48А')
  assert.match(w.doors[2074].tenants[0].name,/Иванченко/)
  assert.match(w.doors[2141].tenants[0].name,/Чавайна/)
  const s=w.doors[7479].stairs
  let h=0
  for(let v=3.12;v>.7;v-=.075){
    const {x,z}=s.at(0,v),y=w.floor(x,z)
    assert.ok(y>=h&&y-h<.1)
    assert.ok(!w.blocked(x,z,.451))
    h=y
  }
  assert.equal(h,s.height)
  const p=s.at(0,1.71)
  assert.ok(w.blocked(p.x,p.z,.67,0,true))
  assert.ok(!w.solid(p.x,1.9,p.z))
})

test('Salon directory updates the renamed shop and leaves earlier door IDs in place',()=>{
  assert.equal(w.salons.filter(t=>t.source==='podelam').length,2)
  const expected=['Воскресенский проспект, 9Б','Ленинский проспект, 68','Козьмодемьянский тракт, 127']
  for(const [index,id] of [2008,7480,7481].entries()){
    const d=w.doors[id],t=d.tenants[0]
    assert.equal(t.addr,expected[index])
    assert.equal(t.type,'hairdresser')
    assert.equal(t.name,'PODELAM')
    assert.ok(contains(t.x,t.z,d.b))
    const path=approachPath(w,d).path
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    const room=makeRoom(d,t)
    assert.equal(room.blocked(room.start.x,room.start.z,.36),false)
    assert.equal(room.blocked(room.exit.x,room.exit.z,.36),false)
    room.dispose()
  }
})

test('Оба корпуса ДШИ № 5 и адреса учреждений культуры на карте',()=>{
  for(const [id,addr] of [[667,'улица Чернышевского, 2'],[1746,'Молодёжная улица, 12'],[1563,'Воскресенская набережная, 12'],[2286,'улица Машиностроителей, 2А']]){
    const d=w.doors[id], t=d.tenants[0]
    assert.equal(t.addr,addr)
    assert.equal(d.b.addr,addr)
    if(id===667||id===1746){
      assert.equal(t.type,'arts_centre')
      assert.equal(t.name,'Детская школа искусств № 5')
    }
  }
})

test('Кофейни в отдельных киосках, «Ситора» и точки питания находятся по почтовому адресу',()=>{
  const addresses=[
    [1249,'улица Строителей, 98 стр. 1'],
    [1422,'Советская улица, 128/1'],
    [2082,'бульвар Чавайна, 33/1'],
    [2448,'улица Логинова, 10/1'],
    [2449,'улица Логинова, 10/1'],
    [2318,'улица Йывана Кырли, 7'],
    [1641,'улица Карла Либкнехта, 67'],
    [1063,'улица Баумана, 11Б']
  ]
  const entries=directory(w)
  for(const [id,addr] of addresses){
    const d=w.doors[id]
    assert.equal(d.b.addr,addr)
    const row=search(entries,addr,d).find(r=>r.door===d)
    assert.ok(row,id)
    const dest=targetFor(w,row,d)
    assert.ok(!w.blocked(dest.x,dest.z,.47),id)
  }
  assert.equal(w.doors[2448].b,w.doors[2449].b)
  const d=w.doors[1063]
  assert.equal(d.tenants.length,1)
  assert.equal(d.tenants[0].name,'Автосуши Автопицца')
  const same=t=>t.name===d.tenants[0].name&&t.building===d.b.id
  assert.deepEqual(w.pois.filter(same),d.tenants)
  assert.deepEqual(w.near(d.x,d.z,12,'pois').filter(same),d.tenants)
})
