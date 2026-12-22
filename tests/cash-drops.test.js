import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {person} from '../src/life/people.js'
import {dropWeapon,restoreDrops,saveCash,updateDrops} from '../src/weapon-drops.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
const copy=value=>JSON.parse(JSON.stringify(value))
function make(runs){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,runs)
  return g
}
function flat(cash){
  const g={t:4,money:1300,player:{hp:100,x:0,z:0,ground:0},owned:[true,true],
    world:{floor(){return 0},blocked(){return false}},life:{people:[],cars:[]},
    enemies:[],rounds:[0,0],sounds:[],saves:0,room:null,
    sound:{fx(id){g.sounds.push(id)}},hint(text){g.message=text},save(){g.saves++}}
  restoreDrops(g,[],cash)
  return g
}
const actor=(x,props)=>({x,z:0,hp:0,ground:0,yaw:0,...props})
function street(g,distance){
  const at={x:-418.33,z:235.60,yaw:0,ground:0}
  const n=Object.assign(person(g.life,3,false),at,{z:at.z-distance,rest:60,noticeAt:60})
  Object.assign(g.player,at)
  g.life.people=[n]
  g.pitch=g.cameraYaw=0
  g.fixtures.refresh(g.player)
  return n
}

test('Обычный пешеход в игровом цикле оставляет деньги после смертельного выстрела',t=>{
  const g=make()
  const n=street(g,5)
  const camera=new PerspectiveCamera()
  camera.position.set(g.player.x,1.42,g.player.z+2)
  camera.lookAt(n.x,1.3,n.z)
  g.graphics={camera}
  g.equip(8)
  t.mock.method(Math,'random',()=>.69)
  g.step(1/30,{fire:true})
  assert.equal(n.hp,0)
  assert.ok(n.ragdoll)
  assert.deepEqual(g.cashDrops.map(d=>d.amount),[400])
  g.step(1/30,{})
  assert.equal(g.cashDrops.length,1)
  assert.equal(g.runs.explore.cashDrops.items[0].amount,400)
})

test('При наезде в игровом цикле падение и гибель дают разные результаты. Водитель не собирает деньги из машины',t=>{
  t.mock.method(Math,'random',()=>.69)
  for(const speed of [5,22]){
    const g=make(),before=g.money
    const n=street(g,2.4)
    const {x,z,yaw,ground}=g.player
    g.player.car=Object.assign(g.car,{x,z,yaw,ground,speed,driven:true,parked:false})
    g.step(1/30,{})
    assert.ok(n.ragdoll)
    assert.equal(n.hp===0,speed===22)
    assert.equal(g.cashDrops.length,speed===22?1:0)
    for(let i=0;i<10;i++)g.step(1/30,{})
    assert.equal(g.money,before)
    if(n.hp===0)assert.equal(g.cashDrops[0].amount,400)
  }
})

test('Один бросок на погибшего, включая прохожих без оружия. В 40% карманы пусты',t=>{
  const g=flat()
  let rolls=0
  t.mock.method(Math,'random',()=>rolls++/1000)
  const amounts=[]
  for(let i=0;i<1000;i++){
    const n=actor(4)
    dropWeapon(g,n)
    dropWeapon(g,n)
    amounts.push(g.cashDrops.pop()?.amount||0)
  }
  assert.equal(rolls,1000)
  assert.equal(amounts.filter(a=>a===0).length,400)
  assert.equal(amounts.filter(a=>a>=50&&a<=1500).length,570)
  assert.equal(amounts.filter(a=>a>=2000&&a<=5000).length,30)
  assert.equal(amounts.at(-1),5000)
  assert.equal(g.money,1300)
})

test('Оглушённый прохожий и сдавшийся охранник живы. Гибель после наезда и гибель полицейского учитываются один раз',t=>{
  const g=flat()
  t.mock.method(Math,'random',()=>.69)
  const n=actor(3,{hp:10,ragdoll:{},gesture:'down'})
  const guard=actor(4,{hp:50,yielded:true,security:true})
  dropWeapon(g,guard,1,{})
  g.life.people.push(n)
  updateDrops(g)
  assert.equal(g.cashDrops.length,0)
  n.hp=0
  const officer=actor(3,{police:true,weapon:1})
  g.life.people.push(officer)
  dropWeapon(g,officer)
  updateDrops(g);updateDrops(g)
  assert.deepEqual(g.cashDrops.map(d=>d.amount),[400,400])
  assert.equal(flat(copy(saveCash(g))).cashDrops.length,2)
  assert.equal(g.drops.length,1)
  g.player.x=3
  updateDrops(g);updateDrops(g)
  assert.equal(g.cashDrops.length,0)
  assert.equal(g.money,2100)
  assert.ok(g.rounds[1]>0)
  assert.deepEqual(g.sounds,['cash'])
  assert.match(g.message,/800 ₽/)
  assert.equal(g.saves,1)
})

test('При подборе учитываются высота, препятствия, движение и салон транспорта',t=>{
  const g=flat()
  t.mock.method(Math,'random',()=>.69)
  dropWeapon(g,actor(4))
  const d=g.cashDrops[0],p=g.player
  p.z=d.z;p.x=d.x-1.36
  updateDrops(g)
  p.x=d.x-1.33
  for(const key of ['car','scooter','passenger','rail','swimming','ragdoll','climb','support','descent']){
    p[key]={};updateDrops(g);delete p[key]
  }
  p.ground=2;updateDrops(g);p.ground=0
  p.y=.5;updateDrops(g);p.y=0
  g.world.blocked=x=>x>p.x+.38&&x<p.x+.61
  updateDrops(g)
  g.world.blocked=()=>false
  g.life.cars=[{x:d.x,z:d.z,yaw:0,variant:0}]
  updateDrops(g)
  assert.equal(g.money,1300)
  assert.equal(g.cashDrops.length,1)
  g.life.cars[0].ground=5
  updateDrops(g)
  assert.equal(g.money,1700)
  assert.equal(g.cashDrops.length,0)
})

test('Средства охраны остаются в помещении до выхода. Улицу нельзя обыскать из зала',t=>{
  const g=flat()
  t.mock.method(Math,'random',()=>.69)
  dropWeapon(g,actor(0))
  g.room={}
  dropWeapon(g,actor(4,{security:true}),1,g.room)
  assert.equal(saveCash(g).items.length,1)
  updateDrops(g)
  assert.equal(g.money,1300)
  g.player.x=4
  updateDrops(g)
  assert.equal(g.money,1700)
  dropWeapon(g,actor(7,{security:true}),1,g.room)
  g.room=null;updateDrops(g)
  assert.equal(g.cashDrops.length,1)
  assert.equal(g.cashDrops[0].room,null)
  assert.equal(g.money,1700)
})

test('Повтор той же волны из контрольной точки не даёт денег повторно и не меняет пустой результат',t=>{
  const encounter=cash=>Object.assign(flat(cash),{campaign:{slot:{id:'episode_8'}},
    goal:{kind:'fight',x:13,z:19},combat:{index:0}})
  const crew=()=>[0,1].map(serial=>actor(serial*.2,{serial,hostile:true}))
  let roll=.69
  t.mock.method(Math,'random',()=>roll)
  const g=encounter()
  g.enemies=crew()
  dropWeapon(g,g.enemies[0])
  roll=.19
  updateDrops(g)
  assert.equal(g.money,1700)
  const b=encounter(copy(saveCash(g)))
  b.money=g.money
  roll=.69
  b.enemies=crew();updateDrops(b)
  assert.equal(b.money,1700)
  b.combat.index++
  b.enemies=crew();updateDrops(b)
  assert.equal(b.money,2500)
})

test('На реальной карте загрузка сохраняет остаток времени. Подбор сохраняет новый баланс без дубликатов',t=>{
  const g=make({explore:{money:2410},last:'explore'})
  assert.equal(g.cashDrops.length,0)
  t.mock.method(Math,'random',()=>.69)
  dropWeapon(g,actor(g.player.x,{z:g.player.z,ground:g.player.ground}))
  g.t+=38
  g.save()
  const b=make(copy(g.runs))
  assert.equal(b.cashDrops.length,1)
  assert.equal(b.cashDrops[0].end-b.t,82)
  assert.equal(b.money,2410)
  updateDrops(b)
  assert.equal(b.money,2810)
  const c=make(copy(b.runs))
  updateDrops(c)
  assert.equal(c.cashDrops.length,0)
  assert.equal(c.money,2810)
})

test('Пул ограничен, неверные и повторные записи пропускаются, пропавшие предметы не появляются вновь',t=>{
  const g=flat()
  t.mock.method(Math,'random',()=>.69)
  for(let i=0;i<50;i++)g.life.people.push(actor(i+5))
  updateDrops(g)
  assert.equal(g.cashDrops.length,24)
  const d=saveCash(g).items[0]
  const b=flat({items:[null,d,d,{...d,slot:1,amount:-30},{...d,slot:2,x:NaN},{...d,slot:3,left:0},{...d,slot:4,amount:6000}]})
  assert.equal(b.cashDrops.length,1)
  g.t+=121
  updateDrops(g);updateDrops(g)
  assert.equal(g.cashDrops.length,0)
  assert.equal(saveCash(g),undefined)
})
