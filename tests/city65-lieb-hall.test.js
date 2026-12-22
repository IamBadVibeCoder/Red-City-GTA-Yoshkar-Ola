import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {localMenu,stationMenu} from '../src/indoors/refreshment.js'
import {localGoods,deliveryGoods} from '../src/indoors/goods.js'
import {payForGoods} from '../src/indoors/retail-desk.js'
import {inBasket,payForBasket} from '../src/indoors/food-basket.js'
import {requestParcel,collectParcel} from '../src/indoors/parcel-orders.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data),{main,endDoor,side}=world.sites.liebRow64
const exits=[main,endDoor,side],market=main.tenants[0]
await warmRooms()

function game(mobile,saved={},map=world){
  const g=new Run({world:map,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=982
  return g
}
function visit(d,t=market,mobile=false){
  const g=game(mobile)
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.visit(d,t)
  return g
}
function check(g){
  const r=g.room,a=access(r)
  for(const p of [r.start,r.exit,r.counter,r.clerk,...r.portals||[],...r.objects||[],...r.shopDoors||[]]){
    assert.ok(a(p)&&!r.blocked(p.x,p.z,.395),p.prompt||p.tenant?.name||r.scene.name)
  }
  for(const mesh of r.scene.children)if(mesh.geometry)checkBounds(mesh,r,r.scene.name)
}
function stand(g,p){
  Object.assign(g.player,{x:p.x,z:p.z,ground:0})
  return g.interaction
}
function save(g){
  g.save()
  return game(!g.mobile,JSON.parse(JSON.stringify(g.runs)))
}

test('Либкнехта, 63. Каждая пара уличных входов доступна через один торговый зал',()=>{
  let till
  for(const from of exits)for(const to of exits){
    const g=visit(from,market,from===side)
    const r=g.room
    assert.equal(r.door,main)
    assert.equal(g.door,from)
    assert.equal(r.shopDoors.length,3)
    assert.equal(g.till,till??=g.till)
    const start=r.shopDoors.find(o=>o.door===from).entry
    assert.ok(dist(g.player,start)<.001)
    assert.equal(g.player.yaw,start.yaw)
    check(g)
    assert.equal(r.portals.length,2)
    assert.ok(localMenu(g).length>100)
    for(const o of r.objects){
      assert.ok(stand(g,o)[2]===o,o.prompt)
      if(o.menu==='supermarket')assert.ok(stationMenu(g,o).length>0,o.prompt)
    }
    const p=r.shopDoors.find(o=>o.door===to)
    assert.equal(stand(g,p)[1],'exit')
    assert.equal(g.interaction[2],to)
    const restored=save(g)
    assert.equal(restored.door,from)
    assert.equal(restored.interaction[2],to)
    for(const run of [g,restored]){
      run.action()
      assert.equal(run.room,null)
      assert.ok(dist(run.player,to)<3.54)
      assert.ok(!world.blocked(run.player.x,run.player.z,.36))
    }
  }
})

test('Посещение отделов через общий вход и из прохода между стеллажами. Выход после загрузки из каждого отдела',()=>{
  for(const tenant of main.tenants.filter(t=>t.marketUnit65)){
    for(const d of exits){
      const g=visit(d,market,d!==main)
      const p=g.room.portals.find(o=>o.tenant===tenant)
      assert.equal(stand(g,p)[1],'unit')
      g.action()
      assert.equal(g.tenant,tenant)
      assert.equal(g.door,main)
      assert.equal(g.lobby.door,d)
      check(g)
      const restored=save(g)
      assert.equal(restored.tenant,tenant)
      for(const run of [g,restored]){
        assert.equal(stand(run,run.room.counter)[1],'counter')
        assert.equal(stand(run,run.room.exit)[1],'exit')
        run.action()
        assert.equal(run.tenant,market)
        assert.equal(run.door,d)
        assert.ok(dist(run.player,p)<.01)
        assert.equal(run.interaction[1],'unit')
        run.leave()
      }
    }
    const g=visit(main,tenant)
    assert.equal(g.tenant,tenant)
    assert.equal(g.lobby.tenant,market)
    g.leave()
    assert.equal(g.interaction[2].tenant,tenant)
    g.leave()
  }
})

test('Love Clip и 5Post доступны прямо в тамбуре. Проверяется близость к конкретному автомату и отсутствие повторной оплаты',()=>{
  const locker=main.tenants.find(t=>t.name==='5Post'),prize=main.tenants.find(t=>t.name==='Love Clip')
  for(const t of [locker,prize]){
    const g=visit(main,t,t===prize)
    assert.equal(g.tenant,market)
    assert.equal(g.interaction[1],'look')
    assert.equal(g.interaction[2].seller,t)
    g.leave()
  }
  const g=visit(side),r=g.room
  const post=r.objects.find(o=>o.seller===locker),toy=r.objects.find(o=>o.seller===prize)
  const item=deliveryGoods(locker)[0]
  requestParcel(g,main,locker,item.id)
  g.minutes+=100
  g.money=90000
  const o=g.parcelOrders[0]
  assert.equal(stand(g,toy)[1],'look')
  assert.equal(collectParcel(g,o,r,post),undefined)
  const gift=localGoods(prize)[0]
  assert.equal(gift.price,20)
  assert.equal(payForGoods(g,r,prize,gift.id,toy),gift)
  assert.equal(g.money,89980)
  stand(g,post)
  assert.equal(payForGoods(g,r,prize,gift.id,toy),undefined)
  assert.equal(collectParcel(g,o,r,{...post}),undefined)
  assert.equal(collectParcel(g,o,r,post).id,item.id)
  assert.equal(collectParcel(g,o,r,post),undefined)
  assert.equal(g.money,89980-item.price)
  g.leave()
})

test('На работе, № 63А. Круглосуточная закусочная с горячими блюдами, напитками и сидячими местами',()=>{
  const {night}=world.sites.liebRow64
  assert.equal(night.id,9270)
  const g=visit(night,night.tenants[0]),r=g.room
  assert.equal(r.profile.code,'work65')
  assert.ok(r.waiting.some(n=>n.seated))
  check(g)
  const [hot,cold]=r.objects
  const offers=station=>stationMenu(g,station).map(o=>o.id)
  assert.ok(['buckwheat','goulash','fish-jerky'].every(id=>offers(hot).includes(id)))
  assert.ok(!offers(hot).includes('tap-light'))
  assert.ok(['herbs','coffee','beer-zero','tap-light'].every(id=>offers(cold).includes(id)))
  assert.deepEqual(new Set([...offers(hot),...offers(cold)]),new Set(localMenu(g).map(o=>o.id)))
  for(const o of r.objects)assert.equal(stand(g,o)[2],o)
  g.leave()
})

test('Медицинская, 11. Старая посылка Ozon и сохранение с прежнего места до переноса входа',()=>{
  const past=new World(structuredClone(data),{frontier:null}),old=past.doors[2180],now=world.doors[2180]
  assert.deepEqual(old.tenants.map(t=>t.name),['Ozon'])
  assert.deepEqual(now.tenants.map(t=>t.name),['Ozon','Магнит'])
  assert.ok(dist(old,now)>3)
  for(const mobile of [false,true]){
    const g=game(mobile,{},past)
    g.money=90000
    const seller=old.tenants[0],item=deliveryGoods(seller)[0]
    Object.assign(g.player,{x:old.x+old.nx,z:old.z+old.nz})
    g.visit(old,seller)
    requestParcel(g,old,seller,item.id)
    const oldTill=g.till
    const loaded=save(g)
    g.leave()
    assert.equal(loaded.tenant?.name,'Ozon')
    assert.equal(loaded.door,now)
    assert.equal(loaded.till,oldTill)
    assert.equal(loaded.parcelOrders[0].tenant,0)
    loaded.minutes+=97
    stand(loaded,loaded.room.counter)
    const order=loaded.parcelOrders[0]
    assert.equal(collectParcel(loaded,order).id,item.id)
    assert.equal(loaded.money,90000-item.price)
    assert.equal(loaded.parcelOrders.length,0)
    loaded.leave()
    assert.ok(dist(loaded.player,now)<3.54)
  }
})

test('Медицинская, 11. Из Магнита в Ozon и обратно к кассе самообслуживания',()=>{
  const door=world.doors[2180],[oz,shop]=door.tenants
  for(const mobile of [false,true]){
    const g=visit(door,shop,mobile),r=g.room
    check(g)
    assert.equal(r.profile.code,'magnit')
    const till=g.till
    assert.ok(localMenu(g).length>100)
    for(const o of r.objects){
      assert.ok(stand(g,o)[2]===o,o.prompt)
      assert.ok(stationMenu(g,o).length,o.prompt)
    }
    const p=r.portals[0]
    assert.equal(p.tenant,oz)
    assert.equal(stand(g,p)[1],'unit')
    g.action()
    assert.equal(g.tenant,oz)
    assert.notEqual(g.till,till)
    check(g)
    const item=deliveryGoods(oz)[1]
    g.money=80000
    requestParcel(g,door,oz,item.id)
    const restored=save(g)
    g.leave(false,true)
    assert.equal(restored.tenant,oz)
    assert.equal(restored.lobby.tenant,shop)
    restored.minutes+=97
    stand(restored,restored.room.counter)
    assert.equal(collectParcel(restored,restored.parcelOrders[0]).id,item.id)
    stand(restored,restored.room.exit)
    restored.action()
    assert.equal(restored.tenant,shop)
    assert.equal(restored.till,till)
    assert.ok(dist(restored.player,p)<.01)
    const desk=restored.room.objects.find(o=>o.prompt==='Касса самообслуживания')
    assert.equal(stand(restored,desk)[2],desk)
    const grocery=stationMenu(restored,desk)[0]
    assert.equal(inBasket(restored,restored.room,desk,grocery.id,1),true)
    assert.equal(payForBasket(restored,restored.room,desk).total,grocery.price)
    assert.equal(restored.money,80000-item.price-grocery.price)
    restored.leave()
    const direct=visit(door,oz,mobile)
    assert.equal(direct.tenant,oz)
    assert.equal(direct.lobby.tenant,shop)
    direct.leave(false,true)
  }
})
