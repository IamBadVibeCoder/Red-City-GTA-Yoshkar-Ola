import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}
import frontier from '../public/data/frontier42.json' with {type:'json'}

const old=new World(archive,{frontier:null}),w=new World(archive,{frontier})
const when=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
const game=(world,mobile,saved)=>{
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{})
  g.day=when
  g.minutes=676
  return g
}
const snapshot=g=>{g.save();return JSON.parse(JSON.stringify(g.runs))}
const hall=(g,id)=>{
  const d=g.world.doors[id]
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,d.tenants[0])
}
const unit=(g,name)=>{
  const q=g.room.portals.find(o=>o.tenant?.name===name)
  assert.ok(q,name)
  Object.assign(g.player,{x:q.x,z:q.z,ground:q.ground||0})
  assert.equal(g.interaction?.[2].tenant?.name,name)
  g.action()
  assert.equal(g.tenant?.name,name)
}
await warmRooms()
import {localMenu} from '../src/indoors/refreshment.js'
const retail=w.sites.trade48
test('Медведево и Руэм · новая разбивка, пересчёт арендаторов и входов',()=>{
  assert.equal(old.sites.trade48,undefined)
  assert.equal(old.trade48.length,0)
  assert.equal(retail.earlier.length,12)
  assert.equal(retail.doors.length,30)
  assert.equal(retail.doors.filter(d=>d.stairs).length,27)
  assert.equal(w.trade48.length,23)
  assert.equal(retail.doors.filter(d=>d.id>=retail.first).length,22)
  assert.equal(w.coverage.shared,w.doors.filter(d=>d.tenants.length>1).length)
  assert.deepEqual(w.doors[1108].tenants.map(t=>t.name),['Терешковский','Белита-Витэкс','Йола-маркет','Звезда','Мишутка'])
  for(const id of [1108,1165,1166,1167,1168,1169,1170,1294]){
    assert.equal(w.doors[id].b.id,old.doors[id].b.id)
    assert.equal(dist(w.doors[id],old.doors[id]),0)
  }
  for(const t of w.trade48){
    assert.equal(businessHours(t).listed,true,t.name)
    const ds=retail.doors.filter(d=>d.tenants.includes(t))
    assert.equal(ds.length,1,t.name)
    assert.ok(contains(t.x,t.z,ds[0].b),t.name)
  }
  for(const {old:a,d,t} of retail.earlier){
    assert.equal(old.doors[a.id].tenants.filter(u=>u.name===a.name&&u.type===a.type).length,1,a.name)
    assert.equal(d.b.doors.filter(o=>o.tenants.includes(t)).length,1,a.name)
  }
})
test('Марши и улица · все входы со смещением в обе стороны, нет препятствий от дороги до порога',t=>{
  const g=game(w,true),fixtures=new Fixtures(w)
  let checks=0
  for(const d of retail.doors){
    trackWood(w,d)
    fixtures.refresh(d)
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>=2,d.id+' маршрут')
    for(let i=1;i<path.length;i++){
      const p=path[i-1],q=path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=w.floor(x,z)
        assert.ok(!w.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' путь '+[x,z])
        checks++
      }
    }
    for(const delta of [-.35,0,.35]){
      const {x,z}=d.stairs?.at(delta,.72)??{x:d.x+d.nx*1.12-delta*d.nz,z:d.z+d.nz*1.12+delta*d.nx}
      const ground=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.37,ground),d.id+' на крыльце')
      if(d.stairs)assert.ok(Math.abs(ground-d.stairs.height)<.03,d.id+' высота')
      Object.assign(g.player,{x,z,ground,car:null})
      assert.equal(g.interaction?.[2]?.id,d.id,'Неверный вход у '+d.id+' при смещении '+delta)
    }
  }
  t.diagnostic(checks+' замеров')
})
test('Витрины и вывески у трёх корпусов · оба уровня детализации',()=>{
  for(const [id,title] of [[8290,'Томас'],[7951,'Звезда'],[10426,'Пятёрочка']]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),id)
        tris+=batch.idx.length/3
      }
      assert.ok(tris>=(detail?1000:200)&&tris<25000,id+' '+tris)
      if(detail)assert.ok(g.signs.some(s=>s[0]===title),title+' '+g.signs.map(s=>s[0]).join('/'))
    }
  }
})
test('Все перенесённые кассы и прежние названия загружаются напрямую на ПК и телефоне',()=>{
  for(const mobile of [false,true])for(const {old:a,d,t} of retail.earlier){
    const g=game(old,mobile),door=old.doors[a.id],shop=door.tenants.find(u=>u.name===a.name&&u.type===a.type)
    Object.assign(g.player,{x:door.x+door.nx,z:door.z+door.nz,car:null})
    g.money=973301
    g.enter(door,shop)
    const till=g.till,saved=snapshot(g)
    g.leave()
    const h=game(w,mobile,structuredClone(saved))
    assert.equal(h.tenant?.name,t.name,a.name)
    assert.equal(h.door?.id,d.id,a.name)
    assert.equal(h.money,973301)
    assert.equal(h.till,till,a.name)
    const current=snapshot(h).explore
    assert.equal(updatedEntrance(w,current),current)
    h.leave()
    assert.ok(dist(h.player,d)<4&&!w.blocked(h.player.x,h.player.z,.38,w.floor(h.player.x,h.player.z)),t.name)
    const corrupt=structuredClone(saved.explore)
    corrupt.interior.x+=5
    assert.equal(updatedEntrance(w,corrupt),corrupt)
  }
})
test('Вход из старой галереи сохраняет обратную дверь и кассу при разделении арендаторов',()=>{
  for(const name of ['Ozon','Авиценна-8','София','Алко-сервис']){
    const g=game(old,true)
    hall(g,1108)
    unit(g,name)
    const {d,t}=retail.earlier.find(({old:o})=>o.name===name)
    const till=g.till,saved=snapshot(g)
    g.leave();g.leave()
    const h=game(w,true,saved)
    assert.equal(h.door?.id,d.id,name)
    assert.equal(h.tenant?.name,t.name,name)
    assert.equal(h.till,till)
    assert.equal(h.lobby?.door.id,1108)
    h.leave()
    assert.equal(h.tenant?.type,'mall')
    assert.equal(h.interaction?.[2]?.tenant?.name,t.name)
    h.leave()
    assert.ok(dist(h.player,w.doors[1108])<4)
  }
})
import {access} from './floor-access.js'
test('Продавцы и выходы доступны во всех залах торговых групп',()=>{
  let n=0
  for(const d of retail.doors)for(const t of d.tenants){
    const r=makeRoom(d,t)
    try{
      const path=access(r),msg=d.id+' '+t.name
      assert.ok(path(r.counter)&&path(r.exit),msg)
      for(const q of r.portals||[])assert.ok(path(q.tenant?q:{x:q.x,z:q.z-.963}),msg+' '+q.tenant?.name)
      n++
    }finally{r.dispose()}
  }
  assert.ok(retail.doors.some(d=>d.id===1168&&d.tenants.some(t=>t.name==='Общественная приёмная')))
  assert.equal(n,47)
})
import {localGoods} from '../src/indoors/goods.js'
test('В Руэме один этаж, в Медведеве коридор помещается по ширине крыла',()=>{
  const grocery=w.doors[1294],b=grocery.b
  assert.equal(b.levels,1)
  assert.equal(b.roofShape,'hipped')
  const shop=makeRoom(grocery)
  assert.ok(shop.profile.ruem48&&shop.width<32.2&&shop.depth<15.03)
  assert.equal(shop.profile.evidence,'hall')
  assert.ok(shop.height<b.h)
  shop.dispose()
  const arcade=makeRoom(w.doors[1108])
  assert.ok(arcade.width<16.94&&arcade.depth<41.76)
  assert.ok(arcade.portals.filter(q=>q.tenant).length>=12)
  arcade.dispose()
})
test('Адресные товары и касса каждой кухни',()=>{
  const visit=(key,name)=>{
    const d=retail.doors.find(d=>d.trade48.key===key)
    const t=name?d.tenants.find(t=>t.name===name):d.tenants[0]
    return {tenant:t,room:makeRoom(d,t),door:d}
  }
  for(const [key,name,id] of [['tomas',null,'fish-food'],['corner','Мишутка','kid-hood'],
    ['rainbow',null,'mascara'],['farmari','Киви Фото','photo-print']]){
    const g=visit(key,name)
    assert.ok(localGoods(g.tenant).some(q=>q.id===id))
    g.room.dispose()
  }
  for(const [key,first] of [['deli','pie'],['lunch','olivier']]){
    const g=visit(key),menu=localMenu(g)
    assert.equal(menu[0]?.id,first)
    assert.ok(menu.length>=10&&menu.every(q=>q.price>0&&q.heal>0))
    assert.equal(g.room.profile.evidence,'hall')
    g.room.dispose()
  }
})
