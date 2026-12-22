import {stationMenu,order,localMenu} from '../src/indoors/refreshment.js'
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
import {festivalHomes,festivalFormer,festivalAliases} from '../src/geo/festival69.js'
import {makeRoom} from '../src/indoors/index.js'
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

const {doors:stores,earlier,stairs,first}=w.sites.festival69

test('Фестивальная. Подъезды смотрят во двор, старый ключ оставляет игрока у своего дома',()=>{
  const keys=[]
  for(const [id,no,levels,entries,start=1] of festivalHomes){
    const b=w.buildings[id]
    assert.equal(b.addr,'Фестивальная улица, '+no)
    assert.equal(b.levels,levels)
    assert.equal(b.porches.length,entries.length)
    for(const [j,[i,u,key]]of entries.entries()){
      const p=b.porches[j],d=w.doors[key]
      assert.equal(d.porch,p)
      assert.equal(d.b,b)
      assert.equal(p.stairNo,j+start)
      assert.ok(dist(d,edge(b.p,i).point(u,.956))<.001)
      assert.equal(w.blocked(d.x,d.z,.45),false)
      assert.ok(approachPath(w,d)?.road,key)
      keys.push(key)
      const prev=d.previousPorch
      const old={location:{...prev},interior:{type:'residential',name:d.label,id:key,...prev}}
      const saved=updatedEntrance(w,old)
      const actual=w.doors[d.previousLobby??key]
      assert.equal(saved.interior.id,actual.id)
      if(dist(actual,prev)<2)assert.equal(saved,old)
      else assert.ok(dist(saved.interior,actual)<.002)
      assert.equal(updatedEntrance(w,saved),saved)
      const g=game(true,old)
      assert.equal(g.door?.id,actual.id)
      g.leave()
      assert.ok(!g.room&&dist(g.player,actual)<3)
    }
  }
  for(const [id,lobby,from,to]of festivalFormer){
    const d=w.doors[id]
    assert.equal(w.doors[lobby].b.id,from)
    assert.equal(d.b.id,to)
    assert.ok(!w.buildings[from].doors.includes(d))
    assert.ok(!w.buildings[from].porches.includes(d.porch))
  }
  for(const [prior,key]of festivalAliases){
    const d=w.doors[prior],actual=w.doors[key]
    assert.equal(d.savedAlias,true)
    assert.equal(d.b,actual.b)
    assert.equal(d.previousLobby,key)
    assert.ok(!w.layers.doors.at(d.x,d.z).includes(d))
    assert.ok(!d.porch)
    const old={location:{...d.previousPorch},interior:{type:'residential',name:d.label,id:prior,...d.previousPorch}}
    const saved=updatedEntrance(w,old)
    assert.equal(saved.interior.id,key)
    assert.equal(updatedEntrance(w,saved),saved)
    const g=game(true,old)
    assert.equal(g.door,actual)
    assert.equal(g.door?.id,key)
    g.leave()
    assert.ok(!g.room&&dist(g.player,actual)<3)
  }
  assert.deepEqual(stairs,keys)
  assert.equal(w.buildings[29580].porches.length,6)
  assert.equal(w.buildings[30184].porches.length,2)
  assert.equal(w.buildings[13239].porches.length+w.buildings[13240].porches.length,4)
})

test('Фестивальная, 58А. Низкое крыло и высотная часть без щелей, видимость и входы согласованы',()=>{
  const b=w.buildings[30184]
  const [tower,low]=b.volumes
  const area=p=>Math.abs(p.filter((_,i)=>!(i%2)).reduce((a,x,i)=>{
    const u=edge(p,i)
    return a+x*p[(2*i+3)%p.length]-u.z*p[(2*i+2)%p.length]
  },0)/2)
  assert.equal(tower.h,30)
  assert.equal(low.h,4)
  assert.ok(Math.abs(area(tower.p)+area(low.p)-area(b.p))<.0001)
  for(const d of b.doors){
    assert.equal(b.volumes.filter(v=>v.doors.includes(d)).length,1)
    assert.ok((d.porch?tower:low).doors.includes(d))
  }
  const front=edge(b.p,6)
  for(const [v,solid]of [[-1.42,false],[-7.91,true]]){
    const p=front.point(36.53,v)
    assert.ok(w.blocked(p.x,p.z,.18,0,false,2.4))
    assert.equal(w.blocked(p.x,p.z,.18,0,false,4.73),solid)
  }
})

test('Фестивальная. Общие лестницы, фасады вблизи и вдали, адреса магазинов и доступность касс',()=>{
  const ids=new Set([...stairs,...stores.map(d=>d.id)])
  for(const [id,road,distance]of streetEdges(w).rows)if(ids.has(id))assert.ok(distance>.38,id+' '+road+' '+distance)
  const extra=stores.filter(d=>d.id>=first)
  assert.equal(extra.length,8)
  assert.equal(w.festival69.length,21)
  assert.deepEqual(extra.map(d=>d.id),extra.map((_,j)=>first+j))
  for(const id of new Set([...ids].map(key=>w.doors[key].b.id)))for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
  for(const d of stores){
    const {i,u}=d.festival69,q=edge(d.b.p,i).point(u)
    assert.ok(dist(d,q)<.003)
    assert.ok(approachPath(w,d)?.road,d.id)
    assert.ok(w.layers.doors.at(d.x,d.z).includes(d))
    for(const t of d.tenants){
      assert.ok(w.layers.pois.at(t.x,t.z).includes(t),t.name)
      assert.ok(contains(t.x,t.z,d.b),t.name)
      const r=makeRoom(d,t)
      try{
        assert.ok(!r.blocked(r.start.x,r.start.z,.36),t.name)
        assert.ok(!r.blocked(r.exit.x,r.exit.z,.36),t.name)
        for(let i=0;i<=100;i++){
          const a=i/100,x=r.start.x+(r.counter.x-r.start.x)*a,z=r.start.z+(r.counter.z-r.start.z)*a
          assert.ok(!r.blocked(x,z,.354),[t.name,i,x,z].join(' '))
        }
        if(t.festival69==='raduga'){
          assert.equal(r.profile.code,'raduga')
          assert.equal(r.profile.evidence,'hall')
          assert.ok(!r.blocked(r.mirror.pose.x,r.mirror.pose.z,.35))
        }
      }finally{r.dispose()}
    }
  }
  const [ozon,maks]=w.doors[2049].tenants
  assert.deepEqual([ozon.name,maks.name],['Ozon','Максавит'])
  const at=t=>!!closedAt({day:3,minutes:8*60+32},w.doors[2049],t)
  assert.ok(at(ozon)&&!at(maks))
  assert.equal(w.doors[2049].stairs.count,7)
  assert.equal(w.doors[2050].stairs.count,2)
})

test('Фестивальная. Старые кассы и вложенные отделы продолжают открываться по старым координатам',()=>{
  assert.equal(earlier.length,7)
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

test('Фестивальная. К каждому торговому входу можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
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

test('Фестивальная, 66. К каждому из четырёх прилавков ведёт общий проход. После закрытия, смены кассы или выхода чек не повторяется',()=>{
  const d=w.doors[2048]
  assert.deepEqual(d.tenants.map(t=>t.name),['Йола-маркет','Сернурский сырзавод','Продуктовый дворик','Птица','Фрукты и овощи'])
  assert.deepEqual(d.tenants.filter(t=>t.hallStand),d.tenants.slice(1))
  const specific=['halu','milk','fillet','tomato']
  for(const mobile of [true,false])for(const [j,t] of d.tenants.slice(1).entries()){
    const g=game(mobile)
    g.money=3500
    g.visit(d,t)
    const r=g.room
    try{
      assert.ok(r.profile.festivalHall)
      assert.equal(r.visitors.filter(a=>a.job==='outlet').length,4)
      for(const actor of [r.clerk,...r.visitors])
        assert.ok(!r.blocked(actor.x,actor.z,.357),actor.seller?.name)
      const stand=r.objects.find(o=>o.seller===t)
      assert.equal(g.interaction?.[1],'look',t.name)
      assert.equal(g.interaction?.[2],stand)
      assert.ok(dist(g.player,stand)<.002)
      for(let n=0;n<=40;n++){
        const a=n/40
        assert.equal(r.blocked(0,r.start.z+(stand.z-r.start.z)*a,.408),false)
        assert.equal(r.blocked(stand.x*a,stand.z,.408),false)
      }
      const list=stationMenu(g,stand),item=list.find(q=>q.id===specific[j])
      assert.ok(list.length>=8&&item,[t.name,...list.map(q=>q.id)].join(' '))
      const sell=target=>order(g,r,item.id,true,target)
      assert.ok(!sell({...stand}))
      g.minutes=14
      assert.ok(!sell(stand))
      assert.equal(g.money,3500)
      g.minutes=793
      assert.equal(localMenu(g).length,0)
      assert.ok(sell(stand))
      const left=3500-item.price
      assert.equal(g.money,left)
      assert.equal(g.inventory[item.title],1)
      g.minutes=870
      assert.ok(localMenu(g).length>=8)
      Object.assign(g.player,r.exit)
      assert.ok(!sell(stand))
      g.leave()
      assert.ok(!sell(stand))
      assert.equal(g.money,left)
    }finally{
      if(g.room)g.leave()
    }
  }
})

test('Адресные салоны в домах 58А и 66 различаются. Маникюрный стол и зеркало мастера не перекрывают вход',()=>{
  const art=new Map([['Милена','milena69'],['Краса','krasa69']])
  let hit=0
  for(const door of stores)for(const t of door.tenants){
    if(!art.has(t.name))continue
    const r=makeRoom(door,t)
    try{
      assert.equal(r.profile.code,art.get(t.name))
      assert.equal(r.profile.evidence,'part')
      assert.equal(r.blocked(r.start.x,r.start.z,.395),false)
      assert.equal(r.blocked(r.counter.x,r.counter.z,.395),false)
      hit++
    }finally{ r.dispose() }
  }
  assert.equal(hit,2)
})

test('Фестивальная. «Бум Кидс» с развивающими карточками и два адресных пункта выдачи',()=>{
  let found=0
  for(const [key,code]of [['boom','boom69'],['maks','oz66f'],['ozon','oz58f']]){
    const d=stores.find(q=>q.festival69?.key===key),r=makeRoom(d,d.tenants[0])
    try{
      assert.equal(r.profile.code,code)
      assert.ok(r.profile.evidence==='hall'||r.profile.evidence==='part')
      if(key==='boom'){
        const cards=r.scene.getObjectByName('Сменные карточки')
        assert.ok(cards)
        const o=r.objects.find(p=>p.prompt==='Сменить карточку')
        assert.ok(o&&!r.blocked(o.x,o.z,.403))
      }else assert.equal(r.profile.brand,'ozon')
      found++
    }finally{ r.dispose() }
  }
  assert.equal(found,3)
})
