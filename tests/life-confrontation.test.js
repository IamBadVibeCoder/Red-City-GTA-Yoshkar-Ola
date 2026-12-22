import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson} from '../src/life/people.js'
import {gap} from '../src/life/math.js'
import {doorPoint} from '../src/life/door-room.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {ridingZone} from '../src/life/scooter-map.js'
import {confrontDriver,reactTo} from '../src/life/confrontation.js'
import {attack,tickFight} from '../src/combat.js'

function town(temper=.96){
  const world=new World({bounds:[-240,-240,240,-240,240,240,-240,240],buildings:[],areas:[],
    roads:[{type:'secondary',width:10,p:[0,80,0,-80]}]})
  const p={x:0,z:0,yaw:0,speed:0,hp:100,ground:0}
  const marks=[]
  const l=new Life(world,{quality:0,damage:n=>{p.hp-=n},streetStrike:(n,fx)=>marks.push(fx)})
  l.refreshAt=l.nextFoot=l.lotNext=Infinity
  l.player=p
  function person(x,z,v=2){
    const actor=makePerson(l,world.segments[0],80,1,v)
    Object.assign(actor,{x,z,yaw:Math.PI,rest:16,temper})
    l.people.push(actor)
    return actor
  }
  const n=person(0,-.96)
  const g={life:l,world,fixtures:{},enemies:[],t:1,cameraYaw:0,player:p,weapon:0,settings:{aim:true},
    sound:{fx(){}},nextShot:0,reloadUntil:0}
  const step=(seconds,hz=30)=>{
    for(let i=0;i<Math.round(seconds*hz);i++)l.update(1/hz,p)
  }
  const punch=()=>{
    attack(g)
    g.t+=.23
    tickFight(g,.02)
    assert.equal(n.hp,78)
  }
  return {l,p,n,g,world,marks,step,punch,person}
}

test('В ответ на удар прохожий успевает замахнуться, подраться и отступить. Защита и уклонение работают',()=>{
  for(const hz of [24,30,60])for(const action of ['hit','block','dodge']){
    const {l,n,p,marks,punch,step}=town()
    punch()
    assert.ok(n.confront.fight&&!l.wanted&&!l.pending)
    step(.25,hz)
    assert.equal(p.hp,100)
    assert.deepEqual(marks,[])
    if(action==='block')p.blocking=true
    if(action==='dodge')p.dodge=.4
    step(.75,hz)
    assert.equal(marks[0],'swing')
    assert.equal(p.hp,action==='hit'?95:100)
    assert.equal(marks[1],action==='hit'?'punch':action==='block'?'block':undefined)
    step(6,hz)
    assert.ok(!n.confront&&!n.punch&&!n.blocking)
    assert.ok(!l.wanted&&!l.pending)
    assert.ok(p.hp>=81)
  }
})

test('Есть свидетель — один отложенный звонок. Только пострадавший ведёт драку',()=>{
  const {l,p,n,punch,person,step}=town()
  const witness=person(3,-2)
  punch()
  assert.equal(l.wanted,0)
  assert.ok(l.pending?.stars===1&&witness.call>l.time&&!n.call)
  assert.equal(reactTo(l,witness,p,'punch'),false)
  assert.ok(!witness.confront?.fight&&n.confront.fight)
  step(.32)
  assert.equal(witness.gesture,'call')
  step(1.7)
  assert.equal(l.wanted,1)
})

test('После одного замаха человек отступает при виде оружия, смене уровня или укрытии',()=>{
  for(const reason of ['gun','hidden','urgent','car','height','fence','wall','ragdoll','dead','retreat']){
    const {p,l,n,marks,punch,step,world}=town()
    punch()
    step(.54)
    assert.deepEqual(marks,['swing'])
    if(reason==='gun')p.armed=true
    if(reason==='hidden')p.hidden=true
    if(reason==='urgent')l.hooks.urgent=()=>true
    if(reason==='car')p.car={x:0,z:3,yaw:0,speed:0,variant:0,hp:100}
    if(reason==='height')p.ground=2
    if(reason==='fence')l.hooks.fixture=()=>({kind:'picket'})
    if(reason==='wall')world.blocked=(x,z)=>z<-.19&&z>-.75
    if(reason==='ragdoll')p.ragdoll={}
    if(reason==='dead')n.hp=0
    if(reason==='retreat')p.z=22
    step(.35)
    assert.equal(p.hp,100,reason)
    assert.ok(!n.punch,reason)
    if(reason==='gun'||reason==='urgent')assert.equal(n.gesture,'flee')
  }
})

test('Разный характер, испуг и бегство. Сильные травмы и стрельба исключают ответный удар',()=>{
  for(const [temper,hp,reason,pose] of [[.08,100,'punch','flee'],[.36,88,'punch','idle'],
      [.84,40,'punch','idle'],[.91,12,'impact','flee'],[.95,69,'shot','idle'],[.48,92,'theft','wave']]){
    const {p,n,l,step,marks}=town(temper)
    n.hp=hp
    reactTo(l,n,p,reason)
    step(.35)
    assert.equal(n.gesture,pose)
    assert.equal(n.handsUp>0,pose==='idle')
    step(2)
    if(pose==='idle')assert.equal(n.gesture,'flee')
    assert.equal(marks.length,0)
  }
})

test('После наезда пострадавший сначала встаёт и только потом реагирует на водителя',()=>{
  for(const hp of [100,42]){
    const {l,n,p,step,marks}=town()
    n.hp=hp
    const c=p.car={x:0,z:1.26,yaw:0,speed:3.47,variant:0,hp:100,driven:true}
    l.cars.push(c)
    step(.033)
    assert.ok(n.ragdoll&&n.hp<hp&&n.hp>0)
    assert.equal(!!n.confront?.fight,hp===100)
    c.speed=0
    c.z=p.z=5
    step(1.49)
    assert.equal(n.gesture,'down')
    assert.deepEqual(marks,[])
    step(2.2)
    assert.equal(marks.length,0)
    if(hp===100){
      assert.ok(!n.ragdoll)
      p.car=null
      Object.assign(p,{x:n.x,z:n.z+.93})
      step(1.1)
      assert.ok(marks.includes('punch'))
    }else{
      // The ambulance keeps a seriously injured casualty on the ground.
      assert.equal(l.emergency?.person,n)
      assert.ok(n.ragdoll&&n.down>l.time&&!n.confront?.fight)
      step(26)
      assert.ok(!n.ragdoll&&!n.punch&&n.hp>0)
      assert.equal(p.hp,100)
    }
  }
})

test('Пешеход требует остановиться у водительской двери, не бьёт кузов и не гонится за машиной',()=>{
  const {l,n,p,marks,step}=town()
  const c=p.car={x:0,z:0,yaw:0,speed:0,variant:0,hp:100,driven:true}
  l.cars.push(c)
  Object.assign(n,{x:-5,z:.32,driverTemper:.66})
  assert.equal(confrontDriver(l,n,p),true)
  step(1.95)
  assert.ok(gap(n,doorPoint(c,0,.83))<.55)
  assert.equal(n.gesture,'wave')
  c.speed=6
  step(.14)
  assert.ok(!n.confront&&!n.blocking)
  assert.equal(marks.length,0)
  assert.equal(p.hp,100)
  assert.ok(!l.pending&&!l.wanted)
})

test('Потерявший велосипед, мотоцикл или самокат недоволен после высадки, но не атакует едущего',()=>{
  for(const model of ['city','road','go']){
    const {l,p,n,step,marks,world}=town()
    p.x=1.55
    const s=blankScooter({x:0,z:0,yaw:0},550,model)
    link(s,n,ridingZone(world,s))
    s.ai={cruise:4.7}
    s.speed=1
    l.scooters.push(s)
    assert.ok(l.takeScooter(p,s))
    step(1.21)
    assert.ok(n.confront?.fight&&!n.unseated)
    assert.equal(n.gesture,'call')
    step(1.25)
    assert.equal(n.gesture,'wave')
    s.speed=7
    step(.2)
    assert.ok(!n.confront)
    assert.equal(marks.length,0)
  }
})

test('Одиночный удар без падения. Звонок даёт одну звезду, повторное нападение серьёзнее',()=>{
  const {l,n,punch,step}=town(.08)
  punch()
  assert.equal(l.wanted,0)
  assert.equal(l.pending?.stars,1)
  assert.ok(n.call>l.time)
  step(1.91)
  assert.equal(l.wanted,1)
  const repeat=town(.08)
  repeat.punch()
  repeat.g.t+=.39
  attack(repeat.g)
  repeat.g.t+=.3
  tickFight(repeat.g,.02)
  assert.equal(repeat.n.hp,49)
  assert.equal(repeat.l.pending?.stars,2)
})
