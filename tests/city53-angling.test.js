import {localGoods} from '../src/indoors/goods.js'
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
await warmRooms()

const u=w.sites.angling53
const hall=w.doors[2026],arcade=hall.tenants.find(t=>t.fresh53)
const stores=w.doors.flatMap(d=>d.tenants.filter(t=>t.angling53).map(t=>({d,t})))

test('Шесть магазинов и адресная идентичность двух «Рыболовов»',()=>{
  assert.equal(old.sites.angling53,undefined)
  assert.equal(w.angling53.length,2)
  assert.equal(u.earlier.length,3)
  assert.equal(u.doors.length,4)
  assert.equal(stores.length,6)
  assert.equal(stores.filter(({t})=>t.name==='Рыболов').length,2)
  const codes=new Set(),assortment=new Set()
  for(const {d,t} of stores){
    assert.ok(contains(t.x,t.z,d.b)&&businessHours(t).listed,d.id+' '+t.name)
    const stock=localGoods(t).map(p=>p.id)
    for(const id of ['float','line','spoon'])assert.ok(stock.includes(id),t.name+' '+id)
    assert.ok(stock.length>=8)
    assortment.add(stock.join(' '))
    const r=makeRoom(d,t)
    try{
      assert.equal(r.profile.mode,'angling')
      assert.equal(r.profile.angling,t.angling53)
      codes.add(r.profile.code)
      assert.ok(r.width*r.depth<r.footprint)
      const q=r.objects[0]
      assert.equal(q.prompt,'Сменить цвет приманки')
      assert.equal(r.scene.getObjectByName('Сменный образец').geometry.type,'ShapeGeometry')
      assert.equal(new Set(Array.from({length:4},()=>q.read())).size,4)
    }finally{r.dispose()}
  }
  assert.equal(codes.size,6)
  assert.equal(assortment.size,6)
  const may=stores.find(q=>q.t.angling53==='may'),tour=stores.find(q=>q.t.angling53==='tour')
  assert.equal(may.t.addr,'Первомайская улица, 102')
  assert.equal(may.d.id,2221)
  assert.equal(tour.t.addr,'Ленинский проспект, 68')
  assert.equal(tour.d.id,1316)
  assert.equal(w.doors[306].alternate,303)
  assert.equal(w.doors[306].tenants[0],w.doors[303].tenants[0])
  assert.equal(w.doors[303].tenants[0].name,'Старый Автовокзал')
  assert.equal(hall.tenants.find(t=>t.type==='fishing')?.level,2)
  assert.ok(w.doors[928].nx<-.8&&w.doors[928].nz>.5)
})

test('Вывески четырёх адресов, табличка о переезде и обе дальности видимости',()=>{
  for(const [id,title] of [[29901,'РЫБОЛОВ'],[10498,'РЫБАЛКА • ОТДЫХ • ТУРИЗМ'],
    [785,'ВЕТЛУГА'],[5972,'СУДАЧОК'],[599,'Ленинский, 6 · 2 этаж']]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),id)
        tris+=batch.idx.length/3
      }
      assert.ok(tris>62&&tris<25000,id+' '+tris)
      for(const sign of g.signs){
        assert.ok(typeof sign[0]==='string'&&sign[0].length>0,id+' название')
        assert.ok(sign.slice(1,8).every(Number.isFinite),id+' вывеска '+sign[0])
      }
      if(detail)assert.ok(g.signs.some(s=>s[0]===title),id+' '+title)
    }
  }
})

test('Марш и улица · вход со смещением в обе стороны, нет препятствий от дороги до порога',t=>{
  const g=game(w,true),fixtures=new Fixtures(w)
  let checks=0
  for(const d of u.doors){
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
      const {x,z}=d.stairs?.at(delta,d.stairs.start*.68)??{x:d.x+d.nx*1.12-delta*d.nz,z:d.z+d.nz*1.12+delta*d.nx}
      const ground=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.37,ground),d.id+' на крыльце')
      if(d.stairs)assert.ok(Math.abs(ground-d.stairs.height)<.03,d.id+' высота')
      Object.assign(g.player,{x,z,ground,car:null})
      assert.equal(g.interaction?.[2]?.id,d.id,'Неверный вход у '+d.id+' при смещении '+delta)
    }
  }
  t.diagnostic(checks+' замеров')
})
test('Заход с прежнего места, сохранение позиции, наличности и кассы',()=>{
  for(const mobile of [false,true])for(const {old:a,d,t} of u.earlier){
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
test('По тротуару к прилавку и обратно с клавиатуры и со стика',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player
    for(const {d,t:tenant} of stores){
      const key=tenant.angling53+' '+tenant.name
      const outer=approachPath(w,d)?.path
      assert.ok(outer?.length>=2,key)
      const start=outer.at(-1),dt=mobile?1/30:1/60
      Object.assign(p,{...start,ground:w.floor(start.x,start.z),car:null,speed:0,y:0,vy:0})
      g.minutes=676
      trackWood(w,p)
      g.fixtures.refresh(p)
      g.ui={directory(v){g.visit(v,tenant)},counter(){}}
      function walk(q){
        const n=Math.ceil((dist(p,q)+2.17)/(dt*1.912))
        for(let i=0;i<n&&dist(p,q)>.107;i++){
          g.cameraYaw=Math.atan2(q.x-p.x,p.z-q.z)
          const from=p.ground,keys=mobile?{forward:.784,runBlend:.34}:{forward:1}
          if(g.room)g.step(dt,keys)
          else g.go(dt,keys)
          frames++
          assert.ok(Math.abs(from-p.ground)<.28&&!p.climb&&!p.y,key+' высота '+from+'→'+p.ground)
        }
        assert.ok(dist(p,q)<.11,key+' цель '+[q.x,q.z]+' игрок '+[p.x,p.z])
      }
      for(const q of [...outer].reverse())walk(q)
      assert.equal(g.interaction?.[2]?.id,d.id,key+' дверь')
      g.action()
      if(tenant.hallStand){
        assert.equal(g.tenant,d.tenants[0])
        assert.equal(g.interaction?.[2].seller,tenant)
        assert.equal(g.room.profile.code,'hall62')
        g.leave()
        assert.ok(!g.room&&dist(p,d)<3.7,key+' выход')
        continue
      }
      assert.equal(g.tenant?.name,tenant.name,key)
      const r=g.room
      walk(r.counter)
      assert.equal(g.interaction?.[1],'counter',key+' стойка')
      walk(r.exit)
      assert.equal(g.interaction?.[1],'exit',key+' выход')
      g.action()
      assert.ok(!g.room&&dist(p,d)<3.7,key+' возврат')
      for(const q of outer.slice(1))walk(q)
    }
  }
  t.diagnostic(frames+' кадров')
})

test('Второй этаж O`fresh, через аркаду в отдел 6 и обратно с сохранением',()=>{
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player,dt=mobile?1/30:1/60
    Object.assign(p,{x:hall.x+hall.nx,z:hall.z+hall.nz,car:null,ground:0})
    g.enter(hall,arcade)
    const b=g.room.balcony
    assert.ok(b&&b.rise>3.9)
    const walk=(x,z)=>{
      for(let i=0;i<875&&dist(p,{x,z})>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        const y=p.ground
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        assert.ok(Math.abs(y-p.ground)<.117&&!p.climb&&!p.y)
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    const up=g.room.portals.find(q=>q.tenant?.type==='fishing')
    assert.ok(up&&up.ground===b.rise)
    const left=up.x
    walk(0,b.start+1.366)
    walk(b.x,p.z)
    walk(b.x,b.end-.943)
    assert.equal(p.ground,b.rise)
    walk(left,p.z)
    walk(left,up.z)
    assert.equal(g.interaction[1],'unit')
    assert.equal(g.interaction[2].tenant,up.tenant)
    g.action()
    assert.equal(g.tenant,up.tenant)
    assert.equal(g.lobby.tenant,arcade)
    walk(0,g.room.counter.z)
    const h=game(w,mobile,snapshot(g))
    assert.equal(h.tenant,g.tenant)
    assert.equal(h.lobby.tenant,arcade)
    h.leave()
    assert.equal(h.player.ground,b.rise)
    h.leave()
    walk(g.room.exit.x,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.equal(p.ground,b.rise)
    assert.equal(g.tenant,arcade)
    assert.equal(g.interaction?.[2].tenant,up.tenant)
    walk(left,b.end-1.153)
    walk(b.x,p.z)
    walk(b.x,b.start+1.383)
    assert.equal(p.ground,0)
    walk(0,p.z)
    walk(0,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.equal(g.room,null)
  }
})
