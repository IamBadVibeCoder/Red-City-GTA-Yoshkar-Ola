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
import {servingLabels} from '../src/indoors/restaurant-line.js'
import {localMenu} from '../src/indoors/refreshment.js'
const u=w.sites.university49
test('Кампусы · новые двери и старые идентификаторы',()=>{
  assert.equal(old.sites.university49,undefined)
  assert.equal(old.university49.length,0)
  assert.equal(u.earlier.length,3)
  assert.equal(w.university49.length,12)
  assert.equal(u.doors.filter(d=>d.id>=u.first).length,12)
  assert.equal(w.coverage.shared,w.doors.filter(d=>d.tenants.length>1).length)
  for(const t of w.university49){
    const ds=u.doors.filter(d=>d.tenants.includes(t))
    assert.equal(ds.length,1,t.name)
    assert.ok(contains(t.x,t.z,ds[0].b),t.name)
  }
  for(const {old:a,d,t} of u.earlier){
    assert.equal(old.doors[a.id].tenants.filter(u=>u.name===a.name&&u.type===a.type).length,1,a.name)
    assert.equal(d.b.doors.filter(o=>o.tenants.includes(t)).length,1,a.name)
  }
  for(const id of [2134,2097,317,356,357,1068]){
    assert.equal(w.doors[id].b.id,old.doors[id].b.id)
    assert.equal(dist(w.doors[id],old.doors[id]),0)
  }
  assert.equal(w.doors[356].tenants[0].name,'Студпит')
  assert.equal(businessHours(w.doors[356].tenants[0]).rule,'Mo-Fr 10:00-16:00')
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
test('Аудитории и общежития · оба уровня детализации',()=>{
  for(const [id,title] of [[295,'МарГУ • П'],[345,'Марийский государственный университет'],[703,'Студпит'],[909,'МарГУ • Д'],[604,'СтудПит'],[7910,'МарГУ • № 8'],[7693,'МарГУ • № 4'],[7694,'МарГУ • № 5'],[605,'ПГТУ • № 6'],[30234,'ПГТУ • № 9']]){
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
test('Вестибюли, лекции и вахта с посетителями. Стойка доступна с порога',()=>{
  const keys=new Set()
  for(const d of [...u.doors,w.doors[2097],w.doors[2134],w.doors[317]]){
    const r=makeRoom(d,d.tenants[0])
    try{
      const k=d.tenants[0].university49
      keys.add(k)
      if(k==='ce'||k==='c3'){
        const menu=localMenu({room:r,tenant:d.tenants[0]})
        assert.deepEqual(menu.slice(0,4).map(t=>t.id),['beet','mash','salad','berry'])
        assert.deepEqual(servingLabels([...menu,{price:1}]),['Борщ','Котлета','Салат','Морс'].map((title,i)=>title+'  ·  '+menu[i].price+' ₽'))
      }
      if(r.profile.family==='campus'){
        assert.equal(r.visitors.find(n=>n.job==='presenter')?.job,'presenter')
        assert.equal(r.waiting.length,2)
        const slides=new Set()
        for(let i=0;i<4;i++)slides.add(r.objects[0].read())
        assert.equal(slides.size,4)
      }
      for(let j=0;j<=220;j++){
        const p={x:0,z:r.exit.z+(r.counter.z-r.exit.z)*j/220}
        r.update(.04,p,720)
        assert.ok(!r.blocked(p.x,p.z,.423),k+' '+p.z)
      }
    }finally{r.dispose()}
    assert.equal(r.scene.children.length,0)
  }
  for(const k of ['ma','pg','ml','p5','mp','mb','md','ce'])assert.ok(keys.has(k),k)
})
test('Клавиатура и стик. С улицы к вахте и обратно без прыжка и телепортации',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=game(w,mobile),p=g.player
    for(const d of [...u.doors,w.doors[2097],w.doors[2134],w.doors[317]]){
      const tenant=d.tenants.find(t=>t.university49)
      const key=tenant.university49
      const path=approachPath(w,d)?.path
      assert.ok(path?.length>=2,key)
      const side=d.stairs?.turn
      const outer=side&&mobile?[d.stairs.at(-.05,1.08),d.stairs.at(d.stairs.half+2.06,1.08)]:path
      const start=outer.at(-1),dt=mobile?1/30:1/60
      Object.assign(p,{...start,ground:w.floor(start.x,start.z),car:null,speed:0,y:0,vy:0})
      g.minutes=676
      trackWood(w,p)
      g.fixtures.refresh(p)
      let used=false
      g.ui={directory(v){g.visit(v,tenant)},counter(){used=true}}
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
      g.action()
      assert.ok(used)
      walk(r.exit)
      assert.equal(g.interaction?.[1],'exit',key+' выход')
      g.action()
      assert.ok(!g.room&&dist(p,d)<3.7,key+' возврат')
      if(side&&mobile)walk(outer[0])
      for(const q of outer.slice(1))walk(q)
    }
  }
  t.diagnostic(frames+' кадров')
})

test('Улица Панфилова, 17. Под закрытой галереей столовой сохраняется проход на всю ширину',()=>{
  const {gallery:s}=u
  assert.ok(s&&w.buildings[604].levels===2)
  const [x,z,x1,z1]=s.p
  const dx=x1-x,dz=z1-z,L=Math.hypot(dx,dz)
  for(const offset of [-2,0,2])for(let j=-20;j<=20;j++){
    const a=s.x+(offset*dx-j*.15*dz)/L,b=s.z+(offset*dz+j*.15*dx)/L
    assert.ok(!w.blocked(a,b,.72,0),'Под галереей '+[a,b])
    if(Math.abs(j)<13)assert.equal(w.clearance(a,b,.48),s.base)
  }
})
test('Осипенко, 60 и 62 · обе полосы дворового проезда свободны до края площадок и перил',()=>{
  for(const [a,b] of [[83202,83128],[83148,83149]]){
    assert.equal(w.segments[a].b,w.segments[b].a)
    for(const id of [a,b]){
      const s=w.segments[id],count=Math.ceil(s.len/.1)
      assert.ok(s.r.drive)
      assert.equal(s.r.width,id===83202?4.18:4.5)
      if(id===83202)assert.ok(s.r.fitted)
      // Retain the former full 4.5 m swept envelope on the narrower apron.
      for(let i=0;i<=count;i++){
        const t=i*s.len/count
        assert.equal(w.blocked(s.a.x+s.dx*t,s.a.z+s.dz*t,2.25,0,true),false,id+' на '+t)
      }
    }
  }
})
