import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {boatClear,steerBoat,boarding,boatPrompt,boardTour,tourTarget,disembark} from '../src/boating.js'
import {riverLife,fromStern} from '../src/river-life.js'
import {restoreWater} from '../src/swimming.js'
import {navigable} from '../src/geo/water.js'
import {Scene} from 'three'
import {wake} from '../src/render/wake.js'
import {inspectTour} from '../tools/vehicles-tour-fit.mjs'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const dt=1/30

function intro(i=1,angle=0,distance=2.36,quality=0){
  const events=[]
  const g=new Run({world,mobile:true,settings:{quality,aim:true,auto:false},
    hint:text=>events.push(text),sound:{fx(){},speak(a){events.push(a.text)},stopVoice(){}}})
  g.load(true,{explore:{location:boarding,money:2100,minutes:960}})
  const b=g.boats[i]
  g.reported=events
  const p=g.player
  const yaw=b.yaw+angle
  restoreWater(g,{swimming:true,location:{x:b.x+distance*Math.cos(yaw),
    z:b.z+distance*Math.sin(yaw),yaw:yaw-Math.PI/2}})
  g.cameraYaw=p.yaw
  g.step(dt,{})
  return g
}
function run(g,n,keys={}){for(let i=0;i<n;i++)g.step(dt,keys)}
function finish(g){
  for(let i=0;i<200&&g.player.boat?.change;i++){
    const p={x:g.player.x,z:g.player.z}
    run(g,1,{gas:1,steer:1})
    assert.ok(dist(p,g.player)<.137,'The swimmer jumped')
  }
  assert.ok(!g.player.boat?.change)
}
function reload(g){
  const {boat:b,x,z}=g.player
  g.save()
  const save=JSON.parse(JSON.stringify(g.runs))
  g.load(true,save)
  const c=g.player.boat
  assert.ok(c&&c===g.boats[b.i]&&b!==c)
  assert.equal(g.boats.filter(v=>v.tour).length,1)
  assert.equal(c.change?.mode,b.change?.mode)
  assert.equal(c.guest,b.guest)
  assert.equal(c.inside,b.inside)
  assert.ok(dist(g.player,{x,z})<.001)
  return c
}

test('Сесть рядом с туристкой можно по E и F, педали и руль остаются у неё, билет проката не списывается',()=>{
  for(const key of ['action','ride']){
    const g=intro(1,key==='ride'?Math.PI:0)
    const b=g.boats[1],p=g.player,a={...b}
    g.boatPass=true
    assert.ok(p.swimming&&!p.boat)
    assert.equal(g.interaction[1],'tour')
    assert.ok(g.rideTarget.vehicle===b&&g.driverTarget.vehicle===b)
    g[key]()
    assert.equal(p.boat,b)
    assert.ok(!p.swimming&&b.guest&&b.change.mode==='guest')
    assert.ok(!g.driverTarget&&!g.rideTarget&&!boatPrompt(g))
    assert.ok(!g.driveTransit()&&!disembark(g))
    assert.ok(g.reported.some(text=>text.includes('Справа')))
    finish(g)
    g.changeView();assert.ok(b.inside)
    run(g,118,{gas:-1,handbrake:true})
    assert.ok(dist(b,a)>3.6&&b.speed>1)
    assert.equal(g.interaction[1],'land')
    assert.equal(g.waterTarget,null)
    g.action()
    assert.equal(b.change.mode,'leave')
    finish(g)
    assert.ok(p.swimming&&!p.boat&&!p.handrail&&!p.hidden)
    assert.ok(dist(p,b)>2.16&&dist(p,b)<2.78)
    assert.ok(!g.life.pending&&!g.life.wanted)
    assert.ok(g.boatPass&&g.money===2100)
    assert.equal(g.boats[1],b)
    assert.ok(g.reported.some(text=>text.includes('компанию')))
  }
})

test('У всех трёх экипажей G перехватывает руль исходного катамарана, экипаж остаётся, после выхода игрок в реке',()=>{
  for(let i=0;i<3;i++){
    const g=intro(i,i===2?0:Math.PI,2.52,i)
    const p=g.player,b=g.boats[i],crew=[...b.crew],start={...b}
    if(i!==1){
      assert.ok(!g.rideTarget&&!g.interaction)
      assert.ok(!boardTour(g)&&p.swimming)
    }
    assert.ok(g.driverTarget.car===b&&g.driveTransit())
    assert.equal(b.change.mode,'seize')
    assert.ok(g.life.pending?.event==='theft'||g.life.wanted===1)
    finish(g)
    assert.ok(p.boat===b&&!b.guest&&!b.speed&&!p.hidden&&!g.driverTarget)
    assert.ok(dist(b,start)<.00001)
    run(g,105,{gas:1,steer:.144})
    assert.equal(g.life.wanted,1)
    assert.ok(g.life.lastSeen.swimming&&!g.life.arrest)
    assert.ok(dist(b,start)>4&&dist(p,b)<.00001&&b.speed>2)
    assert.ok(!b.race&&!g.waterTarget&&!g.canTravel)
    assert.deepEqual(b.crew,crew)
    g.ride()
    finish(g)
    assert.ok(p.swimming&&dist(p,b)<3&&dist(p,boarding)>24)
    assert.ok(g.boats[i]===b&&!b.tour&&b.returnSeat>0)
    assert.ok(!g.driverTarget)
    run(g,70)
    assert.ok(!b.returnSeat&&boatClear(world,b.x,b.z,b.yaw))
    assert.deepEqual(b.crew,crew)
    assert.equal(g.money,2100)
  }
})

test('Смена мест G во время приветствия откладывает возражение, не прерывает голос и не вызывает второй штраф',()=>{
  const g=intro(1),b=g.boats[1]
  g.ride()
  finish(g)
  assert.ok(g.subtitle?.end>g.t)
  const line=g.subtitle
  assert.ok(g.driveTransit())
  assert.equal(b.change.mode,'swap')
  assert.equal(g.subtitle,line)
  assert.ok(!g.driveTransit()&&!b.guest)
  run(g,112)
  assert.ok(g.player.boat===b&&!b.change)
  assert.equal(g.life.wanted,1)
  assert.equal(g.reported.filter(text=>text.includes('Отдайте руль')).length,1)
  assert.equal(g.reported.filter(text=>text.includes('розыск')).length,1)
  assert.equal(g.money,2100)
})

test('Видимость с набережной ускоряет вызов полиции, спиной к лодке патруль её не замечает',()=>{
  for(const kind of ['owner','witness','patrol','lookingAway']){
    const g=intro(0,Math.PI),p=g.player,l=g.life
    // Open slope on the east bank of the channel. The observer sees
    // the hull above the water at a horizontal distance of 22 metres.
    const x=945.49,z=-387.71,ground=world.floor(x,z)
    const n={x,z,hp:100,yaw:Math.atan2(p.x-x,z-p.z)+(kind==='lookingAway'?Math.PI:0),
      police:kind==='patrol'||kind==='lookingAway',ground}
    assert.ok(!world.wet(x,z)&&!world.blocked(x,z,.35,ground))
    l.people.length=0;l.cars.length=0
    if(kind!=='owner')l.people.push(n)
    g.driveTransit()
    if(kind==='patrol'){
      assert.ok(!l.pending&&l.wanted===1&&l.lastSeen.swimming)
    }else{
      assert.ok(!l.wanted&&l.pending?.swimming)
      assert.ok(Math.abs((l.pending.at-l.time)-(kind==='witness'?1.8:3.1))<.001,kind)
      if(kind==='witness')assert.ok(n.call>l.time&&n.rest>l.time)
    }
  }
})

test('Сохраняются посадка с дальнего борта, камера гостя, передача руля, остаток времени звонка и выход',()=>{
  const g=intro(1,Math.PI)
  g.boatPass=true
  g.action()
  run(g,25)
  let b=reload(g)
  finish(g)
  g.changeView();run(g,11)
  b=reload(g)
  assert.ok(b.guest&&b.inside&&g.driverTarget.vehicle===b)
  assert.ok(g.driveTransit())
  run(g,19)
  const remaining=g.life.pending.at-g.life.time
  b=reload(g)
  run(g,1)
  assert.ok(Math.abs(g.life.pending.at-g.life.time-remaining+dt)<.01)
  finish(g)
  run(g,71,{gas:1})
  assert.equal(g.life.wanted,1)
  b=reload(g)
  assert.ok(!b.guest&&g.life.wanted===1)
  g.ride()
  run(g,9)
  b=reload(g)
  finish(g)
  assert.ok(g.boatPass&&g.money===2100&&!g.player.boat&&g.player.swimming)
  assert.ok(dist(g.player,b)<2.78&&navigable(world,g.player.x,g.player.z))
})

test('С берега, издалека, в бою и со связанным пассажиром захват недоступен',()=>{
  const g=intro(1),p=g.player,b=g.boats[1]
  assert.ok(tourTarget(g,true))
  Object.assign(p,{swimming:false})
  assert.ok(!g.rideTarget&&!g.driverTarget&&!boardTour(g,true))
  p.swimming=true
  for(const [obj,k,val]of [[b,'active',false],[p,'ragdoll',{}],[p,'car',{}],[p,'passenger',{}],
    [g,'passengers',1],[g,'enemies',[{}]],[g,'remaining',15],[g,'chase',{active:true}]]){
    const was=obj[k];obj[k]=val
    assert.ok(!tourTarget(g)&&!tourTarget(g,true),k)
    obj[k]=was
  }
  assert.ok(!intro(1,0,6.18).driverTarget)
})

test('Два корпуса не накладываются, члены экипажа не замещаются при смене рейса',()=>{
  const g=intro(),b=g.boats[1],other=g.boats[0]
  assert.ok(g.driveTransit())
  finish(g)
  Object.assign(other,{x:b.x+8*Math.sin(b.yaw),z:b.z-8*Math.cos(b.yaw)})
  for(let j=0;j<114;j++){
    steerBoat(world,b,dt,{gas:1},g.boats)
    assert.ok(dist(b,other)>=3.69)
  }
  assert.ok(dist(b,other)<3.8&&Math.abs(b.speed)<.28)
  const c={...b}
  for(let j=0;j<70;j++)steerBoat(world,b,dt,{gas:-1},g.boats)
  assert.ok(dist(c,b)>2)
  g.minutes=23*60
  riverLife(g,dt)
  assert.ok(g.boats[1]===b&&b.active)
})

test('На реальной сетке катамарана проверены 4 посадки, 48 фаз педалей и возврат хозяина',()=>{
  const metrics=inspectTour(false,world)
  assert.equal(metrics.length,4)
  for(const r of metrics){
    const id=r.i+' '+r.mode
    assert.ok(r.samples===48&&r.back>=10,id)
    assert.ok(r.hand<.001&&r.foot<.001&&r.bench<.009,id)
    assert.ok(r.stern<.003&&r.grip<.012,id)
    assert.ok(r.hipGap>.61&&r.faceGap>.61&&r.overhead<1.46,id)
    assert.ok(r.step<.145&&r.headStep<.174&&r.wristStep<.28&&r.ankleStep<.23,id)
  }
})

test('С пологого берега у Патриаршей вплавь к первому экипажу, мягкий поворот к пловцу и посадка',()=>{
  const g=intro()
  const location={x:943.997,z:-373.654,yaw:-1.2602}
  g.load(true,{explore:{location,view:location.yaw,day:1,minutes:960,money:2100}})
  const p=g.player,b=g.boats[0]
  assert.ok(!p.swimming&&!p.boat&&b.crew.length===1)
  let water=0,invited=false
  for(let i=0;i<30*18&&g.rideTarget?.vehicle!==b;i++){
    if(p.swimming){
      water||=g.t
      if(g.t-water>1.3)g.cameraYaw=Math.atan2(b.x-p.x,p.z-b.z)
    }
    const yaw=b.yaw
    run(g,1,{forward:1,sprint:true})
    if(b.meet){
      invited=true
      assert.ok(Math.abs(yaw-b.yaw)<.03)
    }
  }
  assert.ok(water&&invited&&g.rideTarget?.vehicle===b)
  assert.ok(b.speed<.46)
  g.ride()
  finish(g)
  assert.ok(p.boat===b&&b.guest)
  assert.equal(g.reported.filter(text=>text.includes('Справа')).length,1)
  g.day=2
  run(g,37)
  assert.deepEqual(b.crew,[24])
  const loaded=reload(g)
  assert.deepEqual(loaded.crew,[24])
  assert.ok(loaded.guest)
  assert.equal(g.boats[2].crew.length,1)
  assert.equal(g.boats[1].crew.length,1)
})

test('У западной стенки протоки корпус отходит в два приёма, пропуская пловца, и возвращается на курс',()=>{
  const g=intro(0,Math.PI),b=g.boats[0],p=g.player
  // Heading left by a player after a 22-second run to a concave bank.
  Object.assign(b,{x:877.764,z:-332.37,yaw:-2.424,s:12.35,speed:0,yawSpeed:0,returnSeat:fromStern,rejoin:true})
  const dx=-2.531,dz=.208
  restoreWater(g,{swimming:true,location:{x:b.x+dx*Math.cos(b.yaw)-dz*Math.sin(b.yaw),
    z:b.z+dx*Math.sin(b.yaw)+dz*Math.cos(b.yaw)}})
  assert.ok(p.swimming&&boatClear(world,b.x,b.z,b.yaw))
  for(let i=0;i<30*48;i++){
    const x=b.x,z=b.z
    g.t+=dt
    riverLife(g,dt)
    assert.ok(boatClear(world,b.x,b.z,b.yaw))
    assert.ok(Math.hypot(x-b.x,z-b.z)<.087&&dist(b,p)>2.16)
    if(!b.rejoin)break
  }
  assert.ok(!b.rejoin&&dist(b,p)>13)
})

test('Повреждённое сохранение не подменяет катамаран и не создаёт нечисловых координат игрока',()=>{
  const g=intro()
  g.ride();run(g,2)
  g.save()
  const save=structuredClone(g.runs)
  for(const damage of [
    b=>{b.change.points[0].d=NaN},
    b=>{b.change.climb=0},
    b=>{b.change.points[0].x=11032},
    b=>{b.i=2},
    b=>{b.length=0}
  ]){
    const data=structuredClone(save)
    damage(data.explore.boat)
    g.load(true,data)
    assert.ok(!g.player.boat&&Number.isFinite(g.player.x+g.player.z))
    assert.ok(!g.boats.some(b=>b.tour))
  }
})

test('Вода учитывает отдельно подплывающего Даню и корпус, исключает двойную пену в экипаже и меняет направление задним ходом',()=>{
  const g=intro(),p=g.player,b=g.boats[1],uniforms={}
  const update=wake(new Scene(),uniforms)
  function count(){
    update(g,0)
    return uniforms.rcTourCount.value
  }
  const afloat=count()
  assert.ok(afloat>0)
  g.ride()
  assert.equal(count(),afloat)
  assert.ok(uniforms.rcSwim.value.z<1)
  finish(g)
  assert.equal(count(),afloat-1)
  assert.ok(uniforms.rcSwim.value.z>1)
  assert.equal(uniforms.rcWake.value.x,b.x)
  assert.equal(uniforms.rcWake.value.y,b.z)
  const {z,w}=uniforms.rcWake.value
  b.speed=p.speed=-1
  update(g,.5)
  assert.ok(Math.abs(uniforms.rcWake.value.z+z)<.001&&Math.abs(uniforms.rcWake.value.w+w)<.001)
  g.ride()
  finish(g)
  assert.equal(count(),afloat)
  assert.ok(uniforms.rcSwim.value.z<1)
})
