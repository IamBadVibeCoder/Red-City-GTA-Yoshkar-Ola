import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {formerCherry64} from '../src/geo/chernyakova64.js'
import {formerPavilion64} from '../src/geo/pavilion64.js'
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
const stores=[...w.sites.cherry64.stores,w.doors[9244]]

test('Карла Либкнехта, 63Б — плоская кровля, свободные боковые стороны и вход в стеклянной витрине',()=>{
  const b=w.buildings[10204],d=w.doors[9244]
  assert.equal(b.addr,'улица Карла Либкнехта, 63Б')
  assert.equal(b.type,'retail')
  assert.equal(b.roofShape,'flat')
  assert.equal(b.doors.length,1)
  assert.equal(d.b,b)
  assert.equal(d.tenants[0].name,'Пивпункт')
  assert.ok(dist(d,edge(b.p,2).point(4.11))<.001)
  assert.equal(venueHours(d.tenants[0],{day:4,minutes:599}).open,false)
  assert.equal(venueHours(d.tenants[0],{day:4,minutes:600}).open,true)
  assert.equal(venueHours(d.tenants[0],{day:4,minutes:1320}).open,false)
  assert.equal(d.stairs.count,1)
  assert.equal(w.near(b.x,b.z,21,'plotFence').filter(p=>dist(p,b)<17).length,0)
  for(const i of [0,1,2,3]){
    const s=edge(b.p,i)
    for(let u=0;u<s.length;u+=.18){
      const p=s.point(u,1.93)
      assert.ok(!w.blocked(p.x,p.z,.45),[i,u])
    }
  }
})

test('Чернякова, 7Б и Яна Крастыня, 2В — входы, совместные арендаторы, ближние и дальние фасады',()=>{
  const {first,count}=w.sites.cherry64
  assert.equal(count,7)
  assert.equal(w.cherry64.length,8)
  assert.deepEqual(w.doors.slice(first,first+count).map(d=>d.tenants[0].name),[
    'Красное&Белое','Бристоль','Wildberries','В зоне красоты','Tasty Town','Wildberries','Шаурман'
  ])
  assert.equal(w.doors[first+1].tenants[1].name,'Свежее')
  assert.equal(w.doors[9245].tenants[1].name,'Здравсити')
  for(const d of stores){
    assert.ok(approachPath(w,d)?.path?.length,d.id)
    assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.49),d.id)
    if(d.b.volumes)assert.equal(d.b.volumes.filter(v=>v.doors.includes(d)).length,1,d.id)
    for(const t of d.tenants)assert.ok(t.branchHours,t.name)
  }
  const ids=new Set(stores.map(d=>d.b.id))
  for(const id of ids)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})


test('Прежние сохранения сохраняют конкретную торговую точку и вещи. Положение на улице не меняется',()=>{
  for(const [id,[x,z,...pairs]]of [...formerPavilion64,...formerCherry64]){
    const d=w.doors[id],street={location:{x,z},money:7851,bank:4265,inventory:{'Набор пластырей':2}}
    assert.equal(updatedEntrance(w,street),street)
    for(let i=0;i<pairs.length;i+=2){
      const [name,type]=pairs.slice(i,i+2),data={...street,interior:{id,x,z,name,type}}
      const saved=updatedEntrance(w,data)
      assert.equal(saved.interior.id,id)
      assert.ok(dist(d,saved.interior)<2)
      const g=game(true,data)
      assert.equal(g.money,7851)
      assert.equal(g.bank,4265)
      assert.equal(g.inventory['Набор пластырей'],2)
      assert.equal(g.door?.id,id)
      assert.equal(g.tenant?.name,name)
      assert.equal(g.tenant?.type,type)
      g.leave()
      assert.ok(!g.room&&dist(g.player,d)<3,id)
      assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground),id)
    }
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
