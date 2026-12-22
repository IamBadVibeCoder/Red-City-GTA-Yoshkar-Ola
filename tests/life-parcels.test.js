import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {parcelBrand,indexParcels} from '../src/geo/parcels.js'
import {makeRoom} from '../src/indoors/index.js'
import {plan} from '../src/indoors/plan.js'

const data=JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url)))
const world=new World(data)
const entries=directory(world)
const sites=world.doors.flatMap(d=>d.tenants.filter(t=>t.type==='outpost').map(t=>({t,d})))
const testBranch=sites.find(({t,d})=>t.name==='Вайлдберриз'&&d.b.addr==='улица Лебедева, 29')
test('На Лебедева, 29 продукты и выдача заказов расположены в разных помещениях',()=>{
  const {t,d}=testBranch
  const neighbour=d.b.doors.find(o=>o.tenants.some(b=>b.name==='Фудтайм'))
  assert.ok(Math.hypot(neighbour.x-d.x,neighbour.z-d.z)>110)
  assert.equal(plan(neighbour).shop.category,'grocery')
  assert.equal(t.name,'Вайлдберриз')
  assert.equal(t.type,'outpost')
  assert.equal(data.pois.find(a=>a.name===t.name).type,'convenience')
  assert.equal(plan(d,data.pois.find(a=>a.name===t.name)).shop.item,'Посылка')
  for(const name of ['Вайлдберриз','Wildberries','вб','ПВЗ','WB','маркетплейс']){
    const hit=search(entries,name+' Лебедева 29',d)[0]
    assert.equal(hit?.door?.id,d.id,name)
  }
  const r=makeRoom(d,t)
  try{
    assert.equal(r.shop.action,'Забрать заказ')
    assert.equal(r.shop.item,'Посылка')
    assert.equal(r.shop.heal,0)
    assert.equal(r.profile.family,'pickup')
    assert.equal(r.profile.berry,true)
    assert.ok(!r.blocked(r.counter.x,r.counter.z,.35))
    assert.ok(!r.blocked(r.start.x,r.start.z,.35))
  }finally{r.dispose()}
})

test('У каждого ПВЗ брендированный или нейтральный зал, специализированная операция, без продуктового отдела',()=>{
  const count={}
  for(const {t,d}of sites){
    const brand=parcelBrand(t)
    count[brand]=(count[brand]||0)+1
    const {profile,shop}=plan(d,t)
    assert.ok(brand,d.id+' '+t.name)
    assert.equal(profile?.family,brand==='cdek'?'parcel':'pickup',d.id+' '+t.name)
    if(brand!=='cdek')assert.equal(profile.brand,brand)
    assert.equal(shop.category,'parcel')
    assert.equal(shop.item,'Посылка')
    assert.equal(shop.heal,0)
  }
  assert.ok(count.wb>=22&&count.ozon>=196&&count.local>=3&&count.yandex>=8)
  assert.equal(count.boxberry,undefined)
})

test('У исторических адресов Boxberry сохранены результаты поиска, новые названия видны в карточке',()=>{
  const old=sites.filter(({t})=>t.formerParcel==='Boxberry')
  assert.equal(old.length,11)
  const count={}
  for(const {d,t} of old){
    const key=parcelBrand(t)
    count[key]=(count[key]||0)+1
    assert.notEqual(t.name,'Boxberry')
    for(const alias of ['Boxberry','Боксберри']){
      const row=search(entries,alias,d,30).find(o=>o.door?.id===d.id)
      assert.equal(row?.label,t.name)
    }
  }
  assert.deepEqual(count,{yandex:4,local:3,neutral:4})
})

test('Сетевые названия отличимы от супермаркетов и несвязанных компаний',()=>{
  const list=[
    {name:'Магнит',type:'supermarket'}, {name:'Фудтайм',type:'convenience'},
    {name:'Яндекс',type:'office'}, {name:'Центральный рынок',type:'marketplace'},
    {name:'Йола-маркет',type:'convenience'}, {name:'Почта России',type:'post_office'},
    {name:'ПВЗ Вайлдберриз',type:'convenience'}, {name:'Вайлдберриз',type:'convenience'},
    {name:'СДЭК',type:'post_office'}, {name:'Ozon',type:'outpost'}
  ]
  const orig=structuredClone(list.slice(0,6))
  indexParcels(list)
  assert.deepEqual(list.slice(0,6),orig)
  assert.deepEqual(list.slice(6).map(t=>[t.type,parcelBrand(t)]),
   [['outpost','wb'],['outpost','wb'],['outpost','cdek'],['outpost','ozon']])
})
