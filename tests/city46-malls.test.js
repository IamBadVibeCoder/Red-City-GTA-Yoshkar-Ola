import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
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

import {earlierMalls,replacedMalls} from '../src/geo/malls46.js'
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
test('ДаНада и Ананас · объёмы, вывески, входы, торговые часы и доступ с улицы',t=>{
  const fixtures=new Fixtures(w),list=directory(w)
  const west=w.buildings[29579],east=w.buildings[30692],pickup=w.buildings[8674]
  assert.deepEqual(east.volumes.map(p=>[p.levels,p.h]),[[14,43.9],[1,5]])
  assert.deepEqual(east.porches.map(p=>[p.stairNo,p.i,p.u]),[[1,3,6.59],[2,3,36.08],[3,7,5.13]])
  assert.equal(east.volumes[0].porches.length,3)
  assert.equal(east.volumes[1].doors.length,8)
  assert.equal(west.doors.length,1)
  assert.ok(west.doors[0].nx>.99)
  assert.ok(east.doors.find(d=>d.id===2452).nz>.93)
  assert.equal(w.mallBranches.length,22)
  assert.equal(pickup.doors.find(d=>d.tenants[0]?.name==='Wildberries').nx<-.52,true)
  const doors=[...west.doors,...east.doors,...pickup.doors.filter(d=>d.tenants.length),
    ...[2319,2320,7496,7547,2065].map(i=>w.doors[i])]
  for(const id of [2319,2320,7496,7547])assert.ok(w.doors[id].nz>.9)
  assert.ok(w.doors[2065].nx>.99)
  let moves=0
  for(const d of doors){
    for(const shop of d.tenants){
      if(w.mallBranches.includes(shop)){
        assert.ok(contains(shop.x,shop.z,d.b),d.id+' '+shop.name)
        assert.ok(businessHours(shop).listed,shop.name)
        assert.ok(search(list,shop.name,d).some(row=>row.door===d),shop.name)
      }
    }
    const row=list.find(o=>o.door===d)
    if(row){
      const p=targetFor(w,row,d)
      assert.ok(dist(p,d)<3&&!w.blocked(p.x,p.z,.37),d.id+' цель')
    }
    trackWood(w,d)
    fixtures.refresh(d)
    const a=approachPath(w,d)
    assert.ok(a?.path.length>=2,d.id+' маршрут')
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=w.floor(x,z)
        assert.ok(!w.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' путь '+[x,z])
        moves++
      }
    }
  }
  for(const b of [east,west])for(const detail of [false,true]){
    const g=new District(w)
    building(g,b,detail)
    let tris=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite),b.id)
      tris+=batch.idx.length/3
    }
    assert.ok(tris>200&&tris<22000,b.id+' '+tris)
    if(detail)assert.ok(g.signs.some(s=>s[0]===(b===east?'Ананас':'smart     •     Низкие цены')))
  }
  t.diagnostic(doors.length+' входов, '+moves+' замеров')
})
test('Аптека на Лебедева, 51, подъезд №5 и каждое соседнее заведение открываются у своей двери',()=>{
  const g=game(w,true)
  for(const id of [7231,2319,2320,7496,7547,2065,2064,1199,w.doors.find(d=>d.b?.prokhorova46&&d.tenants[0]?.name==='Wildberries').id]){
    const d=w.doors[id]
    for(const lateral of [-.35,0,.35]){
      const x=d.x+d.nx*1.45-lateral*d.nz,z=d.z+d.nz*1.45+lateral*d.nx
      Object.assign(g.player,{x,z,ground:w.floor(x,z),car:null})
      assert.equal(g.interaction?.[2]?.id,id,'Неверный вход у '+id+' при смещении '+lateral)
    }
  }
  for(const [id,label] of [[29993,'Сернурский сырзавод'],[29659,'Ozon'],[8674,'WB']]){
    const g=new District(w)
    building(g,w.buildings[id],true)
    assert.ok(g.signs.some(s=>s[0]===label))
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),label)
  }
})
test('Каждый уровень на Западной, 30 имеет свою витрину, открытый проход и обратную лестницу',()=>{
  const d=w.doors[2047],r=makeRoom(d),b=r.balcony
  assert.ok(b&&b.flights.length===3&&b.basement)
  assert.ok(r.height<=d.b.h)
  const levels=new Map([['Эконом',-1],['Smart',0],['DDX Fitness',1],['Warpoint',2],['Фан Кидс',2],['Аура',2]])
  for(const [name,n] of levels){
    const portal=r.portals.find(q=>q.tenant?.name===name)
    assert.equal(portal.ground,n*b.rise)
  }
  for(const f of b.flights){
    for(const dir of [-1,1]){
      let y=dir===1?f.from:f.to
      for(let j=0;j<=143;j++){
        const t=dir===1?j/143:1-j/143
        const z=f.start+.67-(f.start-f.end+1.34)*t
        assert.ok(!r.blocked(f.x,z,.396,y))
        const next=r.floor(f.x,z,y)
        assert.ok(Math.abs(next-y)<.045)
        assert.ok(r.headroom(f.x,z,next)-next>2.66)
        y=next
      }
      assert.equal(y,dir===1?f.to:f.from)
    }
    assert.ok(r.blocked(f.x,f.start+.09,.38,f.to))
    assert.ok(r.blocked(f.x,f.end-.09,.38,f.from))
  }
  r.dispose()
})
test('Лестницы от цоколя к третьему этажу и обратно проходятся обычной ходьбой с обоими профилями',()=>{
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player
    hall(g,2047)
    const b=g.room.balcony
    const walk=(x,z)=>{
      for(let j=0;j<595&&dist(p,{x,z})>.084;j++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        g.step(1/36,{forward:1})
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    const stairs=(f,up)=>{
      const hi=f.end-1.42,lo=f.start+1.42
      walk(0,up?lo:hi)
      walk(f.x,p.z)
      walk(f.x,up?hi:lo)
      assert.equal(p.ground,up?f.to:f.from)
      walk(0,p.z)
    }
    const shop=name=>{
      const v=g.room.portals.find(o=>o.tenant?.name===name)
      walk(v.x,p.z)
      walk(v.x,v.z)
      assert.equal(g.interaction?.[2].tenant?.name,name)
      g.action()
      assert.equal(g.tenant?.name,name)
      walk(g.room.exit.x,g.room.exit.z)
      g.action()
      assert.equal(g.door?.id,2047)
      assert.equal(g.player.ground,v.ground)
      assert.equal(g.interaction?.[2]?.tenant?.name,name)
      walk(v.x,-5.43)
      walk(0,p.z)
    }
    stairs(b.basement,false)
    shop('Эконом')
    stairs(b.basement,true)
    stairs(b.flights[0],true)
    shop('DDX Fitness')
    stairs(b.flights[1],true)
    shop('Фан Кидс')
    stairs(b.flights[1],false)
    stairs(b.flights[0],false)
    walk(0,g.room.exit.z)
    g.action()
    assert.equal(g.room,null)
  }
})
test('Оба старых подъезда и все отдельные магазины возобновляют прежние сохранения без замены номера кассы',()=>{
  const replace=new Map(replacedMalls)
  for(const mobile of [false,true]){
    for(const id of [7412,7413,7414,7415,7416]){
      const g=game(old,mobile),d=old.doors[id]
      Object.assign(g.player,{x:d.x,z:d.z,car:null})
      g.enter(d,{type:'residential',name:d.label})
      g.changeFloor(3)
      g.money=173998
      const saved=snapshot(g)
      g.leave()
      const h=game(w,mobile,saved)
      assert.equal(h.door?.id,w.doors[id].previousLobby??id)
      assert.equal(h.room.home.levels,14)
      assert.equal(h.room.home.level,3)
      assert.equal(h.money,173998)
      h.leave()
      assert.ok(!w.blocked(h.player.x,h.player.z,.38),id+' выход')
    }
    for(const [id] of [...earlierMalls,[2451],[2455]]){
      const d=old.doors[id]
      for(const shop of d.tenants){
        const g=game(old,mobile)
        Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null})
        g.enter(d,shop)
        const till=g.till
        const saved=snapshot(g)
        g.leave()
        const h=game(w,mobile,saved),alias=replace.get(id)
        assert.equal(h.tenant?.name,alias?.[0]===shop.name?alias[1]:shop.name)
        assert.equal(h.door?.id,id)
        assert.equal(h.till,till)
        const current=snapshot(h).explore
        assert.equal(updatedEntrance(w,current),current)
        h.leave()
      }
    }
  }
})
test('Сохранения внутри магазина сохраняют уровень галереи, включая старые общие двери',()=>{
  for(const [world,id,name] of [[old,2047,'DDX Fitness'],[old,2452,'Вита Экспресс'],[old,2452,'Дом.ru'],[w,2047,'Эконом'],[w,2047,'Warpoint']]){
    const g=game(world,true)
    hall(g,id)
    unit(g,name)
    const saved=snapshot(g)
    g.leave();g.leave()
    const h=game(w,true,saved)
    assert.equal(h.tenant?.name,name==='Дом.ru'?'T2':name)
    assert.equal(h.lobby?.door.id,id)
    h.leave()
    assert.equal(h.tenant?.type,'mall')
    assert.equal(h.interaction?.[2]?.tenant?.name,name==='Дом.ru'?'T2':name)
    h.leave()
    assert.ok(dist(h.player,w.doors[id])<4)
  }
})
