import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {Fixtures} from '../src/destruction.js'
import {weekday} from '../src/calendar.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {roomSnapshot,resumeRoom,updatedEntrance} from '../src/room-snapshot.js'
import {shopBands} from '../src/render/sem-shops43.js'
import {District,building} from '../src/render/buildings.js'
import archive from '../public/data/world.json' with {type:'json'}

const world=new World(archive),directoryEntries=directory(world)
const retail=world.sites.polevayaStores
const all=retail.flatMap(d=>d.tenants)
const door=t=>world.buildings[t.building].doors.find(d=>d.tenants.includes(t))
const tuesday=[0,1,2,3,4,5,6].find(d=>weekday(d)===2)
const game=()=>{
  const g=new Run({world,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.day=tuesday
  g.minutes=640
  return g
}
await warmRooms()

test('Медведево. Адреса и часы работы на Полевой улице',()=>{
  assert.equal(world.polevayaVenues.length,20)
  assert.equal(retail.length,28)
  assert.deepEqual(retail.slice(8).map(d=>d.id),Array.from({length:20},(_,i)=>8046+i))
  assert.equal(world.doors[638].poleShop.i,1)
  assert.equal(world.doors[634].b.id,1323)
  assert.ok(!world.buildings[1322].doors.includes(world.doors[634]))
  for(const t of all){
    const d=door(t)
    assert.equal(world.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1)
    assert.ok(contains(t.x,t.z,d.b),t.name)
    assert.equal(world.pois.filter(v=>v.name===t.name&&v.building===d.b.id).length,1)
    const row=search(directoryEntries,t.name+' '+(t.addr||d.b.addr),d).find(r=>r.door===d)
    assert.ok(row,t.name+' '+t.addr)
    const p=targetFor(world,row,d)
    assert.ok(dist(p,d)<4&&!world.blocked(p.x,p.z,.47),t.name)
    assert.ok(businessHours(t).listed,t.name)
  }
  const open=(unit,day,minutes)=>venueHours(all.find(t=>t.poleUnit===unit),{day,minutes}).open
  for(let day=0;day<7;day++){
    const n=weekday(day)
    assert.equal(open('rural',day,640),n>=1&&n<=5)
    assert.equal(open('rural',day,721),false)
    assert.equal(open('sovcom',day,781),false)
    assert.equal(open('sovcom',day,989),n>=1&&n<=5)
    assert.equal(open('tooth',day,984),n>=1&&n<=5)
    assert.equal(open('bloom4',day,1358),false)
    for(const unit of ['bloom19','mag','grill','auto'])assert.equal(open(unit,day,224),true)
  }
})
test('Цветочные у остановок не касаются соседних домов и проезжей части',()=>{
  for(const [id,n] of [[31546,'4'],[31547,'19']]){
    const b=world.buildings[id]
    assert.equal(b.addr,'Полевая улица, '+n)
    assert.ok(b.estimated)
    for(let i=0;i<4;i++){
      const e=edge(b.p,i)
      for(let j=0;j<=120;j++){
        const {x,z}=e.point(j*e.length/120),road=world.nearest(x,z,38)
        assert.ok(!world.wet(x,z))
        if(road)assert.ok(road.d>road.s.r.width*.5+1.6,id)
        assert.ok(world.near(x,z,2,'buildings').every(q=>q===b||!contains(x,z,q)))
      }
    }
  }
})
test('Пешеходный подход к двери не задевает бордюр, деревья, остановку и вывески',()=>{
  const fixtures=new Fixtures(world)
  for(const d of new Set(all.map(door))){
    trackWood(world,d)
    fixtures.refresh(d)
    const a=approachPath(world,d)
    assert.ok(a?.path.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.max(1,Math.ceil(dist(p,q)/.1))
      for(let j=0;j<=n;j++){
        const x=p.x+(q.x-p.x)*j/n,z=p.z+(q.z-p.z)*j/n,y=world.floor(x,z)
        assert.ok(!world.blocked(x,z,.37,y)&&!fixtures.at(x,z,.37),d.id+' '+[x,z])
      }
    }
    for(const detail of [false,true]){
      const g=new District(world)
      building(g,d.b,detail)
      assert.ok(g.batches.size)
      for(const {pos,idx} of g.batches.values()){
        assert.ok(pos.every(Number.isFinite),d.id)
        assert.ok(idx.every(i=>i>=0&&i*3<pos.length),d.id)
      }
    }
  }
})
test('Вход и возврат из каждого зала. Свободный коридор до кассы, конторки и стойки',()=>{
  const g=game()
  for(const t of all){
    const d=door(t)
    g.day=tuesday
    g.minutes=700
    assert.ok(g.travel({x:d.x+d.nx*1.04,z:d.z+d.nz*1.04}))
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,t)
    const r=g.room
    try{
      assert.equal(g.tenant,t)
      assert.ok(r.width>=5.2&&r.depth>=6.4&&r.height>=3.2,t.name)
      assert.ok(r.width*r.depth<=r.footprint+.01,t.name)
      for(let i=0;i<=100;i++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*i/100
        assert.ok(!r.blocked(0,z,.38),t.name)
      }
      if(r.mirror)assert.ok(!r.blocked(r.mirror.pose.x,r.mirror.pose.z,.35),t.name)
      if(t.poleUnit==='arts')assert.equal(r.profile.mode,'art')
      if(t.poleUnit==='ozon')assert.equal(r.profile.code,'oz19a')
      if(t.poleUnit==='ym')assert.equal(r.profile.code,'ym19a')
      if(t.poleUnit==='mag')assert.equal(r.profile.code,'localMagnet')
      if(t.poleUnit==='victory')assert.equal(r.profile.evidence,'hall')
      if(t.poleUnit==='rural'||t.poleUnit==='sovcom'){
        assert.equal(r.profile.lobby.evidence,'hall')
        assert.equal(r.profile.evidence,'fiction')
      }
      const snap=roomSnapshot(g)
      assert.equal(snap.id,d.id)
      assert.equal(snap.name,t.name)
      g.leave()
      assert.ok(resumeRoom(g,snap),d.id)
      assert.equal(g.tenant,t)
    }finally{if(g.room)g.leave()}
    assert.ok(!g.room&&!world.blocked(g.player.x,g.player.z,.362),t.name)
  }
})


test('Переезды по Полевой сохраняют номер двери, кассу, деньги и название при загрузке',()=>{
  const g=game()
  for(const [id,x,z,key] of [
    [634,-5315.045,-508.359,'-5314.9|-506.3|Совкомбанк'],
    [635,-5319.944,-480.629,'-5325.4|-480.2|Аварийный комиссар'],
    [638,-5307.387,-351.657,'-5308|-358.6|Россельхозбанк'],
    [643,-5671.199,-454.423,'-5671.1|-452.5|Пятёрочка'],
    [1920,-5697.495,-493.955,'-5697.6|-496.1|Победа'],
    [1921,-5665.585,-495.517,'-5665.8|-499.9|Гриль-маркет'],
    [1923,-5826.248,-488.704,'-5826.5|-494.6|Ozon']
  ]){
    const d=world.doors[id],t=d.tenants[0]
    const before={location:{x,z},money:5810,interior:{id,x,z,name:t.name,type:t.type}}
    const saved=updatedEntrance(world,before)
    assert.ok(dist(d,before.location)>3)
    assert.ok(dist(d,saved.location)<1.13)
    assert.equal(saved.money,5810)
    assert.ok(g.travel(saved.location))
    assert.ok(resumeRoom(g,saved.interior))
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    g.leave()
    for(const skip of [{...before,transit:true},{...before,interior:{...before.interior,name:'Пункт'}}])
      assert.equal(updatedEntrance(world,skip),skip)
  }
})

test('Витрины на Полевой не накладываются друг на друга',()=>{
  const counts=new Map()
  for(const d of retail){
    const {i}=d.poleShop,e=edge(d.b.p,i)
    const u=(d.x-e.x)*e.nz-(d.z-e.z)*e.nx
    const bands=shopBands(d.b,e,i)
    assert.ok(bands.some(([a,b])=>a<u-1&&b>u+1),d.id)
    for(const [a,b] of bands){
      assert.ok(a>=0&&b<=e.length&&a<b,d.id)
      assert.ok(!bands.some(([c,h])=>a!==c&&Math.min(h,b)-Math.max(c,a)>.003),d.id)
    }
    const exterior=new District(world)
    building(exterior,d.b,true)
    assert.ok(exterior.signs.length,d.id)
    const n=d.b.addr.split(', ')[1]
    counts.set(n,(counts.get(n)||0)+1)
  }
  assert.deepEqual(Object.fromEntries(counts),{'1А':1,'3':1,'4':2,'5':3,'13':3,'15А':6,'19':1,'19А':11})
})
test('На основной карте без Пембы совпадают ID ранее существовавших касс',()=>{
  const base=new World(archive,{frontier:null})
  assert.equal(base.polevayaVenues.length,0)
  assert.equal(base.sites.polevayaStores.length,8)
  for(const d of base.sites.polevayaStores){
    const t=world.doors[d.id]
    assert.equal(d.b.id,t.b.id)
    assert.equal(d.x,t.x)
    assert.equal(d.z,t.z)
    assert.equal(d.tenants[0].savedTill,t.tenants[0].savedTill)
  }
})
