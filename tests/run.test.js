import {jog,run} from '../src/pace.js'
import {photoSpot} from '../src/photo.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {touchesCar} from '../src/vehicles/handling.js'
import {clearView,shielding} from '../src/fighting.js'
import {doorOccupant} from '../src/geo/places.js'
import {Graphics} from '../src/render/graphics.js'
import {bearing} from '../src/render/mesh.js'
import {PerspectiveCamera} from 'three'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const make=(free=false,saved=null,wedding=false)=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(free,saved,wedding)
  // Use the real orbit and projection without creating a GPU context.
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  g.snapshot=()=>'shot'
  g.ui={directory(d){const t=d.tenants.find(t=>t.name===g.goal.venue);assert.ok(t,g.goal.venue);g.enter(d,t)}}
  return g
}
test('Бампер сгоревшего такси и пикап на стоянке в d30 оставляют проход пешком',()=>{
  const g=make(true),p=g.player
  g.life.cars=[
    {x:-3603.481657,z:-250.687321,yaw:13.421169,variant:0,hp:0,parked:true},
    {x:-3606.934175,z:-246.54389,yaw:.9270013,variant:2,model:'pickup',hp:100}
  ]
  for(const fps of [20,30,60,120])for(const sprint of [true,false]){
    Object.assign(p,{x:-3605.03445,z:-248.663792,ground:0,y:0,vy:0,car:null,yaw:0})
    // Cover the same four metres at both input speeds.
    for(let i=0;i<Math.ceil(fps*4/(sprint?run:jog));i++){
      const {x,z}=p
      g.cameraYaw=Math.atan2(-3583.9-x,z+253)
      g.go(1/fps,{forward:1,sprint})
      for(const c of g.life.cars)for(let k=1;k<=5;k++){
        assert.ok(!touchesCar(c,x+(p.x-x)*k/5,z+(p.z-z)*k/5,.27499),JSON.stringify({fps,sprint,i,k,x,z,px:p.x,pz:p.z,c}))
      }
    }
    assert.ok(p.x> -3603.9,'No progress at '+fps+' fps, x='+p.x)
  }
})
function move(g,pos,drive=false){
  if(g.room)g.leave()
  g.life.reset()
  g.car.driven=drive
  g.car.parked=!drive
  if(drive)Object.assign(g.car,{x:pos.x,z:pos.z,speed:0})
  g.player.car=drive?g.car:null
  Object.assign(g.player,{x:pos.x,z:pos.z,speed:0,ground:drive?0:world.floor(pos.x,pos.z,pos.ground||0)})
  g.fixtures.refresh(g.player)
}
function mission(g,q){
  const was=g.goal
  if(q.kind==='chase'){
    // The Chase class has dedicated driving tests. Exercise both start and
    // completion notifications here, including cleanup of the scripted car.
    const chase=g.chase
    move(g,q,true)
    g.step(.02,{})
    assert.ok(chase.active&&chase.car,q.id+' · start')
    assert.ok(g.guidance===chase.target)
    chase.win()
    g.step(.02,{})
    assert.ok(chase.disposed)
  }else if(q.kind==='drive'||q.kind==='stop'){
    move(g,q,true)
    g.step(.02,{})
  }else if(q.kind==='escape'){
    assert.ok(g.life.wanted)
    g.life.dismiss()
    g.step(.02,{})
  }else if(q.kind==='enter'){
    const d=world.near(q.x,q.z,9,'doors').find(t=>dist(q,t)<8&&t.tenants.some(s=>s.name===q.venue))
    assert.ok(d,q.label)
    // Short shop steps end before the old fixed 1.74 m offset. Use the actual landing.
    const offset=d.stairs?Math.min(1.74,d.stairs.start-.1):0
    move(g,d.stairs?{x:d.x+d.nx*offset,z:d.z+d.nz*offset,ground:d.stairs.height}:d)
    assert.equal(g.interaction?.[1],'door',q.id)
    g.action()
    assert.ok(g.room,q.label)
    if(q.interaction){
      Object.assign(g.player,g.room.counter)
      assert.ok(g.atMissionShop&&g.interaction?.[1]==='shop',q.label)
      g.action()
    }
  }else if(q.kind==='photo'){
    const p=photoSpot(q)
    move(g,p)
    g.openCamera()
    g.graphics.lens(g)
    assert.ok(g.shotReady(),q.label)
    g.action()
  }else if(q.kind==='fight'){
    move(g,q)
    g.step(.02,{})
    assert.ok(g.enemies.length,q.label)
    for(let i=0;i<1000&&g.goal===was;i++){
      assert.ok(g.combat,q.id+' · encounter ended before the goal changed')
      // Take the nearest visible opponent. The order in the spawn list
      // can leave a distant opponent behind a car first, with two more
      // advancing from the side. Release the trigger between waves.
      const live=g.enemies.filter(t=>t.hp>0).sort((a,b)=>dist(g.player,a)-dist(g.player,b))
      if(!live.length){g.step(1/30,{});continue}
      const open=g.weapon&&live.find(t=>clearView(g,g.player,t)&&!shielding(g,g.player,t,false))
      const n=open||live[0],distance=dist(g.player,n)
      g.cameraYaw=bearing(g.player,n)
      g.pitch=.041
      g.graphics.lens(g)
      if(g.weapon&&!g.clip[g.weapon]&&!g.rounds[g.weapon])
        g.switchTo(g.owned.findLastIndex((v,i)=>v&&(!i||g.clip[i]||g.rounds[i])))
      const closing=g.weapon===2&&distance>7
      const blocked=g.weapon&&!open
      g.step(1/30,{fire:g.weapon?!!open:distance<2.1,side:blocked?1:0,
        forward:g.weapon?(closing||blocked?.7:0):distance>1.36?1:0})
    }
  }else{
    move(g,q)
    assert.equal(g.interaction?.[1],'mission',q.id)
    g.action()
    if(q.duration){
      for(let i=0;i<Math.ceil((q.duration+.2)*30)&&g.goal===was;i++)g.step(1/30,{})
    }
  }
  assert.ok(g.goal!==was,q.id+' · '+q.label)
}
// The test places the player at the targets. Independent route tests drive
// the real car between targets. No Campaign.complete() is called here.
for(const [wedding,branch] of [[false,0],[false,1],[true,0]]){
  test((wedding?'Горько!':'Водила 12')+' · действия и сохранения, выбор '+branch,()=>{
    let g=make(false,null,wedding)
    let goals=0,steps=0
    while(!g.campaign.done&&steps++<730){
      if(g.dialogue){
        if(g.dialogue.choice)g.advance(branch)
        else g.action()
        continue
      }
      assert.ok(g.goal)
      if(goals++%7===0){
        g.save()
        const saved=JSON.parse(JSON.stringify(g.runs))
        const next=make(false,saved,wedding)
        assert.equal(next.goal.id,g.goal.id)
        assert.equal(next.money,g.money)
        g=next
      }
      mission(g,g.goal)
    }
    assert.ok(g.campaign.done&&g.campaign.ending)
    assert.ok(goals>=(wedding?36:205))
  })
}
test('Все 48 заказов, выплата, окончание, сохранение',()=>{
  const g=make(true)
  assert.equal(g.jobs.length,48)
  for(const [i,job] of g.jobs.entries()){
    g.setSide(i)
    for(const q of job.goals)mission(g,q)
    assert.ok(!g.side&&g.completeJobs.includes(i),job.title)
  }
  const again=make(true,g.runs)
  assert.equal(again.completeJobs.length,48)
})
test('Каждый доступный вход имеет название и назначение, даже если за ним подъезд',()=>{
  for(const d of world.doors){
    const t=doorOccupant(d)
    assert.ok(t.name&&t.type,d.id)
  }
})
test('При посадке в вызванное такси маршрут переключается обратно на задание',()=>{
  const g=make(true)
  g.setSide(1)
  assert.ok(g.callCar())
  move(g,{x:g.car.x+1.6*Math.cos(g.car.yaw),z:g.car.z+1.6*Math.sin(g.car.yaw)})
  g.ride()
  assert.ok(g.player.car===g.car)
  assert.ok(!g.pin&&g.target===photoSpot(g.goal))
  assert.equal(g.target.id,g.goal.id)
})
test('Водитель из потока не переносит свои повреждения и розыск на игрока',()=>{
  const g=make(true)
  g.player.car=g.car
  const p=g.player
  const gate={kind:'barrier',x:p.x,z:p.z-1.6,sin:0,cos:1,id:'gate',hp:38}
  const traffic={variant:0,x:p.x,z:p.z,hp:100,speed:13,yaw:0}
  g.fixtures.objects.clear()
  g.fixtures.objects.set('gate',gate)
  g.life.obstacle(traffic,p.x,p.z,0,13)
  assert.equal(gate.hp,0)
  assert.ok(traffic.hp<100)
  assert.equal(g.car.hp,100)
  assert.equal(g.life.wanted,0)
  assert.ok(!g.life.pending)
  Object.assign(gate,{hp:38,again:0})
  g.life.obstacle(g.car,p.x,p.z,0,13)
  assert.ok(g.car.hp<100)
  assert.equal(g.life.wanted,0)
  assert.ok(!g.life.pending)
})
test('Угнанный полицейский фургон сохраняет спецокраску и остаток брони',()=>{
  const g=make(true)
  const {x,z,yaw}=g.player
  g.player.car={x,z,yaw,speed:0,hp:83,police:true,variant:2,unit:'special',armor:21,driven:true}
  g.save()
  const restored=make(true,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(restored.player.car.unit,'special')
  assert.equal(restored.player.car.armor,21)
  assert.equal(restored.player.car.police,true)
  assert.equal(restored.player.car.owned,false)
})
for(const [type,loot,heat] of [['bank',7900,3],['bakery',980,2]]){
  test('Ограбление · '+type+' · одна выплата, тревога, сохранение и защита от повтора',()=>{
    const g=make(true)
    const door=world.doors.find(d=>d.tenants.some(t=>t.type===type))
    const tenant=door.tenants.find(t=>t.type===type)
    g.enter(door,tenant)
    const money=g.money
    Object.assign(g.player,g.room.counter)
    g.transaction(true)
    assert.ok(!g.raid)
    g.equip(1)
    g.transaction(true)
    assert.ok(g.raid)
    g.transaction(true);g.leave()
    assert.ok(g.room&&!g.interaction)
    assert.equal(g.money,money)
    for(let i=0;i<270&&g.raid;i++){
      if(g.interaction?.[1]==='command')g.action()
      g.step(1/30,{forward:1})
    }
    assert.ok(!g.room&&!g.raid)
    assert.equal(g.money,money+loot)
    assert.equal(g.life.wanted,heat)
    const after=make(true,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(after.life.wanted,heat)
    after.life.dismiss()
    after.enter(door,tenant)
    Object.assign(after.player,after.room.counter)
    after.transaction(true)
    assert.ok(!after.raid)
    assert.equal(after.money,money+loot)
  })
}
for(const reversed of [false,true]){
  test('Переход над путями пешком '+(reversed?'к вокзалу':'от вокзала')+' с загрузкой на высоте',()=>{
    const over=world.sites.overpass
    const path=over.line.slice()
    if(reversed)path.reverse()
    let g=make(true),high=0,loaded=false
    move(g,path[0])
    for(const to of path.slice(1)){
      const p=g.player
      const length=dist(p,to)
      g.cameraYaw=bearing(p,to)
      const n=Math.ceil(length/.139)
      for(let j=0;j<n;j++){
        const was=p.ground
        g.go(length/n/jog,{forward:1})
        assert.ok(Math.abs(was-p.ground)<.12,'Резкая смена уровня')
        if(p.ground>1)assert.equal(g.nearCar,null)
        g.fixtures.refresh(p)
      }
      assert.ok(dist(p,to)<.05,'Препятствие '+p.x+', '+p.z+' до '+to.x+', '+to.z)
      assert.ok(Math.abs(p.ground-to.y)<.06)
      high=Math.max(p.ground,high)
      if(!loaded&&p.ground>=over.high-.01){
        g.save()
        g=make(true,JSON.parse(JSON.stringify(g.runs)))
        assert.equal(g.player.ground,p.ground)
        g.graphics.lens(g)
        assert.ok(g.graphics.camera.position.y>over.high)
        loaded=true
      }
    }
    assert.ok(loaded&&high>=7.28)
    assert.equal(g.player.ground,0)
  })
}
test('Герой падает от удара, отпускает оружие и возвращает управление после подъёма',()=>{
  const g=make(true)
  g.equip(1)
  g.aiming=true
  g.life.hooks.knockdown({yaw:0,x:0,z:0},2.1)
  assert.ok(!g.player.ragdoll)
  g.life.hooks.knockdown({yaw:0,x:0,z:0},10.8)
  const p=g.player,z=p.z
  const rig=p.ragdoll
  assert.ok(rig)
  assert.equal(g.weapon,0)
  assert.equal(g.aiming,false)
  g.life.hooks.knockdown({yaw:Math.PI,x:0,z:1},21)
  assert.equal(rig,p.ragdoll)
  g.switchTo(1)
  assert.equal(g.weapon,0)
  for(let i=0;i<180&&p.ragdoll;i++)g.step(1/30,{forward:1,fire:true})
  assert.ok(!p.ragdoll&&p.z<z-.65)
  assert.equal(p.speed,0)
  assert.equal(g.life.wanted,0)
  g.step(1/30,{forward:1})
  assert.ok(p.speed>0)
})

test('После перезагрузки все пять погонь продолжаются с прежней дистанции и состояния машины',()=>{
  const game=make()
  const ids=new Set(['d05-g1','d24-g1','d39-g3','d51-g2','d55-g4'])
  while(!game.campaign.done){
    const c=game.campaign
    const id=c.goal?.id
    if(ids.has(id)){
      const active=make(false,{story:{campaign:c.snapshot()}})
      move(active,active.goal,true)
      active.step(.02,{})
      const q=active.chase
      assert.ok(q.active&&q.car,id)
      for(let j=0;j<90;j++)q.update(1/30,active.player)
      assert.ok(q.elapsed>2.9&&!q.result)
      q.car.hp=76
      if(q.mode==='intercept')q.honks=1
      active.player.car.model='retro'
      active.save()
      const saved=JSON.parse(JSON.stringify(active.runs))
      const next=make(false,saved)
      const r=next.chase
      assert.ok(r.active&&r.car)
      assert.equal(r.elapsed,q.elapsed)
      assert.equal(r.honks,q.honks)
      assert.equal(r.car.hp,76)
      assert.equal(dist(q.car,r.car),0)
      assert.equal(dist(q.target,r.target),0)
      assert.equal(next.player.car.model,'retro')
      assert.equal(next.life.cars.filter(c=>c.chase).length,1)
      if(!r.escape)assert.equal(q.driver.at,r.driver.at)
      next.step(1/30,{})
      assert.ok(r.elapsed>q.elapsed)
      assert.ok(!r.result)
      ids.delete(id)
    }
    if(c.goal)c.complete()
    else c.next(c.dialogue.choice?(c.dialogue.choice==='letter'?1:0):undefined)
  }
  assert.equal(ids.size,0)
})

test('Торговый центр и рынок · вход из общего зала в каждый отдел, выход и сохранение снаружи',()=>{
  const g=make(true)
  for(const name of ['Эссен','Центральный рынок','Форум']){
    const d=world.doors.find(d=>d.tenants.some(t=>t.name===name))
    const entry=d.tenants.find(t=>t.name===name)
    move(g,d)
    g.enter(d,entry)
    const units=g.room.directory
    if(name==='Форум')assert.equal(units.length,10)
    else assert.ok(units.length>10)
    const terminals=g.room.portals
    assert.ok(terminals.length>=5)
    for(const portal of terminals){
      assert.ok(!g.room.blocked(portal.x,portal.z-.97,.328,portal.ground||0)||!g.room.blocked(portal.x,portal.z+.97,.328,portal.ground||0),portal?.tenant?.name||portal.title)
    }
    const position={x:1.04,z:g.room.start.z-1}
    Object.assign(g.player,position)
    for(const unit of units){
      assert.ok(g.enterUnit(unit))
      assert.equal(g.tenant,unit.tenant)
      assert.ok(dist(g.runs.explore.location,d)<.01)
      assert.equal(g.enterUnit(unit),false)
      Object.assign(g.player,g.room.exit)
      assert.equal(g.interaction[1],'exit')
      g.action()
      assert.equal(g.tenant,entry)
      assert.ok(!g.room.blocked(g.player.x,g.player.z,.362))
      assert.ok(dist(g.player,position)<.01)
    }
    g.leave()
    assert.ok(!g.room&&!g.lobby)
    assert.ok(dist(g.player,d)<4)
  }
})

test('Стоянка торгового центра · есть свободные места, посадка, угон и возобновление без копии',()=>{
  const game=make(true)
  move(game,{x:2390,z:541})
  game.stage()
  const items=game.parking.items
  const nearby=world.near(2390,541,121,'parking')
  assert.ok(items.size>20&&items.size<nearby.length)
  const c=[...items.values()].find(c=>dist(c,game.player)<60&&game.life.cars.includes(c))
  const id=c.slot
  assert.ok(id!=null)
  Object.assign(game.player,{x:c.x+1.23*Math.cos(c.yaw),z:c.z+1.23*Math.sin(c.yaw)})
  assert.equal(game.nearCar,c)
  game.ride()
  assert.equal(game.player.car,c)
  assert.ok(c.borrowed&&game.parking.absent.has(id)&&!items.has(id))
  game.save()
  const next=make(true,JSON.parse(JSON.stringify(game.runs)))
  assert.ok(next.player.car&&!next.parking.items.has(id))
  assert.equal(next.life.cars.filter(v=>dist(v,next.player)<1).length,1)
  assert.equal(next.player.car.variant,c.variant)
  assert.ok(next.player.car.borrowed)
  next.life.dismiss()
  next.ride()
  assert.equal(next.player.car,null)
  assert.ok(next.runs.explore.borrowed)
  const back=make(true,JSON.parse(JSON.stringify(next.runs)))
  assert.ok(back.nearCar?.borrowed&&!back.nearCar.owned)
  assert.equal(back.life.cars.filter(v=>dist(v,c)<.8).length,1)
  const alarms=[]
  back.life.report=(...args)=>alarms.push(args)
  back.ride()
  assert.ok(back.player.car?.borrowed)
  assert.deepEqual(alarms,[])
})
test('Адресные терминалы · разные залы и реальная ссылка на магазин без выхода на улицу',()=>{
  const game=make(true)
  for(const name of ['Эссен','Центральный рынок','Форум']){
    const d=world.doors.find(d=>d.tenants.some(t=>t.name===name))
    move(game,d);game.enter(d,d.tenants.find(t=>t.name===name))
    const kiosks=game.room.portals.filter(t=>!t.tenant)
    assert.ok(kiosks.length>=2)
    for(const kiosk of kiosks){
      const offset=kiosk.food?.1:-1.16
      const pose={x:kiosk.x,z:kiosk.z+offset}
      game.player.ground=kiosk.ground||0
      assert.ok(game.open(pose.x,pose.z))
      Object.assign(game.player,pose)
      assert.equal(game.interaction[1],'directory')
    }
    const shops=game.room.portals.filter(t=>t.tenant)
    for(const shop of shops){
      Object.assign(game.player,{x:shop.x,z:shop.z,ground:shop.ground||0})
      assert.ok(!game.room.blocked(shop.x,shop.z,.32,shop.ground||0),shop.tenant.name)
      assert.equal(game.interaction[1],'unit')
      game.action()
      assert.equal(game.tenant,shop.tenant)
      game.leave()
    }
    game.leave()
  }
})
test('На Красноармейской, 115 касса доступна с площадки после подъёма, после выхода можно спуститься',()=>{
  const g=make(true),d=world.doors[1185],s=d.stairs
  const p=g.player
  const walk=to=>{
    for(let i=0;i<120&&dist(p,to)>.11;i++){
      g.cameraYaw=bearing(p,to)
      g.go(1/40,{forward:1})
    }
    assert.ok(dist(p,to)<.14,JSON.stringify([p.x,p.z,to]))
  }
  move(g,s.at(0,1.1))
  p.ground=0
  assert.notEqual(g.interaction?.[2],d)
  const base=s.at(7.21,1.33),top=s.at(.03,1.33)
  move(g,base)
  assert.equal(p.ground,0)
  walk(top)
  assert.ok(Math.abs(p.ground-s.height)<.016)
  assert.ok(g.interaction?.[2]===d)
  g.action()
  assert.equal(g.room?.profile?.code,'yla8')
  walk(g.room.counter)
  assert.equal(g.interaction[1],'counter')
  walk(g.room.exit)
  g.action()
  assert.equal(g.room,null)
  assert.ok(Math.abs(p.ground-s.height)<.016)
  walk(base)
  assert.equal(p.ground,0)
})
test('Привокзальный павильон занимает свой контур, вход в длинной стене, касса и выход достижимы',()=>{
  const g=make(true),d=world.doors[2390]
  g.enter(d,d.tenants[0])
  const r=g.room
  assert.ok(r.profile.sideEntry)
  assert.ok(r.width*r.depth<=r.footprint)
  assert.ok(r.depth/r.width>2.9)
  assert.ok(r.exit.x>r.width/2-.6&&Math.abs(r.exit.z)<.2)
  assert.notEqual(g.interaction?.[1],'exit')
  for(const [to,act] of [[r.counter,'counter'],[r.exit,'exit']]){
    for(let i=0;i<85&&dist(g.player,to)>.14;i++){
      g.cameraYaw=bearing(g.player,to)
      g.go(1/40,{forward:1})
    }
    assert.ok(dist(g.player,to)<.16&&g.interaction?.[1]===act)
  }
  g.action()
  assert.equal(g.room,null)
})
test('Взгляд из салона следует за поворотом машины, сохраняется после перезапуска и возвращается к дороге',()=>{
  const g=make(true)
  move(g,{x:2370.44,z:-508.62},true)
  g.player.car.driven=true
  g.player.car.yaw=1.894
  g.changeView()
  assert.ok(g.inCabin)
  const h=make(true,g.runs)
  assert.ok(h.inCabin)
  h.graphics.lens(h)
  assert.ok(h.graphics.cabin===h.player.car)
  const before=h.cameraYaw
  h.player.car.yaw+=.34
  h.t=h.lookAt=.41
  h.cabinTurn(h.player.car,before,.03)
  assert.ok(Math.abs(h.cameraYaw-before-.34)<.005)
  h.cameraYaw-=1.1;h.t+=2
  for(let i=0;i<60;i++)h.cabinTurn(h.player.car,h.player.car.yaw,1/30)
  assert.ok(Math.abs(h.cameraYaw-h.player.car.yaw)<.01)
  h.changeView()
  h.graphics.lens(h)
  assert.equal(h.graphics.cabin,null)
  assert.ok(!h.inCabin)
})

test('Добровольная сдача через обычную кнопку действия останавливает движение и снижает штраф',async()=>{
  const {makePerson}=await import('../src/life/people.js')
  const g=make(true),p=g.player,life=g.life
  move(g,{x:2450,z:-497})
  const road=g.world.nearest(p.x,p.z,90,s=>s.r.type==='footway')
  assert.ok(road)
  const n=makePerson(life,road.s,road.t,1,2,true)
  const at=[0,1.57,3.14,-1.57].map(yaw=>({x:p.x-1.6*Math.sin(yaw),z:p.z+1.6*Math.cos(yaw),yaw})).find(o=>!world.blocked(o.x,o.z,.31))
  Object.assign(n,at,{unit:'patrol',rank:0})
  life.people.push(n)
  life.report('mission',p,1,true)
  life.refreshAt=life.dispatchAt=Infinity
  g.money=1100
  g.equip(1)
  assert.ok(life.canSurrender(p))
  assert.equal(g.interaction?.[1],'surrender')
  g.action()
  assert.equal(g.weapon,0)
  assert.ok(life.yielding)
  const point={x:p.x,z:p.z}
  for(let i=0;i<15;i++)g.step(1/30,{forward:1,fire:true})
  assert.ok(dist(point,p)<.01)
  assert.ok(p.handsUp>.8)
  for(let i=0;i<155&&life.yielding;i++)g.step(1/30,{})
  assert.equal(life.wanted,0)
  assert.equal(g.money,950)
  assert.equal(p.handsUp,0)
})

test('Укрытие до трёх звёзд возможно после потери из виду и не позволяет грабить кассу до отбоя',()=>{
  const g=make(true),life=g.life,p=g.player
  const d=world.doors[1209]
  move(g,{x:d.x+d.nx*1.77,z:d.z+d.nz*1.77})
  g.equip(1)
  assert.equal(g.interaction?.[1],'door')
  life.report('mission',p,4,true)
  life.search=1
  life.seen=false
  g.action()
  assert.ok(!g.room)
  life.wanted=2
  life.seen=true
  g.action()
  assert.ok(!g.room)
  life.seen=false
  life.people.length=0
  life.cars.length=0
  life.refreshAt=life.dispatchAt=Infinity
  g.action()
  assert.ok(g.room)
  Object.assign(p,g.room.counter)
  g.transaction(true)
  assert.ok(!g.raid)
  const at=life.time
  for(let i=0;i<15;i++)g.step(1/30,{})
  assert.ok(life.time-at>.3&&life.time-at<.4)
  assert.ok(Math.abs(life.player.x-d.x)<2)
  assert.ok(Math.abs(life.player.z-d.z)<2)
  g.leave()
  assert.equal(life.wanted,2)
})

function incident(type='bank',variant=1,gun=1){
  const g=make(true)
  const d=world.doors.find(d=>d.id%3===variant&&d.tenants.some(t=>t.type===type))
  move(g,d)
  g.enter(d,d.tenants.find(t=>t.type===type))
  Object.assign(g.player,g.room.counter)
  g.equip(gun)
  g.transaction(true)
  assert.ok(g.raid)
  return g
}
test('Двое охранников реагируют на выстрелы, розыск повышается один раз',()=>{
  const g=incident()
  const cash=g.money,guards=g.raid.guards,clip=g.clip[1]
  assert.equal(guards.length,2)
  assert.equal(g.life.wanted,3)
  for(let i=0;i<220&&g.raid;i++)g.step(1/30,{fire:true})
  assert.equal(g.raid,null)
  assert.ok(guards.every(n=>n.hp===0))
  assert.equal(g.money,cash+7900)
  assert.equal(g.life.wanted,4)
  assert.equal(g.clip[1],clip-4)
  assert.equal(g.player.hp,100)
  assert.equal(g.effects.length,0)
  g.step(1/30,{})
  assert.equal(g.life.wanted,4)
})
test('Охрана не игнорирует нападение. Госпитализация исключает выплату и зависание в зале',()=>{
  const g=incident(),cash=g.money
  for(let i=0;i<510&&g.raid;i++)g.step(1/30,{})
  assert.equal(g.room,null);assert.equal(g.raid,null)
  assert.equal(g.money,cash-350)
  assert.equal(g.player.hp,100);assert.equal(g.life.wanted,0)
  assert.ok(!g.life.alarm)
})
test('Банк · преждевременный выход и загрузка сохранения во время тревоги',()=>{
  const g=incident(),cash=g.money
  for(let i=0;i<300&&g.raid.amount<2600;i++){
    if(g.interaction)g.action()
    g.step(1/30,{})
  }
  assert.ok(g.raid.guards.every(n=>n.yielded&&n.hp>0))
  const partial=g.raid.amount
  assert.ok(partial>=2600&&partial<4000)
  g.save()
  const saved=make(true,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(saved.money,cash)
  assert.equal(saved.life.wanted,3);assert.ok(!saved.room)
  g.ride();g.finishRaid()
  assert.equal(g.money,cash+partial)
  assert.equal(g.life.wanted,3);assert.ok(!g.room)
})
for(const type of ['pawnbroker','jewelry']){
  test(type+' · открыть обе витрины по очереди, сохранить добычу',()=>{
    const g=incident(type),cash=g.money
    const cases=g.room.cases.slice(),reward=g.room.shop.loot
    for(let i=0;i<108;i++)g.step(1/30,{})
    assert.equal(g.raid.taken,0)
    assert.ok(g.raid.amount>0&&g.raid.amount<reward)
    for(const c of cases){
      for(let i=0;i<65&&g.interaction?.[2]!==c;i++){
        const dx=c.x-g.player.x,dz=c.z-g.player.z
        g.step(1/30,{side:clampAxis(dx),forward:-clampAxis(dz)})
      }
      assert.equal(g.interaction?.[1],'smash')
      assert.equal(g.interaction[2],c)
      g.action();g.action()
      for(let i=0;i<29&&g.raid;i++)g.step(1/30,{})
      assert.ok(c.taken)
    }
    assert.ok(!g.room&&!g.raid)
    assert.equal(g.money,cash+reward)
    assert.equal(g.life.wanted,2)
    assert.ok(Object.values(g.robbed).some(Boolean))
  })
}
function clampAxis(v){return Math.max(-1,Math.min(1,v))}

for(const kind of ['scooter','bicycle','motorcycle']){
  test('Двухколёсный транспорт · '+kind+' · посадка, управление, загрузка, тормоз и высадка',()=>{
    const g=make(true),p=g.player,money=g.money
    const s=g.life.scooters.find(o=>o.kind===kind&&o.parked)
    assert.ok(s)
    Object.assign(p,{x:s.x,z:s.z,yaw:s.yaw,ground:s.ground})
    const amount=kind==='scooter'?30:0
    assert.equal(g.nearBike,s)
    if(amount){
      g.money=0
      g.ride()
      assert.equal(p.scooter,undefined)
      g.money=money
    }
    g.equip(1)
    g.ride()
    assert.equal(g.money,money-amount)
    assert.equal(p.scooter,s)
    assert.equal(g.weapon,0)
    assert.equal(s.rider,p)
    assert.equal(g.canTravel,false)
    const clip=g.clip[1]
    g.switchTo(1)
    g.openCamera()
    assert.equal(g.photo,false)
    assert.equal(g.weapon,0)
    for(let i=0;i<11;i++)g.step(1/30,{fire:true,gas:1,steer:.12})
    assert.equal(g.clip[1],clip)
    assert.ok(p.speed>0&&s.speed===p.speed)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs))
    assert.ok(saved.explore.riding)
    const loaded=make(true,saved),q=loaded.player
    assert.equal(q.scooter?.model,s.model)
    assert.equal(loaded.money,money-amount)
    assert.equal(q.scooter.rider,q)
    assert.equal(q.speed,0)
    assert.ok(dist(p,q)<.05)
    for(let i=0;i<32;i++)g.step(1/30,{handbrake:true})
    assert.equal(s.speed,0)
    g.ride()
    assert.ok(!p.scooter)
    assert.ok(s.parked&&!s.rider)
    assert.equal(g.runs.explore.riding,null)
  })
}

test('Двадцать гражданских машин можно вызвать в свободной игре. Выбор и повреждения сохраняются',async()=>{
  const {catalogue}=await import('../src/garage.js')
  const {canFit}=await import('../src/life/traffic.js')
  const {vehicleLength,vehicleWidth}=await import('../src/life/math.js')
  let g=make(true)
  const funds=g.money
  const p={x:g.player.x,z:g.player.z}
  const keys=new Set(catalogue.map(v=>v.key))
  assert.equal(keys.size,20)
  g.car.hp=62
  for(const entry of catalogue){
    assert.ok(g.callCar(entry.key,entry.palette.at(-1)),entry.key)
    assert.equal(g.money,funds)
    assert.equal(g.currentCar,entry.key)
    assert.equal(g.life.cars.filter(c=>c.owned).length,1)
    assert.equal(g.car.variant,entry.shape.variant)
    assert.equal(g.car.model,entry.shape.model)
    const c=g.car
    assert.ok(canFit(world,c,c,c.yaw))
    assert.ok(dist(p,c)>5)
    assert.ok(!world.wet(c.x,c.z)&&!world.rail(c.x,c.z,.8))
    move(g,{x:c.x+(vehicleWidth(c)*.5+.65)*Math.cos(c.yaw),z:c.z+(vehicleWidth(c)*.5+.65)*Math.sin(c.yaw)})
    g.ride()
    assert.equal(g.player.car,c,entry.key)
    assert.ok(vehicleLength(c)>3)
    g.ride()
    move(g,p)
  }
  g.car.hp=53
  g.car.glassOut=12
  g.save()
  g=make(true,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(g.currentCar,'tipper')
  assert.equal(g.car.cab,false)
  assert.ok(g.callCar('cab'))
  assert.equal(g.car.hp,62)
  assert.equal(g.car.cab,true)
  assert.ok(g.callCar('tipper'))
  assert.equal(g.car.hp,53)
  assert.equal(g.car.glassOut,12)
})

test('Цена покупки списывается один раз после подбора свободного места для подачи',async()=>{
  const {vehicleEntry}=await import('../src/garage.js')
  const g=make(false)
  const {price,palette}=vehicleEntry('importSedan')
  for(let n=0;g.dialogue&&n<20;n++)g.advance(g.dialogue.choice?0:undefined)
  g.money=price-1
  const cab=g.car
  assert.ok(!g.callCar('importSedan'))
  assert.equal(g.car,cab)
  g.money=price+104
  const loc={x:g.player.x,z:g.player.z}
  Object.assign(g.player,{x:1e5,z:1e5})
  assert.ok(!g.callCar('importSedan'))
  assert.equal(g.money,price+104)
  assert.equal(g.car,cab)
  Object.assign(g.player,loc)
  assert.ok(g.callCar('importSedan',palette[3]))
  assert.equal(g.car.color,palette[3])
  assert.equal(g.money,104)
  assert.ok(g.callCar('cab'))
  assert.equal(g.car.cab,true)
  assert.ok(g.callCar('importSedan',palette[0]))
  assert.equal(g.money,104)
  assert.equal(g.car.color,palette[3])
})

test('A group stays at the kerb if only the single seat in a truck is available',()=>{
  const g=make(true)
  const index=g.jobs.findIndex(j=>j.goals.some(o=>o.kind==='stop'&&o.passengers>1))
  const step=g.jobs[index].goals.findIndex(o=>o.kind==='stop'&&o.passengers>1)
  g.side={index,step}
  const goal=g.goal
  move(g,goal,true)
  const c=g.player.car
  Object.assign(c,{model:'tipper',variant:2,cab:false})
  assert.equal(g.shortOfSeats,true)
  g.advance()
  assert.equal(g.goal,goal)
  assert.equal(g.passengers,0)
  Object.assign(c,{variant:0,cab:true,model:undefined})
  assert.equal(g.shortOfSeats,false)
  g.advance()
  assert.equal(g.passengers,goal.passengers)
  assert.notEqual(g.goal,goal)
})

test('Wheel tickets resume at the same elevation with no double charge, photos and an exit on the ground',async()=>{
  const {wheelTicket}=await import('../src/geo/wheel.js')
  const g=make(true)
  move(g,wheelTicket)
  assert.equal(g.interaction?.[1],'wheel')
  g.money=200
  g.action()
  assert.ok(!g.player.wheelPass)
  g.money=800;g.t=1
  g.action()
  assert.equal(g.money,450)
  assert.equal(g.canTravel,false)
  g.t=g.player.wheelPass.start+36
  g.step(.025,{forward:1,fire:true})
  const y=g.player.ground
  assert.ok(y>36&&y<37)
  assert.ok(g.player.hidden)
  assert.equal(g.interaction[1],'photo')
  g.action();g.shootPhoto()
  assert.ok(g.photos[0].label.includes('Колесо'))
  g.save()
  const resume=make(true,g.runs)
  assert.ok(Math.abs(resume.player.ground-y)<.01)
  assert.equal(resume.money,450)
  resume.ride()
  assert.equal(resume.player.ground,0)
  assert.equal(resume.player.hidden,false)
  assert.equal(resume.canTravel,true)
  assert.equal(resume.interaction[1],'wheel')
  g.t=g.player.wheelPass.end
  g.step(.04,{})
  assert.ok(!g.player.wheelPass)
  assert.ok(dist(g.player,wheelTicket)<.1)
  assert.equal(g.player.ground,0)
})

test('Fitting prices use the current shop and wardrobe, never allow an unpaid or malformed outfit',async()=>{
  const {priceOf,changeStyle}=await import('../src/dressing.js')
  const g=make(true)
  const d=world.doors.find(d=>d.tenants.some(t=>t.name==='Спортмастер'))
  move(g,d)
  g.enter(d,d.tenants.find(t=>t.name==='Спортмастер'))
  assert.ok(g.room.mirror)
  const initial={...g.player.outfit}
  const look={...initial,coat:2,jeans:1}
  assert.equal(priceOf(g,look),null)
  assert.equal(priceOf(g,{...look,boots:-1},true),null)
  assert.deepEqual(priceOf(g,look,true),{price:2300,changed:true})
  g.money=2200
  assert.ok(!changeStyle(g,look,true))
  assert.equal(g.money,2200)
  assert.deepEqual(g.player.outfit,initial)
  g.money=2400
  assert.ok(changeStyle(g,look,true))
  assert.equal(g.money,100)
  assert.ok(!changeStyle(g,look,true))
  assert.equal(g.money,100)
  assert.ok(changeStyle(g,initial))
  const resume=make(true,g.runs)
  assert.deepEqual(resume.player.outfit,initial)
  assert.ok(!changeStyle(resume,{...look,boots:2},true))
  assert.ok(changeStyle(resume,look))
  assert.equal(resume.money,100)
  const copy=make(true,resume.runs)
  assert.deepEqual(copy.player.outfit,look)
  copy.runs.explore.outfit={...look,boots:1,coat:777}
  assert.deepEqual(make(true,copy.runs).player.outfit,{...initial,jeans:1})
})

test('Две двери на Эшкинина ведут в один и тот же зал и позволяют выйти на противоположную сторону',()=>{
  const g=make(true)
  const [a,b]=[world.doors[7466],world.doors[7468]]
  assert.equal(a.tenants[0],b.tenants[0])
  assert.equal(b.alternate,a.id)
  let register,layout
  for(const [d,opposite] of [[a,b],[b,a]]){
    move(g,d)
    assert.equal(g.interaction[1],'door')
    g.action()
    assert.equal(g.door,d)
    assert.equal(g.room.door,a)
    assert.equal(g.otherExit,opposite)
    const snapshot=[g.room.width,g.room.depth,g.room.counter,g.room.clerk.variant]
    if(layout)assert.deepEqual(snapshot,layout)
    layout=snapshot
    if(register){
      assert.equal(register,g.till)
      assert.ok(g.emptyTill)
    }else{
      register=g.till
      g.robbed[register]=true
    }
    Object.assign(g.player,g.room.exit)
    assert.equal(g.interaction[0],'Выбрать выход')
    g.ui.exits=()=>g.leave(true,false,opposite)
    g.action()
    assert.equal(g.room,null)
    assert.ok(dist(g.player,opposite)<4)
    assert.equal(world.blocked(g.player.x,g.player.z,.33),false)
  }
  g.enter(b,b.tenants[0])
  g.leave(true,false,world.doors[455])
  assert.ok(dist(g.player,b)<4)
})

test('Соня успевает сесть во время выбора ответа, переживает сохранение и ждёт в машине, когда Даня выходит',()=>{
  let g=make(false,{story:{campaign:{version:2,id:'d03-g1',choices:{}},driving:true}})
  assert.equal(g.goal.id,'d03-g1')
  move(g,g.goal,true)
  g.player.yaw=g.car.yaw=1.894
  g.step(.03,{})
  assert.equal(g.dialogue.id,'d03-l1')
  assert.deepEqual(g.fares,['Соня'])
  const n=g.life.people.find(n=>n.ride?.car===g.car)
  assert.ok(n)
  assert.equal(n.appearance,'Соня')
  assert.equal(g.car.pendingSeats,1)
  const before=g.life.time
  for(let i=0;i<165;i++){
    g.step(1/30,{})
    g.graphics.lens(g)
    assert.ok(g.graphics.camera.position.toArray().every(Number.isFinite))
  }
  assert.equal(before,g.life.time)
  assert.equal(g.car.pendingSeats,0)
  assert.equal(g.car.waitingPassengers,0)
  assert.ok(!g.life.people.includes(n))
  assert.equal(g.dialogue.id,'d03-l1')
  g.save()
  const legacy=structuredClone(g.runs)
  delete legacy.story.fares
  assert.deepEqual(make(false,legacy).player.car.fares,['Соня'])
  g=make(false,g.runs)
  assert.deepEqual(g.player.car.fares,['Соня'])
  g.advance(0);g.advance();g.advance()
  assert.equal(g.goal.kind,'enter')
  g.ride()
  assert.equal(g.player.car,null)
  assert.equal(g.car.passengers,1)
  g.save()
  g=make(false,g.runs)
  assert.equal(g.car.passengers,1)
  assert.deepEqual(g.car.fares,['Соня'])
  g.ride()
  assert.equal(g.player.car,g.car)
  g.life.taxiStop(g.car,0,[])
  assert.equal(g.life.people.find(n=>n.ride?.car===g.car)?.appearance,'Соня')
})

test('Короткий разговор механика переживает остановку и загрузку без повтора первой фразы',async()=>{
  const {talkOnRoad}=await import('../src/ride-talk.js')
  let g=make(false,{story:{campaign:{version:2,id:'d07-g1',choices:{witness:0}},driving:true}})
  assert.equal(g.goal.id,'d07-g1')
  move(g,g.goal,true)
  g.step(.03,{})
  assert.equal(g.passengers,1)
  assert.equal(g.rideChat.id,'d07-g1')
  assert.equal(g.goal.kind,'drive')
  g.car.waitingPassengers=0;g.car.pendingSeats=0
  g.car.speed=8
  talkOnRoad(g,1.15)
  assert.equal(g.subtitle.speaker,'Механик')
  g.save()
  const seconds=g.remaining
  g=make(false,g.runs)
  assert.equal(g.rideChat.cursor,1)
  assert.equal(g.remaining,seconds)
  g.player.car.speed=7
  talkOnRoad(g,1.37)
  assert.equal(g.subtitle.speaker,'Даня')
  assert.equal(g.rideChat.cursor,2)
  assert.equal(g.remaining,seconds)
})

test('Две смотровые Башни возвращают в ту же галерею и сохраняют положение над арками',()=>{
  const {id,x,z}=world.doors[1907]
  let g=make(true,{explore:{location:{x,z}}})
  g.enter(world.doors[id],world.doors[id].tenants[0])
  assert.equal(g.room.terraces.length,2)
  assert.ok(g.room.width*g.room.depth<=g.room.footprint)
  for(const sign of [-1,1]){
    const target=g.room.terraces.find(a=>a.side===sign)
    for(const to of [{x:0,z:.1},target]){
      for(let j=0;j<90&&dist(g.player,to)>.11;j++){
        g.cameraYaw=bearing(g.player,to)
        g.go(1/35,{forward:1})
      }
      assert.ok(dist(g.player,to)<.2,'route to '+JSON.stringify(to))
    }
    assert.equal(g.interaction[1],'roof')
    g.action()
    assert.equal(g.room,null)
    assert.equal(g.player.terrace.side,sign)
    assert.equal(g.interaction[1],'return')
    assert.ok(!g.canTravel)
    g.graphics.lens(g)
    assert.ok(g.graphics.camera.position.y>12)
    g.equip(1);g.weapon=0;g.switchTo(1);assert.equal(g.weapon,0)
    const start={x:g.player.x,z:g.player.z}
    for(let i=0;i<120;i++)g.step(1/30,{forward:1,fire:true})
    assert.ok(dist(start,g.player)>1&&dist(start,g.player)<8)
    assert.equal(g.player.ground,10.667)
    assert.equal(g.interaction[1],'photo')
    assert.equal(g.life.wanted,0)
    g.action();g.graphics.lens(g)
    assert.ok(g.photo)
    g.action()
    assert.match(g.photos[0].label,/Башня/)
    const prev={x:g.player.x,z:g.player.z}
    g=make(true,structuredClone(g.runs))
    assert.ok(g.player.terrace)
    assert.ok(dist(prev,g.player)<.001)
    g.ride()
    assert.equal(g.room.door.id,id)
    assert.equal(g.player.ground,0)
    assert.ok(dist(g.player,target)<.54&&!g.room.blocked(g.player.x,g.player.z,.33))
  }
  g.leave()
  assert.ok(dist(g.player,world.doors[id])<4)
  assert.equal(g.player.terrace,null)
})

test('От площади Никонова можно дойти до театра и спуститься по той же лестнице',()=>{
  const g=make(true),d=world.doors[479],s=d.stairs
  move(g,s.at(0,s.depth+2))
  const p=g.player
  g.cameraYaw=bearing(p,d)
  const heights=new Set()
  for(let i=0;i<Math.ceil(35*11/jog)&&dist(p,d)>1.24;i++){
    g.step(1/35,{forward:1})
    heights.add(Math.round(p.ground*10))
  }
  assert.ok(heights.size>=13)
  assert.equal(p.ground,s.height)
  assert.equal(g.interaction?.[2]?.id,d.id)
  g.action()
  assert.equal(g.room.door.id,d.id)
  g.leave()
  assert.equal(p.ground,s.height)
  for(let i=0;i<Math.ceil(35*8/jog);i++)g.step(1/35,{forward:1})
  assert.equal(p.ground,0)
  assert.ok(dist(p,d)>9)
  const column=s.at(3.041,1.2)
  assert.ok(world.solid(column.x,3.7,column.z))
})

test('Утрата сюжетного пассажира возвращает на контрольную точку с единственной копией в машине',()=>{
  const g=make(false,{story:{campaign:{version:2,id:'d03-g1',choices:{}},driving:true}})
  move(g,g.goal,true)
  g.step(.03,{})
  g.advance(0);g.advance();g.advance()
  assert.equal(g.goal.kind,'enter')
  const id=g.goal.id
  g.life.hooks.lostFare(0,'Погиб пассажир')
  g.step(.03,{})
  assert.equal(g.lostFare,null)
  assert.equal(g.goal.id,id)
  assert.equal(g.life.people.filter(o=>o.appearance==='Соня').length,0)
  assert.equal(g.fareCar,g.car)
  assert.deepEqual(g.car.fares,['Соня'])
  const copy=make(false,structuredClone(g.runs))
  assert.equal(copy.goal.id,id)
  assert.deepEqual(copy.car.fares,['Соня'])
})

test('Драмтеатр на площади Никонова, оба ответа, семь камер и билет после перезагрузки',()=>{
  const d=world.doors[479]
  function boxOffice(g){
    move(g,d)
    g.enter(d,d.tenants[0])
    Object.assign(g.player,g.room.counter)
    return g.room
  }
  for(const answer of [0,1]){
    let g=make(true)
    const fee=g.money
    let foyer=boxOffice(g)
    g.transaction()
    assert.equal(g.money,fee-340)
    assert.equal(g.dialogue.id,'meter-01')
    if(answer){
      const saved=structuredClone(g.runs)
      assert.ok(dist(saved.explore.location,d)<.01)
      g.load(true,saved)
      assert.ok(!g.show&&!g.room)
      foyer=boxOffice(g)
      g.transaction()
      assert.equal(g.money,fee-340)
    }
    const shots=new Set(),lines=[]
    while(g.show){
      assert.ok(lines.length<13)
      assert.ok(g.player.seated>0)
      for(let i=0;i<70;i++)g.step(1/30,{forward:1})
      assert.equal(g.player.z,2.844)
      g.graphics.lens(g)
      const c=g.graphics.camera
      assert.ok(c.position.toArray().every(Number.isFinite)&&c.fov>10)
      lines.push(g.dialogue.id)
      shots.add(g.dialogue.shot)
      if(g.dialogue.options){
        const id=g.dialogue.id
        g.advance()
        g.advance(2)
        assert.equal(g.dialogue.id,id)
      }
      g.advance(answer)
    }
    assert.equal(lines.length,13)
    assert.equal(shots.size,7)
    assert.equal(lines[4],answer?'meter-07':'meter-05')
    assert.equal(g.room,foyer)
    assert.equal(g.dialogue,null)
    assert.equal(g.money,fee-340)
    assert.equal(g.player.seated,0)
    assert.ok(dist(g.player,g.room.counter)<.01)
    assert.equal(Object.keys(g.inventory).length,0)
    g.transaction()
    assert.equal(g.money,fee-680)
    g.load(true,null)
  }
  const poor=make(true)
  boxOffice(poor)
  poor.remaining=33
  poor.transaction()
  assert.ok(!poor.show)
  poor.remaining=0
  poor.money=339
  poor.transaction()
  assert.ok(!poor.show)
})
test('Верхнее фойе. Марш снизу вверх и обратно, оплата на разных уровнях',()=>{
  const g=make(true),d=world.doors[479]
  move(g,d)
  g.enter(d,d.tenants[0])
  const p=g.player,r=g.room,b=r.balcony
  const walk=(x,z)=>{
    for(let i=0;i<220&&dist(p,{x,z})>.09;i++){
      g.cameraYaw=bearing(p,{x,z})
      g.step(1/36,{forward:1})
    }
    assert.ok(dist(p,{x,z})<.12,'Остановка у '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    g.graphics.lens(g)
    assert.ok(Number.isFinite(g.graphics.camera.position.y))
  }
  walk(b.x,p.z)
  walk(b.x,b.end-.82)
  assert.equal(p.ground,b.rise)
  walk(b.piano.x,b.piano.z)
  assert.equal(g.interaction?.[1],'piano')
  const cash=g.money
  g.transaction()
  assert.equal(g.money,cash)
  assert.ok(!g.show)
  assert.ok(!g.open(0,0))
  walk(b.x,b.end-.82)
  walk(b.x,b.start+.79)
  assert.equal(p.ground,0)
  walk(0,b.start+.79)
  walk(0,r.counter.z)
  assert.equal(g.interaction?.[1],'counter')
  assert.ok(r.blocked(b.x,b.end-.1,.29,0))
  assert.ok(!r.blocked(b.x,b.end-.1,.29,b.rise))
  assert.ok(!r.blocked(0,0,.29,0))
  assert.ok(r.blocked(0,0,.29,b.rise))
})
test('Билет из фойе. Одно приглашение, отсутствие диалогов через пол и открытые двери партера',async()=>{
  const {completeSong,admission}=await import('../src/show.js')
  const g=make(true),d=world.doors[479]
  move(g,d)
  g.enter(d,d.tenants[0])
  const p=g.player,r=g.room,b=r.balcony
  Object.assign(p,b.doors[0])
  g.action()
  assert.equal(g.show,null)
  for(let i=0;i<500;i++)g.step(1/30,{})
  assert.equal(g.subtitle,null)
  const before=g.money
  assert.ok(completeSong(g))
  assert.ok(!completeSong(g))
  assert.equal(admission(g),0)
  g.action()
  assert.equal(g.dialogue.id,'meter-01')
  for(let i=0;i<13;i++)g.advance(1)
  assert.equal(g.show,null)
  assert.equal(p.ground,b.rise)
  assert.equal(g.money,before)
  assert.equal(admission(g),340)
  assert.equal(g.interaction?.[1],'parterre')
  assert.ok(!completeSong(g))
})
