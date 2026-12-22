import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {restoreArms,weapons,stashReward} from '../src/activities.js'
import {dropWeapon,restoreDrops,saveDrops,pickupPrompt,takeWeapon,updateDrops} from '../src/weapon-drops.js'
import {attack,updateThrows} from '../src/combat.js'
import {trajectory} from '../src/throwables.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=844
globalThis.innerHeight=390
const world=new World(data)
function make(save){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,save)
  return g
}
function flat(){
  const g=Object.create(Run.prototype)
  const camera=new PerspectiveCamera()
  camera.position.set(0,1.42,2)
  camera.lookAt(0,1.4,-12)
  Object.assign(g,{world:{floor(){return 0},blocked(){return false},solid(){return false}},
    life:{people:[],cars:[],time:1,report(){}},fixtures:{trace(){},at(){},objects:new Map()},
    sound:{fx(){}},graphics:{camera},settings:{aim:false},t:2,hint(){},save(){},room:null,
    player:{x:0,z:0,hp:100,yaw:0,ground:0},enemies:[],effects:[],missiles:[],blasts:[],
    nextShot:0,reloadUntil:0,cameraYaw:0,pitch:0,damage(n){this.player.hp-=n}})
  restoreArms(g,{})
  restoreDrops(g,[])
  return g
}
test('Слоты и счётчики прежнего оружия остаются на месте, 24 новых тайника дополняют прежний маршрут',()=>{
  const old={weapon:2,clip:[0,7,3,18],rounds:[0,19,23,41],owned:[true,true,true,true],found:[0,16,47],money:9271}
  const g=make({explore:old,last:'explore'})
  assert.equal(g.weapon,2)
  assert.equal(g.money,9271)
  for(const key of ['clip','rounds','owned']){
    assert.deepEqual(g[key].slice(0,4),old[key])
    assert.equal(g[key].length,10)
    assert.ok(!g[key].slice(4).some(Boolean))
  }
  assert.equal(g.stashes.length,72)
  assert.deepEqual(g.stashes.filter(s=>s.taken).map(s=>s.id),old.found)
  for(const s of g.stashes.slice(48)){
    assert.equal(s.taken,false)
    stashReward(g,s)
  }
  assert.ok(g.owned.every(Boolean))
  assert.equal(g.clip[9]+g.rounds[9],8)
  const next=make(JSON.parse(JSON.stringify(g.runs)))
  for(const key of ['found','owned','weapon','clip','rounds'])assert.deepEqual(next[key],g[key])
})
test('Нож, бита и граната не включают ограбление, выбор слотов в обе стороны работает с одним ножом',()=>{
  const g=flat()
  g.equip(4);g.cycle()
  assert.equal(g.weapon,0)
  g.cycle(-1);assert.equal(g.weapon,4)
  g.equip(5);g.equip(9)
  assert.equal(g.highest,0)
  g.equip(1);g.equip(8);g.equip(7)
  assert.equal(g.highest,7)
  g.switchTo(9)
  g.cycle(1);assert.equal(g.weapon,0)
  g.switchTo(5);g.reload()
  assert.equal(g.reloadUntil,0)
})
test('Предмет у побеждённого можно взять в бою один раз. Второй такой же ствол отдаёт только запас',()=>{
  const g=make()
  const npc={...g.player,weapon:6,ammo:5,hp:0,hostile:true}
  g.enemies=[npc,{...npc,hp:100}]
  const d=dropWeapon(g,npc)
  assert.ok(d&&d.count>0&&d.count<weapons[6].clip)
  updateDrops(g);updateDrops(g)
  assert.equal(g.drops.length,1)
  assert.equal(g.interaction[1],'pickup')
  g.action()
  assert.equal(g.weapon,6)
  assert.deepEqual([g.clip[6],g.rounds[6]],[d.count,0])
  g.switchTo(0)
  takeWeapon(g,d);dropWeapon(g,npc)
  assert.equal(g.drops.length,0)
  const extra=dropWeapon(g,{...npc})
  updateDrops(g)
  assert.equal(g.weapon,0)
  assert.deepEqual([g.clip[6],g.rounds[6]],[d.count,extra.count])
  assert.equal(g.drops.length,0)
  assert.equal(dropWeapon(g,{...npc,weapon:0}),undefined)
})
test('Загрузка возвращает предмет с остатком времени, подобранный предмет не дублируется',()=>{
  const g=make()
  const d=dropWeapon(g,{...g.player,weapon:8})
  assert.ok(d)
  g.t+=38
  g.save()
  const b=make(JSON.parse(JSON.stringify(g.runs)))
  assert.equal(b.drops.length,1)
  assert.equal(b.drops[0].end-b.t,82)
  b.action()
  const c=make(JSON.parse(JSON.stringify(b.runs)))
  assert.equal(c.drops.length,0)
  assert.equal(c.weapon,8)
  assert.equal(c.clip[8],d.count)
})
test('Нельзя подобрать через стену, из салона, с другого этажа или здания. Предметы и время ограничены',()=>{
  const g=flat()
  const d=dropWeapon(g,{x:0,z:0,weapon:7})
  g.world.blocked=x=>x>.18&&x<.39
  assert.equal(pickupPrompt(g),null)
  g.world.blocked=()=>false
  g.player.ground=3
  assert.equal(pickupPrompt(g),null)
  g.player.ground=0;g.player.car={}
  assert.equal(pickupPrompt(g),null)
  g.player.car=null;g.room={}
  assert.equal(pickupPrompt(g),null)
  const other=dropWeapon(g,{x:0,z:0,weapon:2},2,g.room)
  assert.equal(pickupPrompt(g)[2],other)
  assert.deepEqual(saveDrops(g).map(k=>k.id),[d.id])
  g.room=null;updateDrops(g)
  assert.equal(g.drops.length,1)
  for(let i=0;i<36;i++)dropWeapon(g,{x:i,z:0,weapon:1})
  assert.equal(g.drops.length,24)
  g.t+=121;updateDrops(g)
  assert.equal(g.drops.length,0)
})
test('Новые стволы наносят свой урон, расходуют один патрон и блокируются во время перезарядки',()=>{
  for(const id of [6,7,8]){
    const g=flat()
    const n={hp:200,x:0,z:-5,hostile:true}
    g.enemies=[n]
    g.equip(id)
    g.aiming=true
    attack(g);attack(g)
    assert.equal(g.clip[id],weapons[id].clip-1)
    assert.equal(n.hp,200-weapons[id].damage)
    g.t+=1.2;g.reload();attack(g)
    assert.equal(g.clip[id],weapons[id].clip-1)
    assert.equal(g.reloadUntil,g.t+weapons[id].reload)
  }
})
test('Прогноз и место взрыва совпадают при 20, 30 и 120 кадрах в секунду. Радиус ограничен, стена защищает',()=>{
  for(const fps of [20,30,120]){
    const g=flat()
    g.equip(9)
    g.world.solid=x=>x>1&&x<1.6
    const end=trajectory(g).at(-1)
    assert.ok(end.z< -11&&end.z> -26)
    const n={x:0,z:end.z,weapon:1,hp:90,hostile:true}
    const shielded={...n,x:2},far={...n,x:-9}
    g.enemies=[n,shielded,far]
    const car={x:-3,z:end.z+1,hp:100,variant:0,yaw:0}
    g.life.cars=[car]
    g.fixtures.objects.set(0,{x:-2,z:end.z,kind:'cone',hp:30})
    g.fixtures.damage=(o,amount)=>o.hp-=amount
    attack(g)
    assert.ok(g.throwHeld&&g.reloadUntil>g.t)
    for(let i=0;i<fps*1.8;i++){g.t+=1/fps;updateThrows(g,1/fps)}
    assert.equal(g.missiles.length,0)
    assert.equal(g.blasts.length,1)
    assert.equal(g.blasts[0].z,end.z)
    assert.equal(n.hp,0)
    assert.equal(g.drops.length,1)
    assert.equal(shielded.hp,90)
    assert.equal(far.hp,90)
    assert.ok(car.hp<100)
    assert.ok(g.fixtures.objects.get(0).hp<=0)
    assert.equal(g.player.hp,100)
  }
})
test('Бросок в упор отскакивает от стены, опасен для игрока и после последнего броска освобождает руки',()=>{
  const g=flat()
  g.equip(9);g.rounds[9]=0
  g.world.solid=(x,y,z)=>z< -1.6
  const path=trajectory(g)
  assert.ok(path.every(d=>d.z>=-1.6))
  attack(g)
  g.t+=1.71
  updateThrows(g,1.71)
  assert.equal(g.weapon,0)
  assert.ok(g.player.hp<100)
  assert.equal(g.clip[9]+g.rounds[9],0)
})
test('Удержание кнопки броска не расходует вторую гранату, даже когда следующая уже в руке',()=>{
  const g=make()
  g.equip(9)
  for(let i=0;i<42;i++)g.step(1/30,{fire:true})
  assert.equal(g.missiles.length,1)
  assert.equal(g.clip[9],1)
  assert.equal(g.rounds[9],0)
  g.step(1/30,{fire:false})
  g.step(1/30,{fire:true})
  assert.equal(g.missiles.length,2)
})
test('Автомобиль на траектории прерывает бросок и изменяет подсказку прицеливания',()=>{
  const g=flat()
  g.equip(9)
  const clear=trajectory(g).at(-1)
  g.life.cars=[{x:0,z:clear.z+3,hp:100,variant:0,yaw:0}]
  const end=trajectory(g).at(-1)
  assert.ok(end.z>clear.z+3)
  attack(g)
  updateThrows(g,1.71)
  assert.equal(g.blasts[0].z,end.z)
})
test('У бойца спецназа на пятой звезде может остаться одна граната даже после всех тайников',()=>{
  const g=flat()
  g.owned[9]=true
  const n={x:0,z:0,weapon:7,police:true,unit:'special',rank:0,level:5}
  dropWeapon(g,n);dropWeapon(g,n)
  assert.deepEqual(g.drops.map(d=>d.id),[7,9])
  updateDrops(g)
  assert.equal(g.clip[9],1)
  assert.equal(g.rounds[9],0)
  assert.equal(g.weapon,0)
})
test('В банке охранники оставляют пистолеты в зале. Доступен подбор до выхода с добычей',()=>{
  const g=make()
  const door=world.doors.find(d=>d.id%3===1&&d.tenants.some(t=>t.type==='bank'))
  Object.assign(g.player,{x:door.x,z:door.z,ground:0})
  g.enter(door,door.tenants.find(t=>t.type==='bank'))
  Object.assign(g.player,g.room.counter)
  g.equip(3);g.transaction(true)
  assert.ok(g.raid)
  for(let i=0;i<80&&g.raid.target;i++)g.step(1/30,{fire:true})
  assert.equal(g.raid.target,undefined)
  assert.equal(g.drops.length,2)
  const d=g.drops[0]
  assert.equal(d.room,g.room)
  Object.assign(g.player,{x:d.x,z:d.z})
  assert.equal(g.interaction[1],'pickup')
  g.action()
  assert.equal(g.weapon,3)
  assert.ok(g.owned[1]&&g.clip[1]>0)
  assert.equal(saveDrops(g),undefined)
  g.finishRaid();updateDrops(g)
  assert.equal(g.drops.length,0)
})
