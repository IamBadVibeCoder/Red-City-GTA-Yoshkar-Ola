import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {businessHours,closedAt} from '../src/geo/opening-hours.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {makeRoom} from '../src/indoors/index.js'
import {localGoods} from '../src/indoors/goods.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),q=w.sites.medCentres57
const front=key=>q.doors.find(d=>d.medCentres57.key===key)
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
function visit(g,d,hall){
  Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
  g.enter(d,hall)
}
await warmRooms()

test('Медведево. Отдельные входы аптеки и Ozon, лестницы и непрерывные пандусы',()=>{
  assert.equal(q.doors.length,4)
  assert.equal(w.medCentres57.length,18)
  assert.equal(front('med'),w.doors[1156])
  assert.equal(front('parcel'),w.doors[1306])
  assert.equal(front('parcel').tenants.length,1)
  assert.equal(front('drug').tenants[0].name,'Максавит')
  assert.equal(front('drug').tenants[0].type,'pharmacy')
  assert.equal(front('parcel').tenants[0].type,'outpost')
  for(const d of q.doors){
    assert.ok(d.stairs&&d.b.medCentres57)
    for(const s of [d.stairs,d.slope57,d.corner57].filter(Boolean)){
      let y=s.height
      for(let j=1;j<=120;j++){
        // The wall and the end rail are solid. Sweep the entire usable
        // centreline with one player radius of clearance at each end.
        const first=s===d.stairs?.42:0,last=s===d.corner57?s.depth-.44:s.depth
        const point=s.at(0,first+(last-first)*j/120)
        assert.ok(!w.blocked(point.x,point.z,.35),[d.id,j,point.x,point.z])
        const next=w.floor(point.x,point.z,y)
        assert.ok(Math.abs(next-y)<.17,[d.id,j,y,next])
        y=next
      }
      if(s===d.slope57)assert.ok(Math.abs(y)<.01)
    }
  }
})

test('У каждого отдела есть одна дверь с правильного этажа. Из коридора достижимы касса и выход',()=>{
  for(const key of ['med','novo']){
    const d=front(key),t=d.tenants.find(t=>t.type==='mall'),g=game(true)
    visit(g,d,t)
    const r=g.room,b=r.balcony,units=r.portals.filter(p=>p.tenant)
    assert.equal(units.length,key==='med'?10:13)
    assert.equal(r.directory.length,units.length)
    assert.equal(new Set(units.map(p=>p.tenant)).size,units.length)
    assert.ok(r.width*r.depth<r.footprint)
    for(const n of b?[-1,0,1,2]:[0]){
      const f=b?.flights.find(a=>a.to===n*b.rise)
      const level=b?n*b.rise:0
      const reachable=access(r,level,n<0?{x:b.basement.x,z:b.start+.91}:n?{x:f.x,z:f.end-.91}:r.start)
      if(!n)assert.ok(reachable(r.counter)&&reachable(r.exit))
      const here=units.filter(a=>a.ground===level)
      assert.equal(here.length,b?[2,4,4,3][n+1]:10)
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

test('От проходной до цоколя и мансарды, в отдел и обратно без выбора этажа',test=>{
  let frames=0
  for(const target of ['Забава','Шаг за шагом'])for(const mobile of [false,true]){
    const d=front('novo'),hall=d.tenants.find(t=>t.type==='mall')
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    visit(g,d,hall)
    const b=g.room.balcony,unit=g.room.portals.find(q=>q.tenant?.name===target)
    const close=y=>assert.ok(Math.abs(p.ground-y)<.001)
    function walk(x,z){
      for(let i=0;i<1300&&dist(p,{x,z})>.084;i++){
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
    g.action()
    assert.ok(!g.room&&dist(g.player,d)<4)
  }
  test.diagnostic(frames+' шагов симуляции')
})

test('Миграция «Нового» и «Медведево» сохраняет старые входы из общего зала и с улицы',()=>{
  for(const {old,d,t} of q.earlier){
    const location={x:old.x,z:old.z,yaw:0}
    const move=s=>updatedEntrance(w,{location,interior:s})
    const out=move(old)
    assert.equal(out.interior.name,t.name)
    assert.equal(out.interior.id,d.id)
    assert.ok(dist(out.location,d)<2)
    assert.equal(move({...old,x:old.x+1}).location,location)
    assert.equal(move({...old,name:'Иное заведение'}).location,location)
    if(t.type!=='mall'){
      const lobby=q.earlier.find(a=>a.old.type==='mall'&&a.old.id===old.id)
      const changed=move({...old,lobby:lobby.old})
      assert.equal(changed.interior.lobby.id,lobby.d.id)
      assert.equal(changed.interior.id,d.id)
      assert.equal(changed.interior.name,t.name)
      assert.equal(move({...old,lobby:{...lobby.old,x:lobby.old.x+1}}).location,location)
    }
  }
  const ozon=front('parcel'),lobby=q.earlier.find(a=>a.old.id===1306&&a.old.type==='mall')
  const s={...lobby.old,name:'Ozon',type:'outpost',lobby:lobby.old}
  const out=updatedEntrance(w,{location:{x:s.x,z:s.z,yaw:0},interior:s})
  assert.equal(out.interior.id,ozon.id)
  assert.equal(out.interior.lobby.id,lobby.d.id)
})

test('Прилавки доступны, геометрия витрин отделов помещается в зал',()=>{
  for(const d of q.doors)for(const t of d.tenants){
    if(t.type==='mall')continue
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

test('Старое сохранение в отделе возвращает игрока в новый зал на этаж этого отдела',()=>{
  let count=0
  for(const key of ['novo','med']){
    const d=front(key),lobby=q.earlier.find(v=>v.d===d&&v.old.type==='mall').old
    const location={x:lobby.x+.53,z:lobby.z+.71,yaw:0}
    const earlier=q.earlier.filter(v=>v.old.id===lobby.id&&v.old.type!=='mall')
    if(key==='novo')earlier.push({old:{...lobby,name:'Ozon',type:'outpost'},t:front('parcel').tenants[0]})
    for(const {old,t} of earlier){
      const g=game(true,{explore:{location,day:4,minutes:645,hp:79,interior:{...old,lobby}}})
      assert.equal(g.tenant?.name,t.name,t.name)
      assert.ok(g.lobby?.tenant===d.tenants.find(v=>v.type==='mall'),t.name)
      g.leave()
      const unit=g.room.portals.find(p=>p.tenant===t)
      assert.equal(g.player.ground,unit.ground,t.name)
      assert.ok(dist(g.player,unit)<.15,t.name)
      g.leave()
      assert.ok(dist(g.player,d)<4)
      count++
    }
  }
  assert.equal(count,5)
})

test('У касс продаются товары по профилю. График фотоателье сверяется с табличкой',()=>{
  const units=q.doors.flatMap(d=>d.tenants)
  const expected={
    'ФотоMania':['photo-print','copy-a4'],'Рукодельница':['skein','zipper'],
    'Чудотворец':['lace','insole'],'Непоседа':['kid-hood','kid-scarf'],'Экономка':['phone-case','glass']
  }
  for(const [name,items] of Object.entries(expected)){
    const t=units.find(q=>q.name===name)
    assert.ok(businessHours(t).listed,name)
    assert.ok(items.every(id=>localGoods(t).some(a=>a.id===id)),name)
  }
  const solar=units.find(t=>t.name==='Студия загара')
  const salon=makeRoom(front('novo'),solar)
  assert.ok(salon.profile.booth)
  salon.dispose()
  const toys=units.find(t=>t.name==='38 попугаев')
  assert.ok(!closedAt({day:4,minutes:1110},front('novo'),toys))
  const studio=units.find(t=>t.name==='ФотоMania')
  assert.ok(!closedAt({day:4,minutes:689},front('med'),studio))
  assert.ok(closedAt({day:4,minutes:1151},front('med'),studio))
})
