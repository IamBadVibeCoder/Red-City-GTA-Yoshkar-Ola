import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=689
  return g
}
const {doors:stores,first,earlier}=w.sites.remzavod65

test('Либкнехта, 80А, 76А, 57 и Добролюбова, 83. Торговые залы, отдельные двери и торцы',()=>{
  assert.equal(stores.length,16)
  assert.equal(earlier.length,8)
  assert.deepEqual(w.doors.slice(first,first+10).map(d=>d.tenants[0].name),[
    'Титан','Tasty Cloud','Настоящая пекарня','King Smoke','Техас','Апрель',
    'Wildberries','Магнит','Домоуправление № 18','Wildberries'
  ])
  assert.deepEqual(w.doors[208].tenants.map(t=>t.name),['Ремзаводский','Семол','Йола-маркет',
    '1000 Мелочей','Магазин канцтоваров и игрушек','Магазин косметики'])
  assert.deepEqual(w.doors[210].tenants.map(t=>t.name),['Ozon'])
  assert.equal(w.doors[first+6].tenants[1].name,'Яндекс Маркет')
  assert.deepEqual(w.doors[1601].tenants.map(t=>t.name),['Пятёрочка','5Post','Time Smoke'])
  assert.equal(w.doors[7455].remzavod65.i,10)
  assert.equal(w.doors[7465].tenants[0].name,'Лидер')
  for(const d of stores){
    const {i,u}=d.remzavod65
    assert.ok(dist(d,edge(d.b.p,i).point(u))<.003,d.id)
    assert.ok(approachPath(w,d)?.path?.length,d.id)
    assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.5),d.id)
    for(const t of d.tenants)if(t.name!=='Ремзаводский'){
      assert.ok(t.branchHours,t.name)
      assert.ok(venueHours(t,{day:4,minutes:689}).listed,t.name)
    }
  }
  for(const id of [359,360]){
    const b=w.buildings[id]
    assert.equal(b.porches.length,4)
    assert.equal(b.levels,5)
    assert.equal(b.doors.filter(d=>d.porch).length,4)
  }
  const road=w.segments
  assert.equal(road[91287].b,road[91288].a)
  assert.equal(road[91287].a,road[91286].b)
  assert.equal(road[91287].a,road[27199].b)
  assert.equal(road[91287].b,road[9550].a)
  assert.equal(road[91288].b,road[91612].b)
  assert.equal(road[91288].b,road[91289].a)
  const ids=new Set(stores.map(d=>d.b.id))
  for(const id of ids)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})


test('При загрузке Йола-маркет остаётся в общем зале, Ozon открывается в торце, Лидер сохраняет дверь парикмахерской',()=>{
  assert.equal(earlier.find(q=>q.old.id===210&&q.old.name==='Йола-маркет').d.id,208)
  for(const {old,d,t}of earlier){
    const {x,z}=old,street={location:{x,z},money:7851,bank:4265,inventory:{'Набор пластырей':2}}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<2)
    const g=game(true,data)
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.inventory['Набор пластырей'],2)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3,d.id)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground),d.id)
  }
})

test('К каждому торговому входу можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of stores)for(const tenant of d.tenants){
    const g=game(mobile),s=d.stairs,p=g.player,dt=mobile?1/30:1/60
    const at=v=>({x:d.x+v*d.nx,z:d.z+v*d.nz})
    const start=at(s?s.depth+.36:1.975),goal=at(.941)
    Object.assign(p,{...start,car:null,ground:0,y:0,speed:0})
    for(let i=0;i<320&&dist(p,goal)>.1;i++){
      const before=p.ground
      g.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
      g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
      frames++
      assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
    }
    assert.ok(dist(p,goal)<.155,d.id+' '+[p.x,p.z,p.ground])
    assert.equal(g.interaction?.[2]?.id,d.id,d.id+' '+d.tenants[0].name)
    if(d.tenants.length===1)g.action()
    else g.enter(d,tenant)
    assert.ok(g.room&&g.tenant===tenant,d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    const restored=game(mobile,saved)
    assert.equal(restored.door?.id,d.id,d.id)
    assert.ok(restored.tenant===tenant)
    restored.leave()
    assert.ok(!restored.room&&dist(restored.player,d)<3,d.id)
    assert.ok(!w.blocked(restored.player.x,restored.player.z,.362,restored.player.ground),d.id)
    g.leave()
    n++
  }
  t.diagnostic(JSON.stringify({n,frames}))
})
