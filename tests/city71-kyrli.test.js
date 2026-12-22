import {streetEdges} from '../tools/city64/street-edges.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {approachPath} from '../src/geo/walk.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {order,localMenu,stationMenu} from '../src/indoors/refreshment.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=919
  return g
}
function visit(g,d,tenant){
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,tenant)
}

test('В «Синема Эл» касса продаёт билеты, кинобар выдаёт снеки только у стойки',()=>{
  const d=w.doors[1370],t=d.tenants.find(t=>t.type==='cinema')
  assert.equal(t.level,3)
  for(const mobile of [false,true]){
    const g=game(mobile)
    visit(g,d,t)
    g.money=1800
    const r=g.room,b=r.objects.find(o=>o.menu==='cinemaEL')
    assert.ok(b&&r.screen&&r.profile.evidence==='part')
    assert.equal(r.screen.duration,36)
    assert.equal(r.profile.code,'cinemaEL')
    assert.ok(!r.blocked(b.x,b.z,.411))
    const menu=stationMenu(g,b)
    assert.deepEqual(menu.map(o=>o.id),['popcorn','cola','still','applejuice'])
    assert.equal(localMenu(g).length,0)
    Object.assign(g.player,r.counter)
    assert.equal(g.interaction?.[1],'counter')
    assert.ok(!order(g,r,'popcorn',true,b))
    Object.assign(g.player,b)
    assert.equal(g.interaction?.[2],b)
    assert.ok(!order(g,r,'popcorn',true,{...b}))
    const paid=order(g,r,'popcorn',true,b)
    assert.equal(paid.item,menu[0])
    assert.equal(g.inventory[paid.item.title],1)
    assert.equal(g.money,1800-paid.item.price)
    assert.ok(!g.cinema)
    g.leave()
  }
})

test('По обеим лестницам двух торговых центров пешком до отдела и обратно с сохранением',ctx=>{
  let frames=0
  for(const [id,target] of [[1946,'Этажи'],[1946,'Новинка'],[1373,'Синема Эл']])for(const mobile of [false,true]){
    const d=w.doors[id],hall=d.tenants.find(t=>t.type==='department_store')
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    visit(g,d,hall)
    const b=g.room.balcony,unit=g.room.portals.find(q=>q.tenant?.name===target)
    const close=y=>assert.ok(Math.abs(p.ground-y)<.001,target)
    function walk(x,z){
      for(let i=0;i<1200&&dist(p,{x,z})>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        const y=p.ground
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(Math.abs(y-p.ground)<.117&&!p.climb&&!p.y,target)
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    const below=unit.ground<0
    const flights=b.flights.filter(a=>below?a.from<0:a.from>=0)
    const start=below?-5.407:5.407,finish=-start
    if(id===1373){walk(-4.576,finish);walk(0,finish)}
    for(const f of flights){
      walk(0,start)
      walk(f.x,start)
      walk(f.x,finish)
      close(below?f.from:f.to)
      walk(0,finish)
    }
    walk(unit.x,finish)
    walk(unit.x,unit.z)
    close(unit.ground)
    assert.equal(g.interaction?.[2],unit)
    g.action()
    assert.ok(g.tenant===unit.tenant&&g.lobby?.tenant===hall,target)
    walk(g.room.counter.x,g.room.counter.z)
    g.save()
    const resumed=game(mobile,JSON.parse(JSON.stringify(g.runs)))
    assert.ok(resumed.tenant===g.tenant&&resumed.lobby?.tenant===hall)
    resumed.leave()
    assert.equal(resumed.player.ground,unit.ground)
    assert.ok(dist(resumed.player,unit)<.15)
    resumed.leave()
    walk(g.room.exit.x,g.room.exit.z)
    g.action()
    close(unit.ground)
    assert.equal(g.tenant,hall)
    walk(unit.x,finish)
    walk(0,finish)
    for(const f of flights.slice().reverse()){
      walk(0,finish)
      walk(f.x,finish)
      walk(f.x,start)
      close(below?f.to:f.from)
      walk(0,start)
    }
    if(id===1373){
      walk(0,finish)
      walk(-4.576,finish)
      walk(-4.576,-g.room.exit.z)
    }else walk(0,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
  ctx.diagnostic(frames+' шагов симуляции')
})

test('Старые ключи касс и дверей сохраняются в обоих ТЦ и «Астроне»',()=>{
  const {earlier}=w.sites.kyrli71
  assert.deepEqual([...new Set(earlier.map(a=>a.old.id))].sort(),[1371,1373,1915,1946])
  for(const {old,d,t}of earlier){
    const street={location:{x:old.x+.39,z:old.z+.61,yaw:0},money:7851,bank:4265,day:4,minutes:805}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=game(true,{explore:data})
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    g.leave()
    assert.ok(dist(g.player,d)<4)
  }
  for(const id of [1373,1946]){
    const hall=earlier.find(v=>v.d.id===id&&v.old.type==='department_store')
    const r=makeRoom(hall.d,hall.t)
    for(const {door,tenant}of r.directory){
      if(tenant.source==='kyrli71')continue
      const old=earlier.find(v=>v.t===tenant)?.old||{id:door.id,name:tenant.name,type:tenant.type,x:door.x,z:door.z}
      const location={x:hall.old.x+.48,z:hall.old.z+.87,yaw:0}
      const g=game(true,{explore:{location,day:4,minutes:805,hp:79,interior:{...old,lobby:hall.old}}})
      assert.equal(g.tenant?.name,tenant.name,tenant.name)
      assert.equal(g.lobby?.tenant,hall.t)
      g.leave()
      const unit=g.room.portals.find(p=>p.tenant===tenant)
      assert.equal(g.player.ground,unit.ground,tenant.name)
      assert.ok(dist(g.player,unit)<.15,tenant.name)
      g.leave()
      assert.ok(dist(g.player,hall.d)<4)
    }
    r.dispose()
  }
})

test('Оба действующих входа в «Планету мебели» ведут в общую галерею. Сохранение помнит сторону выхода',()=>{
  const hall=w.doors[1373].tenants.find(t=>t.type==='department_store')
  for(const [id,other] of [[1371,1373],[1373,1371]]){
    const d=w.doors[id],g=game(true)
    visit(g,d,hall)
    assert.equal(g.otherExit?.id,other)
    assert.ok(g.room.directory.length>=23)
    g.save()
    const resumed=game(true,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.otherExit?.id,other)
    resumed.leave()
    assert.ok(dist(resumed.player,d)<4)
    const gate=g.room.shopDoors.find(gate=>gate.door.id===other)
    assert.ok(dist(g.player,gate)>15)
    for(const ground of [g.room.balcony.rise,g.room.balcony.rise*2]){
      Object.assign(g.player,{x:gate.x,z:gate.z,ground})
      assert.notEqual(g.interaction?.[1],'exit')
    }
    g.player.ground=0
    assert.equal(g.interaction[2].id,other)
    g.action()
    assert.ok(dist(g.player,w.doors[other])<4)
  }
})

test('Йывана Кырли. Все восемнадцать дверей свободны у порогов, дорожки ведут от тротуаров к крыльцам',()=>{
  const {stairs,doors,first}=w.sites.kyrli71
  const ids=new Set([...stairs,...doors.map(d=>d.id)])
  assert.equal(ids.size,18)
  assert.equal(w.kyrli71.length,25)
  assert.deepEqual(w.doors.slice(first,first+5).map(d=>d.kyrli71.key),['energy','lotos','kitchen','party','simple'])
  assert.deepEqual(w.buildings[29711].porches.map(p=>p.stairNo),[1,2,3])
  for(const [id,road,distance]of streetEdges(w).rows)if(ids.has(id))assert.ok(distance>.38,id+' '+road+' '+distance)
  for(const id of ids){
    const d=w.doors[id]
    assert.ok(approachPath(w,d)?.road,id)
    assert.equal(w.blocked(d.x+2*d.nx,d.z+2*d.nz,.5),false,id)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),t.name)
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
    }
  }
  for(const id of [29711,23532,7956,10532,10782,23154])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})

test('У нового кулинармаркета и приёмной есть свободный подход к стойке',()=>{
  for(const key of ['energy','simple']){
    const d=w.sites.kyrli71.doors.find(d=>d.kyrli71?.key===key),g=game(true)
    visit(g,d,d.tenants[0])
    const r=g.room
    for(let z=r.counter.z;z<r.exit.z;z+=.07)assert.ok(!r.blocked(0,z,.388),key)
    Object.assign(g.player,r.counter)
    assert.equal(g.interaction?.[1],'counter')
    if(key==='simple'){
      const menu=localMenu(g)
      assert.ok(menu.length>=8)
      assert.ok(order(g,r,menu[0].id,true))
      assert.equal(g.inventory[menu[0].title],1)
    }else assert.equal(r.profile.code,'energy71')
    g.leave()
  }
})
