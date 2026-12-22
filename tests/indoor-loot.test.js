import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {bearing} from '../src/render/mesh.js'
import {raidTask} from '../src/raid.js'
import {readyAim,sightPerson} from '../src/hold-up.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
function play(saved){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  return g
}
function scene(type,gun=8){
  const g=play(),p=g.player
  g.life.reset()
  const door=world.doors.find(d=>d.id%3===1&&d.tenants.some(t=>t.type===type))
  Object.assign(p,{x:door.x+door.nx*1.74,z:door.z+door.nz*1.74,speed:0,car:null,ground:0})
  g.fixtures.refresh(p)
  g.enter(door,door.tenants.find(t=>t.type===type))
  const r=g.room
  Object.assign(p,r.counter)
  if(gun)g.equip(gun)
  const frame=(keys={})=>g.step(1/30,keys)
  const step=seconds=>{for(let i=0;i<Math.round(seconds*30)&&g.room;i++)frame()}
  const aim=n=>{
    g.lockAim=g.aiming=true
    g.cameraYaw=bearing(p,n)
    g.pitch=.078
    if(n===r.clerk||r.guards.includes(n))assert.equal(sightPerson(g)?.n===n,true)
  }
  const fire=n=>{aim(n);frame({fire:true});g.aiming=g.lockAim=false}
  return {g,r,p,step,frame,aim,fire}
}
test('Пистолет на прицеле у кассира — требование без выстрела, покупка не запускается',()=>{
  const {g,r,step}=scene('bakery',1),money=g.money,ammo=g.clip[1]
  assert.equal(g.interaction[1],'counter')
  step(.42)
  assert.ok(g.subtitle&&r.clerk.speaking)
  g.aiming=g.lockAim=true;g.cameraYaw=-.16
  readyAim(g)
  assert.equal(g.interaction?.[1],'demand')
  assert.equal(g.interaction[2],r.clerk)
  step(.5)
  assert.ok(r.clerk.handsUp>.8&&!r.alarm&&!g.raid&&!g.life.wanted)
  assert.ok(!g.subtitle&&!r.clerk.speaking)
  g.lockAim=g.aiming=false
  step(.8)
  assert.equal(r.clerk.handsUp,0)
  g.lockAim=g.aiming=true;readyAim(g)
  g.action()
  assert.ok(g.raid&&!g.raid.manual)
  assert.equal(g.raid.amount,0)
  step(1)
  assert.ok(r.clerk.handsUp>.8)
  step(5)
  assert.equal(g.money,money+r.shop.loot)
  assert.equal(g.clip[1],ammo)
})
test('После выстрела в кассира магазин можно обчистить один раз. Вскрытие прерывается отходом',()=>{
  const {g,r,p,step,fire,frame}=scene('bakery'),cash=g.money,id=g.till
  fire(r.clerk)
  assert.equal(r.clerk.hp,0)
  const n=r.clerk,yaw=n.yaw+n.fallTurn
  assert.ok(Math.abs(Math.cos(yaw))<.1,'Падение за стойкой, вдоль прохода · '+n.fallTurn)
  assert.ok(r.brawl&&r.alarm&&!g.raid&&g.life.wanted>=2)
  assert.equal(g.interaction?.[1],'force')
  g.action();g.action()
  assert.ok(g.raid.manual)
  step(.7)
  assert.match(raidTask(g),/%/)
  assert.ok(p.tillReach)
  assert.equal(g.raid.amount,0)
  Object.assign(p,r.exit)
  frame()
  assert.ok(!g.raid.forceUntil&&!p.tillReach)
  step(1.7)
  assert.equal(g.raid.amount,0)
  Object.assign(p,r.counter)
  g.action();step(3.2)
  assert.ok(!g.room&&!g.raid)
  assert.equal(g.money,cash+r.shop.loot)
  assert.equal(g.robbed[id],true)
  g.finishRaid()
  const restored=play(JSON.parse(JSON.stringify(g.runs)))
  assert.equal(restored.money,g.money)
  assert.equal(restored.robbed[id],true)
})
test('Кассир банка не оживает. Живая охрана мешает вскрытию, после боя касса доступна даже при розыске',()=>{
  const {g,r,step,fire}=scene('bank'),cash=g.money
  fire(r.clerk)
  g.action()
  assert.ok(!g.raid)
  for(const n of r.guards){step(1.16);fire(n);assert.equal(n.hp,0)}
  assert.equal(g.interaction[1],'force')
  g.action()
  assert.ok(g.raid.manual&&!g.raid.target&&g.raid.secured)
  assert.ok(g.life.wanted>=3)
  step(3)
  assert.equal(g.raid.amount,0)
  step(2.6)
  assert.ok(!g.room&&!g.raid)
  assert.equal(g.money,cash+r.shop.loot)
})
test('До требования денег можно самостоятельно разбить витрину, перейти ко второй и вскрыть кассу',()=>{
  const {g,r,p,step}=scene('jewelry',0),cash=g.money
  for(const c of r.cases){
    Object.assign(p,{x:c.x-c.side*1.05,z:c.z})
    g.cameraYaw=bearing(p,c)
    assert.equal(g.interaction[0],'Разбить витрину')
    g.action();g.action();step(.8)
    assert.ok(c.taken)
  }
  assert.equal(g.raid.taken,2)
  assert.equal(g.raid.progress,0)
  assert.ok(g.raid.amount>0&&g.raid.amount<r.shop.loot)
  Object.assign(p,r.counter)
  g.action();step(3.1)
  assert.equal(g.money,cash+r.shop.loot)
})
test('Стрельба по витрине до ограбления не даёт денег издалека',()=>{
  const {g,r,p,step,fire}=scene('pawnbroker',1),cash=g.money
  const c=r.cases[0],ammo=g.clip[1]
  fire(c)
  assert.ok(g.raid?.manual&&c.broken&&!c.taken)
  assert.equal(g.clip[1],ammo-1)
  step(3.3)
  assert.equal(g.raid.amount,0)
  Object.assign(p,{x:c.x-c.side*1.05,z:c.z})
  assert.equal(g.interaction?.[0],'Забрать с витрины')
  g.action();step(.7)
  const partial=g.raid.amount
  assert.ok(partial>0&&partial<r.shop.loot)
  g.finishRaid()
  assert.equal(g.money,cash+partial)
})
test('У кассы после тревоги нельзя дублировать деньги и взаимодействовать с другого этажа',()=>{
  const {g,r,p,step,frame}=scene('bakery')
  g.cameraYaw=Math.PI;frame({fire:true})
  assert.ok(r.brawl&&g.life.wanted)
  p.ground=3
  assert.ok(!g.interaction)
  p.ground=0
  g.robbed[g.door.id]=true
  assert.ok(!g.interaction)
  step(.2)
  assert.ok(!g.raid)
})
