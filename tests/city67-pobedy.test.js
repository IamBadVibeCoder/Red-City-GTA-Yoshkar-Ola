import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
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
  g.minutes=754
  return g
}
const {doors:stores,first,earlier}=w.sites.pobedy67

test('Победы, 11. Пять подъездов со стороны стадиона и две торговые двери с бульвара',()=>{
  const b=w.buildings[23209],dropped=w.doors[1293]
  assert.equal(first,9345)
  assert.equal(b.porches.length,5)
  const IDs=[6734,6735,first,6736,6737]
  for(const [j,key]of IDs.entries()){
    const d=w.doors[key]
    assert.equal(d.porch.stairNo,j+1)
    assert.equal(d.b,b)
    assert.ok(d.nx<-.99)
    assert.ok(!w.blocked(d.x,d.z,.45))
    assert.ok(approachPath(w,d)?.path?.length)
    assert.equal(w.steps(d.x,d.z)?.count,3)
    const u=[9.25,24.72,41.29,57.91,73.39][j]
    assert.ok(dist(d,edge(b.p,2).point(u,.956))<.001)
    if(key===first)continue
    const {x,z}=d.previousPorch
    const street={location:{x,z}}
    const saved=updatedEntrance(w,{...street,interior:{id:key,name:'Подъезд',type:'residential',x,z}})
    assert.equal(saved.interior.id,key)
    if(dist(d.previousPorch,d)>=2)assert.ok(dist(saved.interior,d)<.01)
    assert.equal(updatedEntrance(w,street),street)
    assert.equal(updatedEntrance(w,saved),saved)
  }
  assert.equal(stores.length,1)
  assert.equal(earlier.length,1)
  assert.equal(stores[0],dropped)
  assert.equal(dropped.tenants[0].name,'Ласточка')
  assert.equal(dropped.b.id,10412)
  assert.ok(dropped.nz>.99)
  assert.ok(Math.hypot(dropped.x+8059.51,dropped.z-245.1)<.01)
  assert.equal(dropped.publicWalk,undefined)
  assert.equal(w.layers.doors.at(dropped.x,dropped.z).filter(v=>v===dropped).length,1)
  assert.equal(w.sites.ruem.trees.filter(t=>t.site==='victory67').length,2)
  const ids=[23209,10412,29981]
  for(const id of ids)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})


test('Сохранения старого входа в магазин «Ласточка» загружаются с новым выходом к улице Победы',()=>{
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

test('К южному торцу «Ласточки» можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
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
