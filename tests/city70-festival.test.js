import {order,localMenu} from '../src/indoors/refreshment.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=3
  g.minutes=689
  return g
}

function sweep(r,a,b,radius=.438){
  const n=Math.max(1,Math.ceil(dist(a,b)/.071))
  for(let i=0;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    assert.ok(!r.blocked(x,z,radius),r.door.id+' '+r.scene.name+' at '+x+', '+z)
  }
}

const {doors:stores,school,first}=w.sites.festival70
test('Фестивальная, 75. Фасады после ремонта, открытые ворота и ограждённый двор',()=>{
  const b=w.buildings[11951],front=edge(b.p,0),site=b.arts70
  assert.equal(school,w.doors[1417])
  assert.equal(school.b,b)
  assert.equal(school.tenants[0].name,'Детская школа искусств № 6')
  assert.equal(site.rails.length,5)
  assert.equal(site.seats.length,2)
  assert.equal(site.pots.length,5)
  for(const [u,v,expected]of [[3.06,12.624,true],[4.925,10.971,true],[8.94,12.624,false],[.24,4.23,false],[.24,7.77,true]]){
    const p=front.point(u,v)
    assert.equal(w.blocked(p.x,p.z,.379),expected,u+' '+v)
  }
  assert.ok(approachPath(w,school).road)
  assert.equal(school.stairs.count,4)
  for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36))
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)))
    if(detail)assert.ok(g.signs.length>=6)
  }
})

test('ДШИ № 6. Из центрального прохода можно дойти до рояля и экрана, кресла не пропускают игрока насквозь',()=>{
  const r=makeRoom(school,school.tenants[0])
  try{
    assert.equal(r.profile.code,'music75')
    const board=r.scene.getObjectByName('Клавиатура фортепиано')
    assert.equal(board.geometry.index.count,88*36)
    const instrument=r.objects.find(o=>o.prompt==='Сыграть этюд')
    assert.ok(instrument)
    sweep(r,r.exit,r.counter,.48)
    sweep(r,{x:0,z:instrument.z},instrument)
    for(const s of [-1,1])for(let i=0;i<3;i++){
      const z=-.43+1.052*i
      assert.equal(r.blocked(0,z,.55),false)
      for(let j=0;j<6;++j)assert.ok(r.blocked(s*(1.448+j*.609),z,.11))
      assert.equal(r.blocked(s*5.833,z,.37),false)
    }
  }finally{r.dispose()}
})

test('Фестивальная. К школе и торговым входам можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of stores)for(const tenant of d.tenants){
    const g=game(mobile),s=d.stairs,p=g.player,dt=mobile?1/30:1/60
    g.minutes=14*60+17
    const at=v=>s?.side?s.at(0,v):{x:d.x+v*d.nx,z:d.z+v*d.nz}
    const start=at(s?s.depth+.36:1.975),goal=at(s?.side?.142:.941)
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

test('Фестивальная, 75. Шесть отдельных подъездов находятся во дворе, к школе ведёт своя дверь',()=>{
  const b=w.buildings[1009]
  const entries=[[7,13.12],[7,26.92],[8,12.87],[8,29.43],[8,43.22],[8,54.8]]
  assert.equal(first,w.doors.find(d=>d.b===b).id)
  assert.equal(b.porches.length,entries.length)
  assert.equal(school.tenants[0].branchHours,'Mo-Sa 08:00-20:00')
  for(const [j,[i,u]] of entries.entries()){
    const d=w.doors[first+j]
    assert.equal(d.b,b)
    assert.equal(d.porch.stairNo,j+1)
    assert.equal(d.porch,b.porches[j])
    assert.ok(dist(d,edge(b.p,i).point(u,.956))<.003)
    assert.equal(w.blocked(d.x,d.z,.45),false)
    assert.ok(approachPath(w,d)?.road)
  }
})

test('Фестивальная. Старые сохранения открываются в магазине шин у новой двери, касса остаётся прежней',()=>{
  const {earlier}=w.sites.festival70
  assert.equal(earlier.length,1)
  assert.equal(earlier[0].old.id,1752)
  assert.equal(earlier[0].t.name,'Колёса Даром')
  for(const {old,d,t}of earlier){
    const {x,z}=old,street={location:{x,z},money:7851,bank:4265,inventory:{'Набор пластырей':2}}
    assert.equal(updatedEntrance(w,street),street)
    const data={...street,interior:{...old}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.ok(dist(d,saved.interior)<.001)
    assert.equal(updatedEntrance(w,saved),saved)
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

test('Фестивальная. Входы и ступени у школы, кафе, клиники и соседних домов доступны от тротуаров',()=>{
  const {stairs}=w.sites.festival70
  const ids=new Set([...stairs,...stores.map(d=>d.id)])
  assert.equal(ids.size,22)
  assert.equal(w.festival70.length,9)
  for(const [id,road,distance]of streetEdges(w).rows)if(ids.has(id))assert.ok(distance>.38,id+' '+road+' '+distance)
  for(const id of ids){
    const d=w.doors[id]
    assert.ok(approachPath(w,d)?.road,id)
    assert.equal(w.blocked(d.x+2*d.nx,d.z+2*d.nz,.5),false,id)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b),t.name)
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
    }
  }
  for(const id of [1001,975,1018,10625,19326,7957])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
  assert.equal(w.doors[2660].porch.type,'main')
  assert.deepEqual(w.buildings[1001].porches.map(p=>p.stairNo),[1,2,undefined])
  assert.deepEqual(w.buildings[975].porches.map(p=>p.stairNo),[1,2,3,4,5,6])
  assert.deepEqual(w.buildings[1018].porches.map(p=>p.stairNo),[1,2,3])
})

test('Упразднённый вход № 77 и прежние двери 77А корректно загружаются',()=>{
  for(const id of [4449,4450,4451,4452,4371,4372,4373]){
    const d=w.doors[id],actual=w.doors[id===4450?4451:id]
    const prev=d.previousPorch
    assert.ok(prev)
    if(id===4450){
      assert.equal(d.savedAlias,true)
      assert.equal(d.previousLobby,4451)
      assert.ok(!w.layers.doors.at(d.x,d.z).includes(d))
    }
    const old={location:{...prev},interior:{type:'residential',name:d.label,id,...prev}}
    const saved=updatedEntrance(w,old)
    assert.equal(saved.interior.id,actual.id)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=game(true,old)
    assert.equal(g.door,actual)
    g.leave()
    assert.ok(!g.room&&dist(g.player,actual)<3)
  }
})

test('Кафе «Фестиваль». Комплексный обед доступен в двух вариантах по цене с витрины',()=>{
  const d=w.doors[1367],t=d.tenants[0]
  assert.equal(t.name,'Фестиваль')
  assert.equal(t.festival70,'festival')
  for(const mobile of [false,true]){
    const g=game(mobile)
    g.money=1100
    g.enter(d,t)
    const r=g.room
    assert.equal(r.profile.house,'festival70')
    const list=localMenu(g)
    assert.equal(list.length,8)
    assert.ok(list.some(item=>item.title==='Щи из свежей капусты'))
    assert.ok(list.some(item=>item.title==='Картофель по-деревенски'))
    assert.ok(list.some(item=>item.title==='Сарделька паровая'))
    const lunch=list.filter(o=>o.title.startsWith('Комплексный обед'))
    assert.equal(lunch.length,2)
    Object.assign(g.player,r.counter)
    for(const item of lunch){
      assert.equal(item.price,250)
      assert.ok(order(g,r,item.id,true))
      assert.equal(g.inventory[item.title],1)
    }
    assert.equal(g.money,600)
    g.leave()
    assert.ok(!order(g,r,lunch[0].id,true))
  }
})
