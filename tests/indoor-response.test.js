import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {hurt,alarmShot} from '../src/indoor-fight.js'
import {guardFire} from '../src/indoor-response.js'
import {cameraCrowd} from '../src/indoors/occlusion.js'
import {besideRoad} from '../src/life/people.js'
import {personInSight} from '../src/indoor-sight.js'
import {bearing} from '../src/render/mesh.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
function scene(type='bank',variant=1,address=null){
  const hints=[],sounds=[]
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint:m=>hints.push(m),
    sound:{fx:s=>sounds.push(s),speak(){},stopVoice(){}}})
  g.load(true)
  const {life,player:p}=g
  life.reset()
  const door=world.doors[address]||world.doors.find(d=>d.id%3===variant&&d.tenants.some(t=>t.type===type))
  Object.assign(p,{x:door.x+door.nx*1.74,z:door.z+door.nz*1.74,speed:0,car:null,ground:0})
  g.fixtures.refresh(p)
  g.enter(door,door.tenants.find(t=>t.type===type))
  const r=g.room
  Object.assign(p,r.counter)
  const step=(seconds,stop=()=>false)=>{
    for(let i=0;i<Math.round(seconds*30)&&g.room&&!stop();i++)g.step(1/30,{})
  }
  return {g,r,p,life,hints,sounds,step}
}

function aimAt(g,n){
  g.aiming=g.lockAim=true
  g.cameraYaw=bearing(g.player,n)
  g.pitch=Math.atan2(.176,dist(g.player,n))
  assert.equal(personInSight(g)?.n===n,true)
}

test('Охрана предупреждает и даёт опустить пистолет без выстрела и розыска',()=>{
  const {g,r,p,life,step}=scene()
  g.equip(1)
  step(.5)
  assert.ok(r.guards.every(n=>!n.focus&&!n.hostile))
  const [a,b]=r.guards
  aimAt(g,b)
  step(.4)
  assert.ok(a.focus&&b.focus&&!r.clerk.speaking)
  assert.equal(g.subtitle?.event,'halt')
  assert.ok(b.speaking&&!a.speaking)
  const warning=g.subtitle
  aimAt(g,r.clerk)
  step(.7)
  assert.ok(r.clerk.handsUp>.8&&g.subtitle===warning)
  g.aiming=g.lockAim=false
  step(4)
  assert.ok(!life.wanted&&!life.alarm&&!r.alarm&&!g.raid)
  assert.equal(p.hp,100)
  assert.equal(r.clerk.handsUp,0)
  assert.ok(r.guards.every(n=>!n.focus&&!n.speaking&&!n.hostile&&n.rounds===7))
  r.dispose()
})

test('Угроза кассиру и обоим охранникам вызывает ответ до первого выстрела игрока, без автоматического ограбления',()=>{
  for(const index of [-1,0,1]){
    const {g,r,p,life,step}=scene()
    g.equip(1)
    const money=g.money,ammo=g.clip[1]
    aimAt(g,index<0?r.clerk:r.guards[index])
    step(.5)
    assert.ok(r.guards.every(n=>n.focus&&!n.hostile))
    assert.equal(g.interaction[1],'demand')
    step(1.3)
    assert.ok(r.brawl&&r.guards.every(n=>n.hostile))
    assert.equal(life.wanted,2)
    assert.ok(life.alarm&&life.firedAt==null&&!life.shots)
    assert.equal(p.hp,100)
    step(1)
    assert.ok(p.hp<100&&r.guards.some(n=>n.rounds<7))
    assert.ok(!g.raid&&!g.emptyTill)
    assert.equal(g.money,money)
    assert.equal(g.clip[1],ammo)
    r.dispose()
  }
})

test('Смена цели не обнуляет предупреждение. Приказ адресован второму охраннику, без новой тревоги и отсрочки',()=>{
  const {g,r,life,step}=scene()
  const [a,b]=r.guards
  g.equip(1)
  aimAt(g,r.clerk)
  step(.92)
  aimAt(g,b)
  step(.88)
  assert.ok(life.alarm&&!g.raid)
  const {alarm}=life,fireAt=a.fireAt
  g.action()
  assert.equal(g.raid?.target,b)
  assert.equal(a.fireAt,fireAt)
  assert.equal(life.alarm,alarm)
  assert.equal(life.wanted,3)
  step(.7)
  assert.ok(a.rounds<7)
  r.dispose()
})

test('Цель за стеной и пустой участок зала не провоцируют охрану. За спиной посетителя предупреждение слышно',()=>{
  const {g,r,p,life,step}=scene()
  g.equip(1)
  g.aiming=true
  g.pitch=-1
  step(2)
  assert.ok(!life.alarm&&r.guards.every(n=>!n.focus))
  aimAt(g,r.clerk)
  const x=p.x,z=p.z
  r.screens=[{x,z:(z+r.clerk.z)/2,w:3,d:.05,c:1,s:0,bottom:0,top:2.1}]
  assert.ok(!personInSight(g))
  step(2)
  assert.ok(!life.alarm&&r.guards.every(n=>!n.focus))
  r.screens=[]
  const a=r.guards[0]
  r.visitors=[{x:(a.x+x)/2,z:(a.z+z)/2,hp:100,job:'customer',yaw:0,phase:0}]
  step(.4)
  assert.ok(a.focus&&g.subtitle?.event==='halt')
  r.dispose()
})

test('В банке пистолет виден до тревоги. При нападении без требования денег охрана поднимает оружие и отвечает',()=>{
  const {g,r,life,p,step}=scene()
  const [a,b]=r.guards
  assert.ok(a.weapon===1&&b.weapon===1&&!a.focus&&!b.focus)
  step(.5)
  assert.equal(p.hp,100)
  assert.equal(life.wanted,0)
  alarmShot(g)
  step(.68)
  assert.equal(p.hp,100)
  assert.equal(life.wanted,2)
  assert.ok(life.alarm&&r.brawl&&!g.raid)
  step(2)
  assert.ok(p.hp<100&&[a,b].some(n=>n.rounds<7))
  const before=g.drops.length
  hurt(g,a,95,1)
  assert.equal(a.hp,0)
  assert.equal(a.weapon,0)
  assert.equal(g.drops.length,before+1)
  assert.equal(g.drops.at(-1).room,r)
  assert.equal(g.drops.at(-1).id,1)
  r.dispose()
})

test('Охранник не стреляет через мебель и посетителей, перезаряжает пистолет',()=>{
  const {g,r,p}=scene()
  const n=r.guards[0]
  alarmShot(g)
  Object.assign(p,{x:0,z:-1})
  Object.assign(n,{x:0,z:2,yaw:0,flank:1,fireAt:0})
  r.screens=[{x:0,z:0,w:1,d:.1,c:1,s:0,bottom:0,top:2}]
  const fire=others=>guardFire(g,n,1/30,[n,...others])
  fire([])
  r.screens=[]
  fire([{x:0,z:0,hp:100}])
  assert.equal(p.hp,100)
  assert.equal(n.rounds,7)
  g.t+=.55
  n.rounds=1
  fire([])
  assert.equal(p.hp,87)
  assert.ok(n.reloading)
  g.t+=1.2
  fire([])
  assert.equal(p.hp,87)
  g.t+=.9
  fire([])
  assert.equal(p.hp,74)
  assert.ok(!n.reloading&&n.rounds===6)
  r.dispose()
})

test('Драка в магазине приводит патруль ко входу. Без стрельбы задержание возможно только вблизи',()=>{
  const {g,r,p,life,step,hints,sounds}=scene('supermarket')
  hurt(g,r.clerk,20,0)
  assert.equal(life.wanted,1)
  assert.ok(dist(life.alarm.site,g.outside)<3)
  step(5)
  assert.ok(!r.responders?.length)
  assert.equal(life.arrest,0)
  step(13,()=>r.responders.length>0)
  const n=r.responders[0]
  assert.ok(n.police&&n.hostile&&n.weapon===0)
  assert.ok(dist(n,r.exit)<1.9)
  assert.ok(!r.blocked(n.x,n.z,.27))
  assert.ok(cameraCrowd(r,n.x,n.z,1.3))
  assert.equal(life.arrest,0)
  step(16,()=>life.arrest>.37)
  assert.ok(life.arrest>.37)
  assert.ok(dist(n,p)<1.54)
  assert.equal(p.hp,100)
  assert.ok(!sounds.includes('shot1'))
  step(4)
  assert.ok(!g.room&&!life.alarm&&!life.wanted)
  assert.ok(hints.some(h=>h.includes('Задержание')))
})

test('Во время ограбления банка внутрь бежит реальный сотрудник с улицы. Живой возвращается в погоню с остатком боезапаса',()=>{
  const {g,r,p,life,step}=scene()
  g.equip(1)
  g.transaction(true)
  const {alarm}=life
  const n=besideRoad(life,alarm.site,2,true)
  Object.assign(n,alarm.site,{unit:'dps',rank:0})
  life.people.push(n)
  life.dispatchAt=Infinity
  life.refreshAt=Infinity
  // Isolate police behaviour from security shooting and scripted completion.
  for(const guard of g.raid.guards)guard.fireAt=Infinity
  step(4)
  assert.equal(r.responders.length,0)
  step(6,()=>r.responders?.length)
  assert.equal(r.responders[0],n)
  assert.ok(n.weapon===1&&!life.people.includes(n))
  assert.ok(dist(n,r.exit)<1.9)
  g.cameraYaw=bearing(p,n)
  assert.equal(personInSight(g)?.n,n)
  step(4,()=>n.rounds<7)
  assert.ok(n.rounds<7)
  n.armor=45
  hurt(g,n,33,1)
  assert.equal(n.armor,21)
  assert.equal(n.hp,91)
  const rounds=n.rounds,hp=n.hp
  g.finishRaid()
  g.step(1/30,{})
  assert.ok(!g.room&&!life.alarm)
  assert.equal(life.people.filter(o=>o===n).length,1)
  assert.equal(n.hp,hp)
  assert.equal(n.armor,21)
  assert.equal(n.rounds,rounds)
  assert.ok(dist(n,p)>1&&dist(n,p)<7)
})

test('Выстрел в полицейского при ограблении не дублирует тревогу. Подкрепление и выход погибшего не воскрешают',()=>{
  const {g,r,p,life,step}=scene('jewelry')
  g.equip(8)
  g.transaction(true)
  const {alarm}=life
  life.dispatchAt=Infinity
  life.refreshAt=Infinity
  const send=()=>{
    const n=besideRoad(life,alarm.site,2,true)
    Object.assign(n,alarm.site,{unit:'dps',rank:0})
    life.people.push(n)
    return n
  }
  const first=send()
  step(11,()=>r.responders?.length)
  assert.equal(first,r.responders[0])
  assert.equal(life.wanted,2)
  assert.ok(!r.brawl&&g.raid)
  g.cameraYaw=bearing(p,first)
  g.pitch=.034
  assert.equal(personInSight(g).n,first)
  g.step(1/30,{fire:true})
  assert.equal(first.hp,0)
  assert.equal(life.wanted,3)
  assert.equal(life.alarm,alarm)
  assert.ok(!r.brawl&&g.raid)
  const second=send()
  life.dispatchAt=Infinity
  step(8,()=>r.responders.length===2)
  assert.equal(r.responders[1],second)
  assert.equal(life.alarm,alarm)
  assert.equal(life.wanted,3)
  g.finishRaid()
  g.step(1/30,{})
  assert.ok(!life.people.includes(first)&&life.people.includes(second))
  assert.equal(life.wanted,3)
  assert.equal(g.drops.length,0)
})

test('Посещение второго этажа ReLab не блокирует задержание. Сотрудник идёт по лестнице без ударов через перекрытие',()=>{
  const {g,r,p,life,step}=scene('bar',1,1723)
  const b=r.balcony
  hurt(g,r.clerk,20,0)
  Object.assign(p,{x:b.x,z:b.end-1,ground:b.rise})
  step(15,()=>r.responders?.length)
  const n=r.responders[0]
  assert.equal(n.ground,0)
  let slope=false
  for(let i=0;i<30*18&&life.arrest<.15;i++){
    const prev=n.ground
    step(1/30)
    assert.ok(Math.abs(n.ground-prev)<.16)
    if(n.ground>.48&&n.ground<b.rise-.48){
      assert.ok(Math.abs(n.x-b.x)<.8&&n.z<=b.start&&n.z>=b.end)
      slope=true
    }
    if(n.ground<b.rise-.42)assert.equal(life.arrest,0)
  }
  assert.ok(slope&&life.arrest>0,JSON.stringify([n.x,n.z,n.ground,b.x,b.start,b.end]))
  r.dispose()
})

test('Выход из магазина торгового центра после драки выводит на улицу и продолжает погоню',()=>{
  const {g,p,life,r}=scene('mall',1,1451)
  const up=r.portals.find(q=>q.ground&&q.tenant?.level===3)
  Object.assign(p,{x:up.x,z:up.z,ground:up.ground})
  g.enterUnit(up)
  assert.ok(g.lobby&&g.room!==r)
  hurt(g,g.room.clerk,20,0)
  Object.assign(p,g.room.exit)
  assert.equal(g.interaction[0],'На улицу')
  g.action()
  g.step(1/30,{})
  assert.ok(!g.room&&!g.lobby&&!life.alarm&&life.wanted===1)
  assert.ok(dist(p,world.doors[1451])<7)
})
