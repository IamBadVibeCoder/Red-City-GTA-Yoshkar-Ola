import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {makeRoom} from '../src/indoors/index.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),q=w.sites.pushkin60
const front=key=>q.doors.find(d=>d.pushkin60.key===key)
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=785
  return g
}
function visit(g,d,hall){
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,hall)
}
await warmRooms()

test('Первомайская, 111 и Пушкина, 34А. Два самостоятельных корпуса и входы в обход галереи',()=>{
  assert.equal(q.doors.length,7)
  assert.equal(w.pushkin60.length,30)
  assert.equal(front('first'),w.doors[1106])
  assert.equal(front('second'),w.doors[400])
  assert.equal(front('salon').tenants[0].name,'Надежда')
  assert.equal(front('sport').tenants[0].name,'Sky Par')
  assert.equal(front('corner').retailEntry.door,front('second'))
  assert.equal(front('first').stairs,front('windows').stairs)
  assert.equal(front('first').stairs.count,9)
  assert.equal(front('salon').stairs.count,6)
  assert.ok(closedAt({day:3,minutes:1103},front('windows'),front('windows').tenants[0]))
  for(const d of q.doors){
    assert.equal(d.b.id,['first','sport','windows','tools'].includes(d.pushkin60.key)?7948:782)
    assert.ok(!w.blocked(d.x+d.nx,d.z+d.nz,.382),d.id)
    for(const a of d.b.doors)if(a!==d)assert.ok(dist(a,d)>4.12,[a.id,d.id])
  }
})

test('Оба входа в корпус 2 ведут в одну галерею. Сохранение помнит сторону выхода',()=>{
  const hall=front('second').tenants[0]
  for(const key of ['second','corner']){
    const d=front(key),g=game(true),other=front(key==='second'?'corner':'second')
    visit(g,d,hall)
    assert.equal(g.otherExit?.id,other.id)
    assert.equal(g.room.directory.length,14)
    g.save()
    const resumed=game(true,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.otherExit?.id,other.id)
    resumed.leave()
    assert.ok(dist(resumed.player,d)<4)
    g.leave(true,false,other)
    assert.ok(dist(g.player,other)<4)
  }
})

test('У каждого отдела есть одна дверь с правильного этажа. Из коридора достижимы касса и выход',()=>{
  for(const key of ['first','second']){
    const d=front(key),t=d.tenants.find(t=>t.type==='department_store'),g=game(true)
    visit(g,d,t)
    const r=g.room,b=r.balcony,units=r.portals.filter(p=>p.tenant)
    const totals=key==='first'?[8,5,4,2,2]:[4,3,4,3]
    assert.equal(units.length,totals.reduce((a,b)=>a+b))
    assert.equal(r.directory.length,units.length)
    assert.equal(new Set(units.map(p=>p.tenant)).size,units.length)
    assert.ok(r.width*r.depth<r.footprint)
    for(let n=-1;n<totals.length-1;n++){
      const f=b?.flights.find(a=>a.to===n*b.rise)
      const level=b?n*b.rise:0
      const reachable=access(r,level,n<0?{x:b.basement.x,z:b.start+.91}:n?{x:f.x,z:f.end-.91}:r.start)
      if(!n)assert.ok(reachable(r.counter)&&reachable(r.exit))
      const here=units.filter(a=>a.ground===level)
      assert.equal(here.length,totals[n+1])
      for(const p of here){
        assert.ok(reachable(p),p.tenant.name)
        assert.equal(p.tenant.level||1,n===-1?-1:n+1,p.tenant.name)
        assert.ok(!r.blocked(p.x,p.z,.394,level),p.tenant.name)
        Object.assign(g.player,{x:p.x,z:p.z,ground:level})
        assert.ok(g.interaction?.[2]===p,p.tenant.name)
      }
    }
    g.leave()
    assert.ok(dist(g.player,d)<4)
  }
})

test('От входа до верхнего этажа и в цоколь, в отдел и обратно без выбора этажа',test=>{
  let frames=0
  for(const [key,target] of [['first','Орфей'],['first','Грета'],['second','Мастер образа'],['second','Fox Art']])for(const mobile of [false,true]){
    const d=front(key),hall=d.tenants.find(t=>t.type==='department_store')
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    visit(g,d,hall)
    const b=g.room.balcony,unit=g.room.portals.find(q=>q.tenant?.name===target)
    const close=y=>assert.ok(Math.abs(p.ground-y)<.001)
    function walk(x,z){
      for(let i=0;i<2100&&dist(p,{x,z})>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        const y=p.ground
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(Math.abs(y-p.ground)<.117&&!p.climb&&!p.y,target)
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    const cellar=unit.ground<0,flights=cellar?[b.basement]:b.flights.filter(a=>a.from>=0)
    const start=cellar?-5.4:5.4,finish=-start
    for(const f of flights){
      walk(0,start)
      walk(f.x,start)
      walk(f.x,finish)
      close(cellar?f.from:f.to)
      walk(0,finish)
    }
    walk(unit.x,finish)
    walk(unit.x,unit.z)
    close(unit.ground)
    assert.ok(g.interaction?.[2]===unit)
    g.action()
    assert.ok(g.tenant===unit.tenant&&g.lobby?.tenant===hall)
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
    assert.ok(g.tenant===hall)
    walk(unit.x,finish)
    walk(0,finish)
    for(const f of flights.slice().reverse()){
      walk(0,finish)
      walk(f.x,finish)
      walk(f.x,start)
      close(cellar?f.to:f.from)
      walk(0,start)
    }
    walk(0,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    if(g.interaction?.[1]==='exit'&&g.otherExit)g.leave()
    else g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
  test.diagnostic(frames+' шагов симуляции')
})

test('Перенос отделов Пушкинского по прежним именам и координатам при загрузке старого сохранения',()=>{
  const d=front('first'),lobby=q.earlier.find(v=>v.d===d&&v.old.type==='department_store').old
  for(const {old,d,t} of q.earlier){
    const location={x:old.x,z:old.z,yaw:0}
    const move=interior=>updatedEntrance(w,{location,interior})
    const out=move(old)
    assert.equal(out.interior.name,t.name)
    assert.equal(out.interior.id,d.id)
    assert.ok(dist(out.location,d)<2)
    assert.equal(move({...old,x:old.x+1}).location,location)
    assert.equal(move({...old,name:'Иное заведение'}).location,location)
  }
  const earlier=q.earlier.filter(v=>v.old.type!=='department_store'&&v.d.b===d.b)
  assert.equal(earlier.length,3)
  for(const {old,t} of earlier){
    const location={x:lobby.x+.53,z:lobby.z+.71,yaw:0}
    const g=game(true,{explore:{location,day:4,minutes:805,hp:79,interior:{...old,lobby}}})
    assert.equal(g.tenant?.name,t.name,t.name)
    assert.ok(g.lobby?.tenant===d.tenants.find(v=>v.type==='department_store'),t.name)
    g.leave()
    const unit=g.room.portals.find(p=>p.tenant===t)
    assert.equal(g.player.ground,unit.ground,t.name)
    assert.ok(dist(g.player,unit)<.15,t.name)
    g.leave()
    assert.ok(dist(g.player,d)<4)
  }
})

test('Прилавки доступны, геометрия витрин отделов помещается в зал',()=>{
  for(const d of q.doors)for(const t of d.tenants){
    if(t.type==='department_store')continue
    const r=makeRoom(d,t)
    try{
      const path=access(r)
      assert.ok(path(r.counter)&&path(r.exit),t.name)
      for(const m of r.scene.children)if(m.isMesh&&m.isInstancedMesh){
        assert.ok(m.instanceMatrix.array.every(Number.isFinite),t.name)
        checkBounds(m,r,t.name)
      }
    }finally{r.dispose()}
  }
})
