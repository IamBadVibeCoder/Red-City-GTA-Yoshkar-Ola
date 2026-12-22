import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {throughCar,throughPerson,throughTrain,scenery,trace} from '../src/ballistics.js'
import {attack,aimPreview,turnToFight,settleSight} from '../src/combat.js'
import {World} from '../src/geo/index.js'
import {archways} from '../src/geo/arches.js'
import data from '../public/data/world.json' with {type:'json'}

const up={x:0,y:1,z:0},forward={x:0,y:0,z:-1},east={x:1,y:0,z:0}
const game=(weapon=1)=>{
  const camera=new PerspectiveCamera()
  camera.position.set(0,1.4,2)
  camera.lookAt(0,1.4,-12)
  return {weapon,clip:[0,12,6,24],aiming:true,mobile:false,settings:{aim:false},t:42,
    player:{x:0,z:0,hp:100},nextShot:0,reloadUntil:0,world:{solid(){return false},blocked(){return false}},
    life:{people:[],cars:[],trains:[],report(){}},fixtures:{trace(){return null}},
    sound:{fx(){}},enemies:[],graphics:{camera},effects:[],pitch:0,cameraYaw:0}
}
const npc=(z,x=0)=>({x,z,hp:200,hostile:true})
test('Силуэт седана даёт низкое укрытие за капотом и высокое в салоне',()=>{
  const sedan={x:0,z:0,yaw:0,variant:0}
  const shot=(y,z)=>throughCar({x:-6,y,z},east,sedan,40)
  assert.ok(shot(.6,-1.7)<6)
  assert.equal(shot(1.33,-1.7),40)
  assert.ok(shot(1.33,0)<6)
  assert.equal(shot(1.62,0),40)
  sedan.yaw=Math.PI/2
  assert.ok(shot(1.39,0)<6)
  assert.equal(shot(.8,-1.7),40)
  assert.ok(throughCar({x:0,z:0,y:6},{x:0,y:-1,z:0},sedan,8)<5)
})

test('Высота моста и поза пешехода участвуют в проверке даже при вертикальном выстреле',()=>{
  const a={x:0,y:1.39,z:0},n=npc(-8)
  assert.ok(throughPerson(a,forward,n,42)<8)
  n.crouch=1
  assert.equal(throughPerson(a,forward,n,42),42)
  n.ground=7.28
  assert.equal(throughPerson(a,forward,n,42),42)
  assert.ok(throughPerson({...a,z:-8},up,n,42)<6)
  assert.equal(throughPerson({...a,x:.56,z:-8},up,n,42),42)
  const life={trains:[{x:0,z:-7,coaches:[{x:0,z:-7,ux:1,uz:0}]}]}
  assert.ok(throughTrain(life,a,forward,42)<6)
  assert.equal(throughTrain(life,{...a,y:7.28},forward,42),42)
})

test('На Ураева 4 простреливаются только сами проезды, перекрытия и стены останавливают луч',()=>{
  const world=new World(data)
  for(const g of archways){
    const c=g.point(0,-g.length/2),height=world.clearance(c.x,c.z)
    assert.ok(height>2.8&&height<7,g.name)
    const source={...c,y:1.35}
    const roof=scenery(world,source,up,7)
    assert.ok(Math.abs(roof+1.35-height)<.05,g.name)
    assert.equal(scenery(world,source,{x:g.nx,y:0,z:g.nz},g.length/2),g.length/2)
    assert.ok(scenery(world,source,{x:g.nz,y:0,z:-g.nx},18)<16)
  }
  assert.equal(world.solid(-666.95,7.23,1348.5),true)
  assert.equal(world.solid(-666.95,2.1,1348.5),false)
})

test('Ближайшая преграда останавливает попадание при прицеливании из-за плеча',()=>{
  const g=game()
  const back=npc(-13),front=npc(-5)
  g.enemies=[back,front]
  const a={x:0,z:0,y:1.37}
  assert.equal(trace(g,a,forward,22).object,front)
  g.fixtures.trace=()=>({o:{},d:7})
  assert.equal(trace(g,a,forward,22).object,front)
  attack(g)
  assert.equal(front.hp,161)
  assert.equal(back.hp,200)
  assert.equal(g.clip[1],11)
  g.t+=.42
  g.world.solid=(x,y,z)=>x>.07&&z<-.1&&z>-1
  attack(g)
  assert.equal(front.hp,161)
  assert.equal(g.effects.at(-1).impact,true)
  assert.ok(g.effects.at(-1).at.z>-1)
})

test('Дробовик распределяет урон одного патрона между объектами, перезарядка блокирует второй выстрел',()=>{
  const g=game(2)
  const a=npc(-14),b=npc(-14,.75),c=npc(-14,-.6)
  g.enemies=[a,b,c]
  attack(g)
  assert.ok(a.hp<200&&b.hp<200&&c.hp<200)
  const sum=[a,b,c].reduce((x,n)=>x+200-n.hp,0)
  assert.ok(sum>=30&&sum<=97)
  assert.equal(g.clip[2],5)
  assert.equal(g.effects.filter(e=>!e.secondary).length,1)
  g.t+=1
  g.reloadUntil=g.t+1
  attack(g)
  assert.equal(g.clip[2],5)
})

test('При стрельбе с бедра помощь учитывает сдвиг камеры, а реальная преграда остаётся в линии огня',()=>{
  const shoot=(bystanderX,aiming=false)=>{
    const g=game()
    Object.assign(g,{combat:{},mobile:true,aiming})
    g.settings.aim=true
    g.graphics.camera.position.x=-.91
    g.graphics.camera.lookAt(-.91,1.4,-12)
    const threat=npc(-10)
    const civilian={...npc(-5,bystanderX),hostile:false}
    g.enemies=[threat]
    g.life.people.push(civilian)
    let report=false
    g.life.report=()=>{report=true}
    attack(g)
    return [threat.hp,civilian.hp,report]
  }
  assert.deepEqual(shoot(-.91),[161,200,false])
  assert.deepEqual(shoot(.08),[200,161,true])
  assert.deepEqual(shoot(-.91,true),[200,161,true])
})

test('Отключение помощи оставляет свободную наводку при обоих способах стрельбы на ПК и телефоне',()=>{
  for(const mobile of [false,true])for(const aiming of [false,true]){
    const g=game()
    Object.assign(g,{combat:{},mobile,aiming})
    const rival=npc(-10,1.3)
    g.enemies=[rival]
    assert.equal(aimPreview(g),null)
    attack(g)
    assert.equal(rival.hp,200)
    g.t+=.5
    g.settings.aim=true
    assert.equal(aimPreview(g)?.type,'enemy')
    attack(g)
    assert.equal(rival.hp,161)
  }
})

function turnGame(){
  const g=game()
  Object.assign(g,{combat:{},mobile:true,lockAim:true,findOpponent:true})
  g.settings.aim=true
  g.enemies=[npc(6,5)]
  return g
}
test('Одно касание прицела поворачивает за полсекунды, затем не ведёт цель',()=>{
  for(const hz of [18,30,60,90]){
    const g=turnGame()
    let last=0
    for(let i=0;i<hz;i++){
      g.t+=1/hz
      turnToFight(g,1/hz)
      assert.ok(Math.abs(g.cameraYaw-last)<=8.6001/hz)
      last=g.cameraYaw
    }
    assert.ok(Math.abs(g.cameraYaw-(Math.atan2(5,-6)-Math.asin(.47/Math.hypot(5,6))))<.04)
    assert.equal(g.findOpponent,null)
    g.enemies[0].x+=6
    turnToFight(g,1/hz)
    assert.equal(g.cameraYaw,last)
  }
})
test('Помеха между плечом и соперником отменяет поворот, как и ручное прицеливание',()=>{
  for(const edit of [
    g=>g.settings.aim=false,g=>g.mobile=false,g=>g.lockAim=false,g=>g.aiming=false,g=>g.combat=null,
    g=>g.world.solid=(x,y,z)=>z>=2&&z<4,
    g=>g.life.people.push({...npc(3,2.5),hostile:false}),
    g=>g.life.cars.push({x:2.5,z:3,variant:0,yaw:0}),
    g=>g.fixtures.trace=()=>({o:{},d:1}),
    g=>g.enemies[0].ragdoll={},
    g=>g.enemies[0].hp=0,
    g=>g.enemies[0].hostile=false,
  ]){
    const g=turnGame()
    edit(g)
    turnToFight(g,.03)
    assert.equal(g.findOpponent,null,String(edit))
    assert.equal(g.cameraYaw,0,String(edit))
  }
  const g=turnGame()
  turnToFight(g,.03)
  const yaw=g.cameraYaw
  assert.ok(yaw>0)
  g.enemies.push(npc(-4,-5))
  g.enemies[0].hidden=true
  turnToFight(g,.03)
  assert.equal(g.cameraYaw,yaw)
  assert.equal(g.findOpponent,null)
})

test('Отдача не накапливается в серии и не отменяет ручное движение камеры',()=>{
  for(const id of [1,2,3])for(const hz of [18,30,60,90]){
    const g=game(id)
    const start=g.pitch=.12
    for(let i=0;i<hz*4;i++){
      const count=g.clip[id]
      if(count)attack(g)
      if(g.clip[id]<count)assert.ok(g.pitch<start)
      assert.ok(g.pitch>start-.053)
      settleSight(g,1/hz)
      g.t+=1/hz
    }
    for(let i=0;i<hz;i++)settleSight(g,1/hz)
    assert.equal(g.pitch,start)
    g.t+=2;g.clip[id]=1
    attack(g)
    g.pitch=.227
    settleSight(g,.1)
    assert.equal(g.pitch,.227)
    assert.equal(g.recoil,null)
  }
})
test('Повторным касанием можно вернуть цель после вертикального промаха',()=>{
  const g=turnGame()
  g.enemies=[npc(-12)]
  g.pitch=-.37
  turnToFight(g,1/30)
  assert.ok(g.pitch>-.37&&g.findOpponent)
  g.pitch=.056;g.cameraYaw=.02;g.findOpponent=true
  turnToFight(g,1/30)
  assert.equal(g.pitch,.056)
  assert.equal(g.findOpponent,null)
})
