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

const {doors:stores,earlier,first}=w.sites.stroiteley70

test('Строителей, 19, 48, 36Б. Отдельные крыльца магазинов и дворовые входы остаются доступны',()=>{
  assert.equal(stores.length,15)
  assert.equal(w.stroiteley70.length,19)
  assert.deepEqual(stores.filter(d=>d.id>=first).map(d=>d.id),Array.from({length:10},(_,i)=>i+first))
  assert.deepEqual(w.doors[547].tenants.map(t=>t.name),['Wildberries','Ozon'])
  assert.deepEqual(w.doors[549].tenants.map(t=>t.name),['Йошкар-Ола'])
  assert.deepEqual(w.doors[1497].tenants.map(t=>t.name),['МирбезДТП','Медведь','Phone market','Сияй'])
  for(const [id,n,stairs]of [[1088,9,4],[1078,2,3],[w.sites.stroiteley70.kiosk.id,1,0],[12789,3,0]]){
    const b=w.buildings[id]
    assert.equal(b.doors.filter(d=>d.stroiteley70).length,n)
    assert.equal(b.doors.filter(d=>d.porch).length,stairs)
    for(const d of b.doors)assert.ok(approachPath(w,d)?.road,d.id)
    for(const detail of [false,true]){
      const g=new District(w)
      gradedBuilding(g,b,detail)
      const batches=[...g.batches.values()]
      assert.ok(batches.some(q=>q.pos.length>36),id)
      assert.ok(batches.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
    }
  }
  for(const d of stores){
    const {i,u}=d.stroiteley70,e=edge(d.b.p,i)
    assert.ok(dist(d,e.point(u))<.003,d.id)
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    for(const t of d.tenants){
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
      assert.ok(contains(t.x,t.z,d.b),t.name)
    }
    for(const side of [0,.38,-.38])for(let t=.63;t<3.36;t+=.16){
      const p=e.point(u+side,t)
      assert.ok(!w.blocked(p.x,p.z,.37),d.id+' '+side+' '+t)
      const ground=w.floor(p.x,p.z)
      assert.ok(w.clearance(p.x,p.z,.37,ground)-ground>2.21,d.id)
    }
  }
  for(const [id,road,distance]of streetEdges(w).rows)if(stores.some(d=>d.id===id))
    assert.ok(distance>.38,id+' '+road+' '+distance)
})
test('Раздельные часы банка, мясной лавки и бара на Строителей, 19',()=>{
  const closed=(k,day,h,m=0)=>{
    const d=stores.find(d=>d.stroiteley70.key===k)
    return !!closedAt({day,minutes:60*h+m},d,d.tenants[0])
  }
  assert.ok(!closed('bank',3,9)&&closed('bank',3,12,30)&&closed('bank',1,10))
  assert.ok(!closed('meat',3,12,59)&&closed('meat',3,13)&&!closed('meat',3,13,30))
  assert.ok(closed('meat',3,16,30)&&!closed('meat',3,17))
  assert.ok(!closed('bar',3,21,59)&&closed('bar',3,22))
})

test('Старые ключи шести помещений открывают соответствующие обновлённые залы',()=>{
  const till=new Map([
    ['Йошкар-Ола','-3213.3|-177.9'],['Плёс','-3193.863|-152.891'],
    ['Акашево','-3213.22|-177.96'],['Пивной дворик','-3199.7|-8.6'],
    ['Аллигатор','-3666.6|-359.1'],['МирбезДТП','-3654.6|-343.5']
  ])
  assert.equal(earlier.length,till.size)
  for(const {old,d,t}of earlier){
    const {x,z}=old,street={location:{x,z},money:7851,bank:4265,inventory:{'Набор пластырей':2}}
    assert.equal(updatedEntrance(w,street),street)
    const key=till.get(old.name)+'|'+old.name
    const data={...street,interior:{...old},robbed:{[key]:true}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<2)
    const g=game(true,data)
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.inventory['Набор пластырей'],2)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    assert.equal(g.emptyTill,true)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3,d.id)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground),d.id)
  }
})

test('На улице Строителей к каждому торговому входу можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of stores)for(const tenant of d.tenants){
    const g=game(mobile),s=d.stairs,p=g.player,dt=mobile?1/30:1/60
    g.day=3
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

test('Строителей, 19. Общественный вход ветклиники находится за углом от служебного крыльца',()=>{
  const d=stores.find(d=>d.stroiteley70.key==='vet')
  assert.equal(d.stroiteley70.i,1)
  const b=d.b,e=edge(b.p,0),f=edge(b.p,1)
  const service=e.point(6.738,.835),gate=f.point(1.585,1.687),rail=f.point(3.784,1.687)
  assert.ok(w.floor(service.x,service.z)>.4)
  assert.ok(!w.blocked(gate.x,gate.z,.55))
  assert.ok(w.blocked(rail.x,rail.z,.33))
  assert.ok(w.clearance(gate.x,gate.z,.38)>2.5)
})

test('Строителей, 36Б. Между опорами нет скрытой стены, проход под трубами свободен',()=>{
  const e=edge(w.buildings[12789].p,2)
  for(const u of [9.476,12.331]){
    const p=e.point(u,.018)
    assert.ok(w.blocked(p.x,p.z,.33))
  }
  for(let i=-4.06;i<=1.55;i+=.042){
    const p=e.point(10.903,i)
    assert.ok(!w.blocked(p.x,p.z,.473),'проход '+i)
    assert.ok(Math.abs(w.clearance(p.x,p.z,.22)-3.047)<.001,'свод '+i)
  }
  for(const u of [-15.192,-9.27,-3.281]){
    const p=e.point(u,1.562)
    assert.ok(!w.blocked(p.x,p.z,.45))
    assert.ok(Math.abs(w.clearance(p.x,p.z,.22)-2.992)<.001)
  }
})
