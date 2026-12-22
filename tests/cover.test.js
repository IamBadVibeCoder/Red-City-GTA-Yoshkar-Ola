import {PerspectiveCamera} from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {position,triggerReady,readyFight,dodge,shielding,clearView} from '../src/fighting.js'
import {consumeRound,lowCover,opponentStep} from '../src/fight-behavior.js'
import {touchesCar} from '../src/vehicles/index.js'
import {aimPreview,attack} from '../src/combat.js'
import {sector} from '../src/arms-picker.js'
import {shotBarrier,inTheWay} from '../src/crossfire.js'
import {Fixtures} from '../src/destruction.js'
import {engage} from '../src/life/response.js'

function fixture(){
  const camera=new PerspectiveCamera()
  camera.position.set(0,1.43,1.73);camera.lookAt(0,1.26,-9)
  const g={t:90,mobile:true,cameraYaw:0,pitch:.009,settings:{aim:true},
    player:{x:0,z:0,yaw:0,hp:100},life:{cars:[],people:[],report(){}},
    fixtures:{trace(){return null}},world:{solid(){return false}},
    sound:{fx(){}},graphics:{camera},enemies:[{x:0,z:-9,hp:200,hostile:true}],
    weapon:1,clip:[0,12,6,24],nextShot:0,reloadUntil:0}
  readyFight(g)
  g.combat={};g.cover=true;g.player.crouch=1
  return g
}
function advance(g,dt,fire){
  g.t+=dt
  position(g,{fire},dt)
  if(triggerReady(g,fire))attack(g)
}
test('Вид из-за плеча показывает, что герой зацепит край стены. Отметка соответствует точке попадания',()=>{
  const g=fixture()
  g.aiming=true;g.player.crouch=0
  assert.equal(aimPreview(g).type,'enemy')
  assert.equal(g.effects.length,0)
  g.world.solid=(x,y,z)=>x>.07&&z<-.1&&z>-1
  const wall=aimPreview(g)
  assert.equal(wall.type,'blocked')
  attack(g)
  assert.deepEqual(g.effects[0].at,wall.at)
  assert.equal(g.enemies[0].hp,200)
  assert.equal(g.clip[1],11)
})
test('Предупреждение о прохожем соответствует первому попаданию, за стеной человека не видно',()=>{
  const g=fixture()
  g.aiming=true;g.player.crouch=0
  const bystander={x:.09,z:-3,hp:100}
  g.life.people.push(bystander)
  const first=aimPreview(g)
  assert.equal(first.type,'bystander')
  assert.equal(bystander.hp,100)
  g.world.solid=(x,y,z)=>x>.07&&z<-.1&&z>-1
  assert.equal(aimPreview(g).type,'blocked')
  g.world.solid=(x,y,z)=>z<-.1&&z>-1
  assert.equal(aimPreview(g),null)
  g.world.solid=()=>false
  attack(g)
  assert.deepEqual(g.effects[0].at,first.at)
  assert.equal(bystander.hp,61)
  assert.equal(g.enemies[0].hp,200)
})
test('Направления смены оружия по касанию и возврат в нейтральное положение',()=>{
  assert.equal(sector(0,-29),0)
  assert.equal(sector(38,-13),1)
  assert.equal(sector(7,42),2)
  assert.equal(sector(-27,-9),3)
  assert.equal(sector(7,9),-1)
})
test('Ограждение останавливает огонь до разрушения. Ближний автомобиль прикрывает само ограждение',()=>{
  const shooter={x:0,z:-8},p={x:0,z:0}
  const events=[]
  const fixtures=new Fixtures({},(...args)=>events.push(args))
  const o={x:0,z:-2,cos:1,sin:0,id:'picket',hp:43,kind:'picket'}
  fixtures.objects.set(o.id,o)
  const shot=cover=>shotBarrier(fixtures,shooter,p,1.42,.84,20,cover)
  assert.equal(shot({x:0,y:1.26,z:-6}),null)
  assert.equal(o.hp,43)
  assert.equal(shot().fixture,o)
  assert.ok(o.hp>0)
  assert.ok(shot()&&shot())
  assert.equal(shot(),null)
  assert.equal(events.length,3)
  assert.ok(events.every(e=>e[2]===null&&e[3]===shooter))
})
test('Патруль попадает в стекло, через разбитое стекло — в цель',()=>{
  const fixtures=new Fixtures({})
  const o={x:0,z:-4,cos:1,sin:0,id:'glass',hp:18,kind:'glass'}
  fixtures.objects.set(o.id,o)
  const n={x:0,z:-8,crouch:0,speed:0,weapon:2,focus:true,readyAt:0,flank:1,rounds:4,burst:0}
  const p={x:0,z:0,speed:0,armed:true,hp:100}
  const life={world:{solid(){return false}},time:10,people:[n],cars:[],wanted:4,random:()=>0,
    hooks:{damage:amount=>p.hp-=amount,shotBarrier:(...args)=>shotBarrier(fixtures,...args)}}
  engage(life,n,p,.033)
  assert.equal(o.hp,0)
  assert.equal(p.hp,100)
  life.time+=3
  engage(life,n,p,.033)
  assert.equal(p.hp,89)
})
test('Союзник или прохожий на линии огня вынуждают подождать',()=>{
  const g=fixture(),n=g.enemies[0],a={x:0,y:1.4,z:-9},dir={x:0,y:0,z:1}
  const bystander={x:0,z:-4,hp:100}
  g.life.people.push(bystander)
  assert.equal(inTheWay(g,n,a,dir,9),bystander)
  bystander.crouch=1
  assert.equal(inTheWay(g,n,a,dir,9),undefined)
  g.enemies.push({...bystander,crouch:0})
  assert.equal(inTheWay(g,n,a,dir,9),g.enemies[1])
})
test('Противник занимает укрытие за капотом, приподнимается и покидает позицию, если машина тронулась или загорелась',()=>{
  for(const mode of ['fire','speed','gone']){
    const g=fixture(),n=g.enemies[0],car={x:1.75,z:-4.5,variant:0,yaw:Math.PI*.5,speed:0,parked:true}
    Object.assign(n,{weapon:1,serial:0,scanAt:g.t,next:g.t+2,hp:100,crouch:0,speed:0})
    g.life.cars.push(car)
    const usable=(game,q)=>!touchesCar(car,q.x,q.z,.27)
    const find=()=>lowCover(g,n,usable,shielding,clearView)
    assert.ok(find())
    assert.equal(lowCover(g,n,(game,q)=>usable(game,q)&&(q.z< -8||q.z> -7),shielding,clearView),null)
    const tick=()=>{
      g.t+=1/30;n.speed=0
      return opponentStep(g,n,1/30,-n.z,true,usable,shielding,clearView)
    }
    for(let i=0;i<35;i++){
      assert.ok(tick())
      assert.ok(usable(g,n))
    }
    assert.ok(n.crouch>.89)
    assert.equal(shielding(g,g.player,n,true)?.car,car)
    for(let i=0;i<18;i++)tick()
    assert.equal(n.crouch,0)
    assert.equal(shielding(g,n,g.player,false),null)
    if(mode==='gone')g.life.cars.length=0
    else car[mode]=1
    assert.equal(tick(),false)
    assert.equal(n.refuge,null)
  }
})
test('Смена магазина противником видна по жесту, есть промежуток для ответа',()=>{
  const g=fixture(),n=g.enemies[0]
  Object.assign(n,{ammo:1,weapon:1,next:g.t,serial:0,scanAt:g.t+30})
  consumeRound(g,n)
  assert.ok(n.reloading)
  for(let i=0;i<50;i++){
    g.t+=1/30
    opponentStep(g,n,1/30,8,true,null,shielding,clearView)
    if(i===22){
      assert.ok(!n.focus&&n.crouch>.99)
      assert.ok(n.loadProgress>.3&&n.loadProgress<.64)
    }
  }
  assert.ok(!n.reloading&&n.ammo===12&&n.next>g.t)
})
test('Одиночное касание из приседа. Сначала подняться над капотом, выстрелить один раз, снова пригнуться',()=>{
  for(const hz of [30,45,60,90,120]){
    const g=fixture()
    // Standing on the near side and looking across the front of a sedan.
    g.life.cars=[{x:1.75,z:-1.55,yaw:Math.PI*.5,variant:0}]
    for(let i=0;i<hz;i++){
      advance(g,1/hz,i===0)
      if(i<hz*.12)assert.equal(g.clip[1],12)
      if(i>=hz*.185)assert.equal(g.clip[1],11)
    }
    assert.equal(g.enemies[0].hp,161)
    assert.equal(g.effects.length,1)
    assert.ok(g.player.crouch>.99)
    assert.equal(g.raiseShot,null)
  }
})
test('Смена оружия, движения или сцены отменяет отложенный выстрел',()=>{
  for(const change of [
    g=>g.weapon=2,g=>g.combat={},g=>dodge(g,1),g=>g.life.yielding=true,g=>g.room={},
    g=>g.photo=true,g=>g.player.car={},g=>g.cover=false,g=>g.dialogue=true,
    g=>g.t+=1,g=>g.waitForTrigger=true,g=>g.reloadUntil=g.t+1,
  ]){
    const g=fixture()
    advance(g,1/30,true)
    assert.ok(g.raiseShot)
    change(g)
    for(let i=0;i<30;i++)advance(g,1/30,false)
    assert.equal(g.effects.length,0,String(change))
    assert.equal(g.raiseShot,null)
  }
})
test('Без укрытия выстрел мгновенный. Кнопку можно удерживать, отпустить и вернуться в укрытие',()=>{
  const g=fixture()
  g.cover=false;g.player.crouch=0
  advance(g,1/60,true)
  assert.equal(g.clip[1],11)
  g.cover=true
  for(let i=0;i<60;i++)advance(g,1/60,true)
  assert.equal(g.clip[1],8)
  assert.ok(g.player.crouch<.02)
  for(let i=0;i<60;i++)advance(g,1/60,false)
  assert.equal(g.clip[1],8)
  assert.ok(g.player.crouch>.99)
})
