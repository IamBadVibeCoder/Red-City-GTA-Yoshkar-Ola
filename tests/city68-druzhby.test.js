import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {localGoods,receiveGoods} from '../src/indoors/goods.js'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=6
  g.minutes=689
  return g
}

const {doors:stores,earlier,stairs}=w.sites.druzhby68

test('Дружбы, 81А. Проём между магазинами совпадает с контуром и оставляет место над головой',()=>{
  const b=w.buildings[166],wall=edge(b.p,4),p=wall.point(25.1,-1.23)
  assert.equal(b.p.length,24)
  assert.equal(b.levels,6)
  assert.deepEqual(b.volumes.map(v=>v.levels),[6,1])
  assert.deepEqual(b.volumes[1].doors.map(d=>d.id),[128,129,131])
  for(const [u,v,open]of [[4,-1.62,true],[34,-1.84,true],[5,-9.41,false]]){
    const t=wall.point(u,v)
    assert.ok(w.blocked(t.x,t.z,.18,0,false,2))
    assert.equal(w.blocked(t.x,t.z,.18,0,false,4.78),!open)
  }
  assert.equal(b.druzhby68.canopy.base,2.81)
  assert.ok(!w.blocked(p.x,p.z,.45))
  for(const u of [21.72,30.29]){
    const q=wall.point(u,-1.48)
    assert.ok(w.blocked(q.x,q.z,.35))
  }
  assert.deepEqual(stores.map(d=>d.id),[128,129,130,131,2363,1419])
  assert.deepEqual(w.druzhby68.map(t=>t.name),['Хозмагия','Смешанные товары'])
  assert.deepEqual(stairs,[2704,2533,2534,2535,2536,2537,2538,2539])
  for(const [id,first,n]of [[27,2533,7],[166,2571,3],[11843,2704,1]]){
    for(let i=0;i<n;i++){
      const d=w.doors[first+i],p=d.porch,f=edge(d.b.p,p.i)
      assert.equal(d.b.id,id)
      assert.equal(p.stairNo,i+1)
      assert.ok(dist(p,f.point(p.u))<.002)
      assert.ok(approachPath(w,d)?.road,d.id)
    }
  }
  assert.equal(w.doors[2533].porch.i,3)
  for(const d of stores){
    const {i,u}=d.druzhby68,q=edge(d.b.p,i).point(u)
    assert.ok(dist(d,q)<.003)
    assert.ok(approachPath(w,d)?.road,d.id)
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    for(const t of d.tenants){
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
      if(d.b===b)assert.ok(contains(t.x,t.z,b),t.name)
    }
  }
  const station=w.doors[2363]
  assert.equal(station.fuelPumps.length,2)
  assert.equal(station.tenants[0].type,'fuel')
  assert.equal(station.tenants[1].type,'convenience')
  assert.equal(w.doors[1419].stairs.count,9)
  const ids=new Set([...stairs,...stores.map(d=>d.id)])
  for(const [id,road,distance]of streetEdges(w).rows)if(ids.has(id))assert.ok(distance>.38,id+' '+road+' '+distance)
  for(const id of [27,166,11843,11967,30096])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})
test('Часы и товары мастерской не подменяют товары для огорода',()=>{
  const [zven,seed]=w.doors[128].tenants,multi=w.doors[129].tenants[0]
  assert.equal(zven.type,'butcher')
  const closed=(t,id,day,h,m=0)=>!!closedAt({day,minutes:60*h+m},w.doors[id],t)
  assert.ok(!closed(zven,128,3,19)&&closed(seed,128,3,19))
  assert.ok(closed(multi,129,3,8,59)&&!closed(multi,129,3,9)&&closed(multi,129,1,11))
  assert.ok(closed(w.doors[1419].tenants[0],1419,6,12,59)&&!closed(w.doors[1419].tenants[0],1419,6,13))
  const shelf=localGoods(multi),garden=localGoods(seed)
  assert.equal(shelf.length,5)
  assert.ok(shelf.every(i=>i.id.startsWith('multi-')))
  assert.ok(garden.some(i=>i.id==='packet-tomato'))
  const g=game(true)
  for(const item of [...shelf,...garden]){
    const n=g.inventory[item.title]||0
    assert.ok(receiveGoods(g,item.id),item.id)
    assert.equal(g.inventory[item.title],n+1)
  }
})

test('Старые ключи шести помещений открывают соответствующие обновлённые залы',()=>{
  assert.equal(earlier.length,6)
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
    g.minutes=14*60+17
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
