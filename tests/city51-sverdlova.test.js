import {localGoods} from '../src/indoors/goods.js'
import {localMenu} from '../src/indoors/refreshment.js'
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
const u=w.sites.sverdlova51
const entrance=key=>u.doors.find(d=>d.sverdlova51.key===key)
test('У Свердлова, 32 и 34 уточнены обе секции, восемь входов и 11 арендаторов',()=>{
  assert.equal(old.sites.sverdlova51,undefined)
  assert.equal(w.sverdlova51.length,4)
  assert.equal(u.doors.length,8)
  assert.equal(u.earlier.length,7)
  assert.equal(w.coverage.shared,w.doors.filter(d=>d.tenants.length>1).length)
  assert.equal(new Set(u.doors.flatMap(d=>d.tenants)).size,11)
  assert.deepEqual(u.doors.filter(d=>d.id>=u.first).map(d=>d.id),[u.first,u.first+1])
  for(const d of u.doors)for(const t of d.tenants){
    assert.equal(t.sverdlova51,d.sverdlova51.key)
    assert.equal(t.building,d.b.id)
    assert.equal(d.b.doors.filter(o=>o.tenants.includes(t)).length,1)
    assert.ok(businessHours(t).listed,t.name)
    if(t.source==='sverdlova51')assert.ok(contains(t.x,t.z,d.b),t.name)
  }
  assert.equal(entrance('dodo').id,2397)
  assert.equal(entrance('tasty').id,2396)
  assert.equal(entrance('ozon').id,150)
  assert.equal(entrance('coop').b.addr,'улица Свердлова, 34')
  assert.equal(entrance('passage').tenants.length,4)
  assert.deepEqual(entrance('dodo').b.volumes.map(b=>b.levels),[9,1])
})
test('Совместимость фасадов двух уровней детализации и вывесок торговых залов',()=>{
  for(const [id,title] of [[30188,'ДОДО ПИЦЦА'],[228,'OZON']]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite),id)
        tris+=batch.idx.length/3
      }
      assert.ok(tris>62&&tris<22000,id+' '+tris)
      if(detail)assert.ok(g.signs.some(s=>s[0].includes(title)),title+' '+g.signs.map(s=>s[0]).join('/'))
    }
  }
})
test('Марши и улица · все входы со смещением в обе стороны, нет препятствий от дороги до порога',t=>{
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
      const {x,z}=d.stairs?.at(delta,d.stairs.side?.01:.72)??{x:d.x+d.nx*1.12-delta*d.nz,z:d.z+d.nz*1.12+delta*d.nx}
      const ground=w.floor(x,z)
      assert.ok(!w.blocked(x,z,.37,ground),d.id+' на крыльце')
      if(d.stairs)assert.ok(Math.abs(ground-d.stairs.height)<.03,d.id+' высота')
      Object.assign(g.player,{x,z,ground,car:null})
      assert.equal(g.interaction?.[2]?.id,d.id,'Неверный вход у '+d.id+' при смещении '+delta)
    }
  }
  t.diagnostic(checks+' замеров')
})
test('Шесть торговых входов и кассы семи прежних организаций восстанавливаются по старым ключам с прежними суммами',()=>{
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
test('По тротуару ко всем стойкам и обратно с клавиатуры и со стика',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player
    for(const d of u.doors)for(const tenant of d.tenants){
      const key=d.sverdlova51.key+' '+tenant.name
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

test('Оба пандуса доступны со стороны улицы до поворота на верхнюю площадку',()=>{
  for(const key of ['dodo','passage']){
    const d=entrance(key),r=d.ramp51,f=new Fixtures(w)
    trackWood(w,d)
    f.refresh(d)
    for(let i=0;i<101;i++){
      const v=r.depth*i/100,{x,z}=r.at(0,v)
      const y=w.floor(x,z)
      assert.ok(Math.abs(y-(r.height*(1-i/100)))<.02,key+' '+i+' '+y)
      assert.ok(!w.blocked(x,z,.37,y)&&!f.at(x,z,.37),key+' '+i)
    }
  }
})
test('Свердлова, 32. Переход через каждую из трёх дверей, сохранение и возвращение к той же двери',()=>{
  const d=entrance('passage')
  for(const t of d.tenants.slice(1)){
    const g=game(w,true)
    Object.assign(g.player,{car:null,x:d.x+d.nx,z:d.z+d.nz})
    g.enter(d,d.tenants[0])
    assert.equal(g.room.portals.length,3)
    const v=g.room.portals.find(q=>q.tenant===t)
    assert.ok(v&&g.room.directory.some(it=>it.door===d&&it.tenant===t))
    for(let i=0;i<32;i++)assert.equal(g.room.blocked(v.x*i/31,v.z,.39),false,t.name)
    Object.assign(g.player,{x:v.x,z:v.z,y:0,ground:0})
    assert.equal(g.interaction?.[1],'unit',t.name)
    g.action()
    assert.equal(g.tenant,t,t.name)
    const save=snapshot(g)
    g.leave(true)
    const h=game(w,true,save)
    assert.equal(h.tenant,t,t.name)
    assert.equal(h.lobby?.door.id,d.id)
    h.leave()
    assert.equal(h.tenant,d.tenants[0])
    assert.ok(dist(v,h.player)<.06&&!h.room.blocked(v.x,v.z,.372))
    h.leave()
    assert.ok(!h.room)
  }
})

test('Назначение залов, часы и ассортимент у перекрёстка',()=>{
  const tenant=key=>entrance(key).tenants[0]
  assert.equal(tenant('coop').name,'ГозПоддержка')
  assert.equal(tenant('tasty').name,'Tasty Town')
  assert.equal(old.doors[2396].tenants[0].name,'Рыбачок')
  assert.ok(localGoods(tenant('tasty')).some(i=>i.id==='lighter-case'))
  assert.ok(localGoods(tenant('mend')).some(i=>i.id==='insole'))
  assert.ok(localGoods(entrance('passage').tenants[3]).some(i=>i.id==='cat-treat'))
  assert.equal(tenant('english').branchHours,'Mo-Fr 09:00-11:30,13:30-19:00')
  const d=entrance('dodo'),r=makeRoom(d)
  assert.ok(r.profile.cornerPizza&&r.width>19&&r.depth<9.2)
  assert.equal(r.profile.evidence,'hall')
  assert.ok(r.objects.some(o=>o.station==='screen'))
  assert.ok(localMenu({room:r,tenant:tenant('dodo')}).some(i=>i.id==='dodo-wrap'))
  r.dispose()
})
