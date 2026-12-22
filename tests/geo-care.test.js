import {streetMenu,atStreetCounter} from '../src/indoors/refreshment.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,targetFor} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {counter} from '../src/geo/baking.js'
import {District,building} from '../src/render/buildings.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data),entries=directory(w)

test('Адреса филиалов клиник и ветеринарии сохраняют старые двери и разные помещения',()=>{
  assert.equal(w.clinics.length,3)
  assert.equal(w.doors[1958].tenants[0].name,'Поликлиника № 1 · женская консультация')
  assert.equal(w.doors[282].b.addr,'улица Петрова, 13А')
  assert.equal(w.doors[511].b.addr,'улица Йывана Кырли, 15')
  const dent=w.doors[2131],road=w.nearest(dent.x,dent.z,119,s=>s.r.name==='Красноармейская улица')
  assert.equal(dent.tenants[0].name,'МЕДалеДЕНТ')
  assert.ok(dent.nx*(road.x-dent.x)+dent.nz*(road.z-dent.z)<0)
  assert.match(w.doors[1546].tenants[0].name,/Медведевская/)
  assert.match(w.doors[7541].tenants[0].name,/Йошкар-Олинская/)
  assert.equal(w.doors[7541].b.addr,'улица 8 Марта, 54')
  const stores=entries.filter(a=>a.label==='ОртоЛайф')
  assert.deepEqual(stores.map(s=>s.detail),['Пролетарская улица, 40','Красноармейская улица, 57','Первомайская улица, 132'])
  assert.equal(w.doors[1325].b.addr,'Пролетарская улица, 40')
  assert.equal(w.doors[1325].b.otherAddress,'Пролетарская улица, 42')
})

test('Адреса кулинармаркетов дополняют пять кафе и не дублируют входы',()=>{
  const units=entries.filter(x=>/^Простая еда$/i.test(x.label))
  assert.equal(units.length,38)
  assert.equal(units.filter(u=>u.detail==='улица Йывана Кырли, 42А'&&u.type==='bakery').length,1)
  assert.ok(units.some(x=>x.type==='cafe'&&x.door.b.addr==='Молодёжная улица, 3Г'))
  assert.equal(w.bakeries.length,25)
  assert.equal(new Set(units.map(x=>x.door)).size,units.length)
  assert.equal(units.filter(x=>x.type==='bakery').length,33)
  assert.equal(w.doors[1049].b.addr,'улица Петрова, 5А')
  assert.equal(w.doors[799].b.addr,'улица Машиностроителей, 20А')
  assert.equal(w.doors[2369].tenants.find(t=>t.name==='Простая Еда').type,'bakery')
  for(const t of [...w.clinics,...w.bakeries]){
    const b=w.buildings[t.building]
    assert.ok(contains(t.x,t.z,b))
    const d=b.doors.find(d=>d.tenants.includes(t))
    assert.ok(d&&approachPath(w,d))
    const entry=entries.find(x=>x.label===t.name&&x.door===d)
    assert.equal(entry.detail,t.addr)
    trackWood(w,d)
    const p=targetFor(w,entry,d)
    assert.ok(dist(p,d)<2.78&&!w.blocked(p.x,p.z,.47))
  }
})

test('Фургон на Зелёной сохраняет проход к зданию и не перекрывает дорожку 83007',()=>{
  const d=w.doors[7560]
  assert.ok(d.foodTruck&&d.noGlass&&d.b.foodTruck)
  assert.equal(w.sites.foodTruck,d)
  const f=new Fixtures(w)
  f.refresh(d)
  trackWood(w,d)
  for(const u of [-.997,0,.997])for(let i=0;i<38;i++){
    const p=counter.at(u,.929+i*.146)
    assert.ok(!w.blocked(p.x,p.z,.366)&&!f.at(p.x,p.z,.36))
    if(i===0)assert.ok(dist(p,d)<1.86)
  }
  for(let i=0;i<19;i++)assert.ok(!w.blocked(-2264.91,-721.24-i*.475,.41))
  for(const detail of [false,true]){
    const g=new District(w)
    building(g,d.b,detail)
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
    }
    assert.ok(g.signs.some(s=>s[0]==='ПРОСТАЯ ЕДА'))
  }
})

test('У семи киосков цены на фасаде совпадают с меню. Окно и дверь доступны независимо',()=>{
  const f=new Fixtures(w)
  for(const id of [1422,2082,2473,2476,2480,2488,2490]){
    const d=w.doors[id],a=d.streetCounter
    assert.ok(a&&Math.abs(a.nx*d.nx+a.nz*d.nz)<.06)
    assert.ok(streetMenu(d).some(t=>t.title.startsWith(a.item)&&t.price===a.price))
    f.refresh(d)
    trackWood(w,d)
    assert.ok(approachPath(w,d))
    for(const u of [-.54,0,.54])for(let i=0;i<5;i++){
      const x=a.x+a.nx*(.96+i*.145)+a.nz*u,z=a.z+a.nz*(.96+i*.145)-a.nx*u
      assert.ok(!w.blocked(x,z,.37)&&!f.at(x,z,.348))
      assert.ok(atStreetCounter({player:{x,z,hp:100},world:w},d))
    }
    const p=targetFor(w,entries.find(t=>t.door===d),d)
    assert.ok(!w.blocked(p.x,p.z,.47))
    assert.ok(!atStreetCounter({player:{...p,hp:100},world:w},d))
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,d.b,detail)
      if(detail)assert.ok(g.signs.some(s=>s[0]===a.item+' • '+a.price+' ₽'))
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      }
    }
  }
})

test('Уточнения муниципального каталога сохраняют прежние номера дверей и адреса филиалов',()=>{
  assert.equal(w.doors[2019].tenants[0].name,'Детский сад №53 «Изи патыр»')
  assert.equal(w.doors[537].b.addr,'улица Подольских Курсантов, 12Б')
  assert.equal(w.family.length,3)
  for(const [id,t] of w.family.entries()){
    const d=w.doors[7561+id]
    assert.equal(d.tenants[0],t)
    assert.equal(d.b.addr,t.addr)
    assert.equal(t.type,'kindergarten')
    assert.ok(approachPath(w,d))
  }
  assert.equal(w.family[0].name,'Детский сад №47 «Чудо-остров»')
})
