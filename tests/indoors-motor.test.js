import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {vehicleEntry} from '../src/garage.js'
import {buyMotor} from '../src/motor-stock.js'
import {atDealer,orderAtDealer} from '../src/dealer-order.js'
import {makeRoom} from '../src/indoors/index.js'
import {motorPlan} from '../src/indoors/motor-profile.js'
import {glossToken} from '../src/indoors/motor-gloss.js'
import {routeKey} from '../src/indoors/motor-post.js'
import {localMenu,stationMenu,order,pocket} from '../src/indoors/refreshment.js'
import {startWash,washStep,washPrompt} from '../src/vehicles/wash.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const rows=world.doors.flatMap(d=>d.tenants.map(t=>[d,t,motorPlan(d,t)])).filter(([,,p])=>p)
const set=(p,o)=>Object.assign(p,{x:o.x,z:o.z,ground:0,y:0,speed:0})
const target=(r,id)=>r.objects.find(o=>o.station===id)
const make=(free=false,saved=null)=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(text){this.message=text},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(free,saved)
  for(let n=0;g.dialogue&&n<20;n++)g.advance(g.dialogue.choice?0:undefined)
  return g
}
function inside(g,d,t){
  if(g.room)g.leave()
  g.life.reset()
  set(g.player,{x:d.x+d.nx,z:d.z+d.nz})
  g.fixtures.refresh(g.player)
  g.enter(d,t)
  return g.room
}

function clear(r){
  const n=Math.ceil((r.exit.z-r.counter.z)/.078)
  for(let i=0;i<=n;i++)assert.equal(r.blocked(0,r.counter.z+i*(r.exit.z-r.counter.z)/n,.48),false)
  for(const a of [...r.objects||[],...r.visitors,r.clerk]){
    assert.equal(r.blocked(a.x,a.z,a===r.clerk?.42:.43),false,r.scene.name+' '+a.station)
    if(a.ground===0){
      assert.ok(dist(r.counter,a)>1.82&&dist(r.exit,a)>1.32)
      for(const b of r.visitors)assert.ok(dist(a,b)>1.04)
    }
  }
  for(const a of r.waiting)assert.equal(r.blocked(a.x,a.z,.17),true)
  let count=0
  r.scene.traverse(m=>{
    if(m.isMesh){
      const shape=m.geometry
      if(!shape.boundingSphere)shape.computeBoundingSphere()
      assert.ok(Number.isFinite(shape.boundingSphere.radius))
      count+=(m.count??1)*(shape.index?.count??shape.attributes.position.count)/3
    }
  })
  assert.ok(count<69000,r.scene.name+' '+count)
  return count
}

test('Салоны и мастерские сохраняют проходы к экспонатам, кассе и выходу',t=>{
  for(const [id,code,evidence] of [[2025,'haval','hall'],[2024,'lada','archive'],[1196,'bosch','chain'],
    [113,'moto','analogue'],[685,'tow','analogue']]){
    const [,,p]=rows.find(([d,,p])=>d.id===id&&p.code===code)
    assert.equal(p.evidence,evidence)
  }
  let orders=0,stages=0,max=0
  for(const [d,tenant,p] of rows){
    if(p.family!=='motor')continue
    const r=makeRoom(d,tenant)
    assert.equal(r.profile.code,p.code)
    max=Math.max(max,clear(r))
    const dealer=r.objects?.find(o=>o.station==='dealer')
    if(p.mode==='dealer'){
      orders++
      assert.ok(dealer)
      assert.ok(dealer.models.every(vehicleEntry))
      assert.ok(vehicleEntry(dealer.feature).palette.includes(dealer.paint))
      if(target(r,'spin'))stages++
    }else assert.equal(dealer,undefined)
    r.dispose()
    assert.equal(r.scene.children.length,0)
  }
  assert.ok(stages>=20&&orders>=21)
  t.diagnostic('Заказов '+orders+', подиумов '+stages+', до '+max+' треугольников')
})

test('Один подиум переключается между вращением, местом водителя и образцами кузова',()=>{
  let cockpits=0
  const camera=new PerspectiveCamera(55,2,.08,600)
  for(const [d,tenant,p] of rows){
    if(p.mode!=='dealer')continue
    const r=makeRoom(d,tenant)
    const spin=target(r,'spin'),paint=target(r,'paint'),order=target(r,'dealer')
    if(!spin){r.dispose();continue}
    const car=vehicleEntry(order.feature),model=r.scene.getObjectByName('Автомобиль · '+car.name)
    const player=set({hp:100},spin),g={room:r,player,minutes:805,garage:{}}
    assert.equal(model.userData.paint,order.paint)
    assert.equal(r.drill(camera,player),false)
    const heading=model.rotation.y
    assert.match(spin.read(g),/360/)
    for(let i=0;i<60;i++)r.update(1/30,player,805)
    assert.notEqual(model.rotation.y,heading)
    assert.ok(r.drill(camera,player)&&camera.fov<56)
    assert.match(spin.prompt,/Сесть/)
    spin.read(g)
    const cab=model.getObjectByName('Место водителя')
    assert.ok(cab.visible)
    const count=model.geometry.drawRange.count
    r.update(.035,player,805)
    assert.ok(r.drill(camera,player)&&camera.fov>65)
    const direction=camera.getWorldDirection(new Vector3())
    assert.ok(direction.z>.73&&camera.position.y>1.16)
    assert.ok(Number.isFinite(count)&&count<model.geometry.index.count)
    r.update(.041,set(player,r.start),805)
    assert.ok(!cab.visible&&!r.drill(camera,player))
    assert.equal(model.geometry.drawRange.count,model.geometry.index.count)
    let released=0
    cab.traverse(o=>{if(o.isMesh)o.geometry.addEventListener('dispose',()=>released++)})
    if(paint){
      const before=order.paint
      set(player,paint)
      paint.read(g)
      assert.notEqual(order.paint,before)
      assert.equal(model.userData.paint,order.paint)
      assert.ok(car.palette.includes(order.paint))
      r.alarm=true
      r.update(.04,player,806)
      assert.ok(!r.drill(camera,player))
    }
    r.dispose()
    assert.ok(released>0&&!cab.parent)
    assert.equal(r.scene.children.length,0)
    cockpits++
  }
  assert.ok(cockpits>=20)
})

test('Заказ привязан к терминалу. При отсутствии места, розыске или нехватке денег выход и счёт не меняются',()=>{
  const g=make()
  const [d,t]=rows.find(([d,,p])=>d.id===2025&&p.mode==='dealer')
  const r=inside(g,d,t),o=target(r,'dealer'),paint=target(r,'paint')
  const {price}=vehicleEntry(o.feature)
  const before=g.car,mission=g.campaign.snapshot()
  g.car.hp=48
  g.money=price-1
  assert.ok(!atDealer(g,o))
  set(g.player,paint)
  paint.read(g)
  const color=o.paint
  set(g.player,o)
  assert.ok(atDealer(g,o))
  assert.ok(!atDealer(g,{...o}))
  const place=()=>orderAtDealer(g,o,o.feature,color)
  assert.ok(!place())
  assert.equal(g.money,price-1)
  g.money=price+151
  assert.equal(orderAtDealer(g,o,'tipper',0),false)
  g.life.wanted=1
  assert.ok(!place())
  g.life.wanted=0
  g.passengers=1
  assert.ok(!place())
  g.passengers=0
  const saved=world.near
  try{
    world.near=function(x,z,r,key){return key==='segments'?[]:saved.call(this,x,z,r,key)}
    assert.ok(!place())
    assert.match(g.message,/нет места/i)
    assert.equal(g.money,price+151)
    assert.equal(g.car,before)
    assert.equal(g.room,r)
    assert.equal(g.garage[o.feature],undefined)
  }finally{world.near=saved}
  assert.ok(place())
  assert.equal(g.room,null)
  assert.ok(g.pin.vehicle)
  assert.equal(g.car.color,color)
  assert.equal(g.garage.cab.hp,48)
  assert.equal(g.money,151)
  assert.deepEqual(g.campaign.snapshot(),mission)
  assert.ok(!place())
  const restored=make(false,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(restored.money,151)
  assert.equal(restored.currentCar,o.feature)
  assert.equal(restored.car.color,color)
  assert.equal(restored.garage.cab.hp,48)
  assert.deepEqual(restored.campaign.snapshot(),mission)
  assert.ok(restored.callCar('cab'))
  const next=target(inside(restored,d,t),'dealer')
  set(restored.player,next)
  assert.ok(orderAtDealer(restored,next,next.feature,next.paint))
  assert.equal(restored.money,151)
  assert.equal(restored.car.color,color)
})

test('Подача каждой основной модели от реальной двери работает со штатным поиском обочины',t=>{
  const g=make(true)
  let count=0,max=0
  for(const [d,tenant,p] of rows){
    if(p.mode!=='dealer')continue
    const o=target(inside(g,d,tenant),'dealer')
    set(g.player,o)
    let opened
    g.ui={garage(k){opened=k}}
    g.action()
    assert.equal(opened,o)
    const cash=g.money
    assert.ok(orderAtDealer(g,o,o.feature,o.paint),d.id+' '+tenant.name+' '+g.message)
    assert.equal(g.money,cash)
    assert.equal(g.currentCar,o.feature)
    assert.ok(g.life.cars.includes(g.car)&&g.car.parked)
    max=Math.max(max,dist(g.car,g.player))
    count++
  }
  assert.ok(count>=21&&max<140)
  t.diagnostic(count+' подач, максимальное расстояние '+max.toFixed(1)+' м')
})

const bottle='Автошампунь',washes=rows.filter(([,,p])=>p.family==='wash')
function machine(g,d,t){
  const r=inside(g,d,t)
  const o=target(r,'gloss')
  const {guide,coat}=r.scene.getObjectByName('Блеск · капот').material.uniforms
  set(g.player,o)
  assert.equal(g.interaction[2],o)
  g.action()
  const step=(frames=1)=>{for(let i=0;i<frames;i++)r.update(1/30,g.player,g.minutes)}
  function tap(succeed=true){
    const a=guide.value
    assert.equal(a.w,1)
    let i=0
    while((Math.abs(a.x-a.y)<=a.z)!==succeed&&i++<88)step()
    assert.ok(i<88)
    g.action()
    assert.equal(a.w,0)
    // An extra touch on the same frame never counts as a second stage.
    g.action()
    step(30)
  }
  return {r,step,tap,coat:coat.value,guide:guide.value}
}

test('В залах моек остаются открыты касса, игровая стойка, ожидание и проход к выходу',t=>{
  let count=0,max=0
  for(const [d,tenant,p] of washes){
    const r=makeRoom(d,tenant)
    assert.equal(r.profile.code,p.code)
    if(d.id===2030){
      assert.equal(r.profile.evidence,'part')
      const a=r.scene.getObjectByName('Робомойка · портал')
      const z=a.position.z
      r.update(.08,r.start,1092)
      assert.notEqual(a.position.z,z)
    }
    assert.ok(target(r,'gloss'))
    max=Math.max(max,clear(r))
    assert.equal(r.shop.item,bottle)
    assert.equal(r.shop.price,125)
    r.dispose()
    assert.equal(r.scene.children.length,0)
    count++
  }
  t.diagnostic(count+' залов моек, до '+max+' треугольников')
  assert.ok(count>=15)
})

test('Блеск. Один флакон при трёх точных нажатиях, мойка списывает его, жетон живёт после загрузки',()=>{
  const [d,t]=washes.find(([d])=>d.id===2030)
  const g=make(true)
  const before=g.money
  const lost=machine(g,d,t)
  lost.tap()
  lost.tap(false)
  lost.tap()
  assert.equal(lost.coat.x,3)
  assert.equal(g.inventory[glossToken],undefined)
  assert.equal(g.inventory[bottle],undefined)
  const trial=machine(g,d,t)
  trial.tap()
  trial.tap()
  trial.tap()
  assert.equal(g.money,before)
  assert.equal(g.inventory[glossToken],1)
  assert.equal(g.inventory[bottle],1)
  const copy=make(true,JSON.parse(JSON.stringify(g.runs)))
  assert.equal(copy.inventory[glossToken],1)
  assert.equal(copy.inventory[bottle],1)
  const c=copy.car,b=d.carWash
  Object.assign(c,{x:b.x,z:b.z,yaw:b.yaw,speed:0,mud:.79,hp:58})
  copy.player.car=c
  set(copy.player,b)
  assert.match(washPrompt(copy)[0],/130 ₽/)
  startWash(copy)
  assert.equal(copy.wash.shampoo,true)
  for(let i=0;i<260;i++)washStep(copy,1/30,{})
  assert.equal(copy.money,before-130)
  assert.equal(copy.inventory[glossToken],1)
  assert.equal(copy.inventory[bottle],undefined)
  assert.equal(c.hp,58)
  const after=make(true,JSON.parse(JSON.stringify(copy.runs)))
  after.player.car=null
  assert.equal(after.inventory[glossToken],1)
  assert.equal(after.inventory[bottle],undefined)
  const handover=washes.find(([d])=>d.id===1675)
  const second=machine(after,...handover)
  for(let i=0;i<3;i++)second.tap()
  assert.equal(after.inventory[glossToken],1)
  assert.equal(after.inventory[bottle],undefined)
  assert.equal(after.money,before-130)
  set(after.player,after.room.counter)
  let open=false
  after.ui={counter(){open=true}}
  after.transaction()
  assert.ok(open)
  assert.equal(after.money,before-130)
  assert.ok(buyMotor(after,after.tenant,'shampoo').ok)
  assert.equal(after.car.hp,58)
  assert.equal(after.inventory[bottle],1)
  assert.equal(after.money,before-255)
})

test('Блеск. Прерывание у витрины, уход и тревога не оставляют активной камеры или награды',()=>{
  const g=make(true)
  const desk=washes.find(([d])=>d.id===1526)
  const c=new PerspectiveCamera(65,1.9,.05,1100)
  for(const reason of ['alarm','walking','idle']){
    const {r,step,tap,guide}=machine(g,...desk)
    tap()
    assert.ok(r.drill(c,g.player))
    if(reason==='alarm')r.alarm=true
    if(reason==='walking')set(g.player,r.exit)
    step(reason==='idle'?1270:2)
    assert.equal(guide.w,0)
    assert.equal(r.drill(c,g.player),false)
    assert.equal(g.inventory[glossToken],undefined)
    assert.equal(g.inventory[bottle],undefined)
  }
})

const pumps=rows.filter(([,,p])=>p.family==='fuel')
test('Кассы АЗС. В каждую операторскую можно зайти, пройти к прессу и заказать еду отдельно от топлива',t=>{
  let max=0,seats=0
  const g=make(true),codes=new Set(),zones=new Set()
  assert.ok(pumps.length>=38)
  for(const [d,tenant,p] of pumps){
    assert.ok(['chain','analogue','part'].includes(p.evidence))
    if(d.id===1897){assert.equal(p.code,'medgas');assert.equal(p.evidence,'part')}
    const r=inside(g,d,tenant)
    assert.equal(r.shop.category,'fuel')
    codes.add(p.code)
    seats+=r.waiting.length
    max=Math.max(max,clear(r))
    const bar=target(r,'screen')
    const stamp=target(r,'postmark')
    zones.add(stamp.name)
    assert.ok(localMenu(g).length>=20)
    assert.ok(localMenu(g).some(o=>o.section==='Снеки'))
    assert.ok(localMenu(g).every(c=>c.title&&c.price>0&&c.heal>0))
    assert.ok(stationMenu(g,bar).some(c=>c.id==='pumpkin'))
    for(const o of [bar,stamp]){
      set(g.player,o)
      assert.equal(g.interaction?.[2],o,'d'+d.id+' '+o.station)
    }
    const before=g.money
    assert.equal(order(g,r,'coffee',true,bar),undefined)
    assert.equal(order(g,r,'coffee',true,{...bar}),undefined)
    assert.equal(g.money,before)
    g.leave()
    assert.equal(r.scene.children.length,0)
  }
  assert.equal(zones.size,4)
  assert.ok(codes.size>=10)
  t.diagnostic(pumps.length+' АЗС, '+codes.size+' отделок, '+seats+' клиентов за столиками, до '+max+' треугольников')
})

test('Конверты на АЗС. Печать, подсказки для поездки, сохранение, четыре стороны света, общий брелок',()=>{
  let g=make(false)
  const camera=new PerspectiveCamera(65,1.9,.05,1100)
  const cash=g.money
  const campaign=g.campaign.snapshot()
  let prev
  for(const [id,name,next] of [[1656,'Север','Кирова'],[1226,'Север','Кирова'],[652,'Восток','Маркса'],
    [2381,'Юг','Суворова'],[1184,'Запад','брелок'],[2495,'Запад','собран']]){
    const [d,t]=pumps.find(([d])=>d.id===id)
    const r=inside(g,d,t)
    const o=target(r,'postmark')
    const n=r.scene.getObjectByName('Штамп · '+name)
    const y=n.position.y
    assert.equal(o.name,name)
    assert.equal(r.drill(camera),false)
    set(g.player,o)
    if(prev)assert.equal(prev.read(g),'')
    r.alarm=true
    assert.equal(o.read(g),'')
    r.alarm=false
    const receipt=o.read(g)
    assert.ok(receipt.includes(next),receipt)
    if(id===1226)assert.match(receipt,/уже есть/)
    assert.ok(r.drill(camera))
    assert.equal(o.read(g),'')
    for(let i=0;i<16;i++)r.update(1/30,g.player)
    assert.ok(n.position.y<y-.2)
    assert.equal(o.prompt,'Убрать конверт')
    for(let i=0;i<47;i++)r.update(1/30,g.player)
    assert.equal(n.position.y,y)
    assert.ok(camera.rotation.toArray().slice(0,3).every(Number.isFinite))
    if(id===1226)r.alarm=true
    else set(g.player,r.exit)
    r.update(1/30,g.player)
    assert.equal(r.drill(camera),false)
    assert.equal(g.money,cash)
    assert.deepEqual(g.campaign.snapshot(),campaign)
    assert.equal(pocket(g).length,0)
    if(id===1656||id===1184){
      const bag=g.inventory
      const copy=JSON.parse(JSON.stringify(g.runs))
      g.leave()
      g=make(false,copy)
      assert.deepEqual(g.inventory,bag)
    }
    prev=o
  }
  assert.equal(g.inventory[routeKey],1)
  assert.ok(!Object.keys(g.inventory).some(k=>k.startsWith('Конверт')))
})

test('Еда на АЗС. Экран кофе и касса дают свои продукты с разными ценами и общим лимитом',()=>{
  const g=make(true)
  const [d,t]=pumps.find(([d])=>d.id===652)
  const r=inside(g,d,t),bar=target(r,'screen')
  const cash=g.money
  set(g.player,bar)
  assert.equal(order(g,r,'dog',true,bar),undefined)
  assert.equal(order(g,r,'coffee',true,bar).item.title,'Капучино')
  assert.equal(order(g,r,'pumpkin',true,bar).item.title,'Тыквенный латте')
  set(g.player,r.counter)
  assert.equal(order(g,r,'pumpkin',true),undefined)
  assert.equal(order(g,r,'dog',true).item.title,'Хот-дог с горчицей')
  assert.equal(order(g,r,'dog',true).item.title,'Хот-дог с горчицей')
  assert.equal(order(g,r,'dog',true),undefined)
  assert.equal(g.money,cash-115-165-185*2)
  assert.equal(pocket(g).length,3)
  g.leave()
  assert.equal(order(g,r,'coffee',false,bar),undefined)
})

test('У каждого сервиса есть отчёт настоящей машины, у больших мастерских вращается учебное колесо',async t=>{
  const {serviceProfile}=await import('../src/indoors/service-profile.js')
  const rows=world.doors.flatMap(d=>d.tenants.map(t=>[d,t,serviceProfile(d,t)])).filter(([,,p])=>p?.kind==='workshop')
  let rotors=0
  const camera=new PerspectiveCamera(65,1.9,.05,1100)
  const g=make(true)
  Object.assign(g.car,{hp:74.8,tyres:'trail',punctures:9,lightsOut:13,glassOut:50,litres:8.67,
    dents:[{x:0,z:0,y:.8,amount:.5}],mud:.41,metres:46291})
  const cash=g.money,stored=JSON.stringify(g.car)
  for(const [d,tenant,p] of rows){
    const r=inside(g,d,tenant)
    const o=target(r,'inspection')
    assert.ok(o)
    clear(r)
    if(d.id===1481||d.id===1097){
      assert.equal(p.evidence,'chain')
      assert.ok(r.visitors.find(n=>n.job==='mechanic'))
      assert.ok(r.waiting.length>=1)
    }
    const step=n=>{for(let i=0;i<n;i++)r.update(1/30,g.player)}
    set(g.player,o)
    g.action()
    step(3)
    assert.equal(r.drill(camera,g.player),true)
    assert.equal(o.report.hp,75)
    assert.equal(o.report.flat,2)
    assert.equal(o.report.punctures,9)
    assert.equal(o.report.lights,3)
    assert.equal(o.report.glass,3)
    assert.equal(o.report.dents,1)
    assert.equal(o.report.tread,'Внедорожные')
    assert.equal(o.report.litres,8.67)
    assert.equal(o.report.mud,41)
    assert.equal(o.report.metres,46291)
    g.action()
    if(o.wheel){
      rotors++
      const wheel=r.scene.getObjectByName('Стенд · обод')
      const a=wheel.rotation.x
      step(14)
      assert.notEqual(wheel.rotation.x,a)
      assert.match(o.read(g),/Мимо/)
      for(let j=1;j<=3;j++){
        for(let i=0;!o.prompt.startsWith('Совместить')&&i<245;i++)step(1)
        assert.equal(o.prompt,'Совместить · '+j+'/3')
        g.action()
        if(j<3)g.action()
        step(3)
      }
      assert.equal(o.prompt,'Результат · Закрыть')
      step(123)
      assert.equal(r.drill(camera,g.player),false)
      g.action()
      step(3)
      assert.equal(r.drill(camera,g.player),true)
      r.alarm=true
      step(1)
    }
    assert.equal(o.prompt,'Диагностика машины')
    assert.equal(r.drill(camera,g.player),false)
    r.alarm=false
    g.leave()
    assert.equal(r.scene.children.length,0)
    assert.equal(g.money,cash)
    assert.equal(JSON.stringify(g.car),stored)
  }
  assert.ok(rotors>=48&&rows.length>=50)
  t.diagnostic(rows.length+' диагностических экранов, '+rotors+' учебных колёс')
})
