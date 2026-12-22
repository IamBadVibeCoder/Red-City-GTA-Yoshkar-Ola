import {test} from 'node:test'
import assert from 'node:assert/strict'
import {isGun,isMelee,weapons} from '../src/activities.js'
import {driverBeats} from '../src/story/driver.js'
import {outfit,cycleWeapon,engage} from '../src/life/response.js'
import {position,punch,readyFight,tickFight,triggerReady} from '../src/fighting.js'
import {attack,tickFight as resolveCombat} from '../src/combat.js'
import {restoreDrops,dropWeapon,pickupPrompt} from '../src/weapon-drops.js'
import {consumeRound,opponentStep} from '../src/fight-behavior.js'
import {leaveScene} from '../src/rendezvous.js'
import {rivalWeapon,meleeEncounter,waveSizes} from '../src/rival-arms.js'

function encounter(weapon=0,id='d09-g3',highest=1){
  const g={t:10,cameraYaw:0,highest,weapon,
    player:{x:0,z:0,yaw:0,hp:100},
    goal:{...driverBeats.find(o=>o.id===id),x:0,z:0},
    settings:{aim:true},hint(){},hitDirection(){},
    damage(n){this.player.hp-=n},sound:{fx(){}},
    life:{people:[],cars:[],random:()=>0,time:10},
    world:{solid:()=>false,blocked:()=>false},fixtures:{at:()=>null},
    enemies:[],clip:weapons.map(w=>w.clip),rounds:weapons.map(()=>0),
  }
  readyFight(g)
  return g
}

test('Противники меняют оружие по ходу сюжета. Первая группа соответствует числу действующих лиц на улице',()=>{
  const roster=new Set()
  for(const goal of driverBeats.filter(o=>o.kind==='fight')){
    const sizes=waveSizes(goal),shift=Number(goal.id.slice(1,3))
    assert.equal(sizes[0],goal.count,goal.id)
    sizes.forEach((size,wave)=>{
      for(let i=0;i<size;i++){
        const w=rivalWeapon(goal,wave,i,false)
        roster.add(w)
        if(shift<15||meleeEncounter(goal))assert.ok(isMelee(w),goal.id)
        if(shift<30)assert.ok(![2,3,7,8].includes(w),goal.id)
        if(shift<52)assert.ok(![3,7,8].includes(w),goal.id)
        if(w===8)assert.ok(shift===59&&wave===sizes.length-1)
        assert.ok(isMelee(rivalWeapon(goal,wave,i,true)))
      }
    })
  }
  assert.deepEqual([...roster].sort(),[0,1,2,3,4,5,6,7,8])
})

test('Нож и бита остаются в руке при начале драки. Атака и защита учитывают реальную длину предмета',()=>{
  for(const id of [4,5]){
    const g=encounter(id)
    tickFight(g,.03)
    assert.equal(g.weapon,id)
    assert.deepEqual(g.enemies.map(n=>n.weapon),[0,5])
    const p=g.player
    g.cover=true
    position(g,{guard:true},.03)
    assert.ok(p.blocking&&!g.cover)
    assert.ok(triggerReady(g,true))
    position(g,{},.03)
    const n={x:0,z:id===4?-1.14:-1.53,hp:80}
    punch(g,n)
    assert.equal(p.strike,'cross')
    assert.equal(p.swingDuration,id===4?.34:.60)
    assert.ok(Math.abs(g.nextShot-g.t-weapons[id].delay)<.001)
    const hits=[]
    g.t=p.swing.at-.003
    tickFight(g,.03,(...args)=>hits.push(args))
    assert.deepEqual(hits,[])
    g.t+=.005
    tickFight(g,.03,(...args)=>hits.push(args))
    assert.deepEqual(hits,[[n,weapons[id].damage,id]])
    tickFight(g,.03,(...args)=>hits.push(args))
    assert.equal(hits.length,1)
  }
})

test('Замах отменяется при смене оружия. Через стену и за пределами досягаемости удар не проходит',()=>{
  for(const mode of ['switch','wall','distance']){
    const g=encounter(4)
    g.goal=null
    punch(g,{x:0,z:mode==='distance'?-1.49:-1,hp:50})
    if(mode==='switch')g.weapon=5
    if(mode==='wall')g.world.solid=()=>true
    g.t=g.player.swing.at+.01
    position(g,{},.01)
    tickFight(g,.01,()=>assert.fail(mode))
    assert.equal(g.player.swing,null)
  }
})

test('При смене оружия в начале боя не переносится перезарядка с предыдущего ствола',()=>{
  const g=encounter(1,'d52-g2',3)
  g.reloadUntil=g.t+1
  g.cover=true
  tickFight(g,.03)
  assert.equal(g.weapon,3)
  assert.equal(g.reloadUntil,0)
  assert.ok(!g.cover)
})

test('После двух ударов оружие поверженного можно забрать. Смена цели не создаёт дубликат',()=>{
  for(const id of [4,5]){
    const g=encounter(id)
    restoreDrops(g,[])
    g.owned=weapons.map((_,i)=>id===i||i===0)
    g.world.floor=()=>0
    g.life.hooks={downed:n=>dropWeapon(g,n)}
    g.goal=null
    const n={x:0,z:-1,yaw:Math.PI,hp:80,hostile:true,weapon:6,ammo:4}
    g.enemies=[n]
    attack(g)
    g.t=g.player.swing.at+.01
    resolveCombat(g,.03)
    assert.equal(n.hp,80-weapons[id].damage)
    assert.equal(g.drops.length,0)
    g.t=g.nextShot+.01
    attack(g)
    g.t=g.player.swing.at+.01
    resolveCombat(g,.03)
    assert.equal(n.hp,0)
    assert.equal(g.drops.length,1)
    leaveScene(g)
    assert.equal(g.drops.length,1)
    assert.equal(pickupPrompt(g)?.[2].id,6)
  }
})

test('В ближнем бою соперник замахивается битой, удар можно блокировать. Он не стреляет и не целится',()=>{
  for(const guard of [true,false]){
    const g=encounter()
    tickFight(g,.03)
    const n=g.enemies.find(n=>n.weapon===5)
    Object.assign(n,{x:0,z:-1.52,next:0})
    g.player.blocking=guard
    tickFight(g,.03)
    assert.equal(n.strike,'cross')
    assert.equal(n.swingDuration,.60)
    assert.ok(!n.focus&&!n.trigger)
    assert.equal(g.player.hp,100)
    g.t=n.swingAt+.01
    tickFight(g,.03)
    assert.equal(g.player.hp,guard?100:89)
    assert.equal(g.counterUntil>g.t,guard)
    assert.equal(g.effects.length,0)
  }
})

test('Каждая пуля очереди ПП проверяет прохожих и тратит один патрон. После очереди следует пауза',()=>{
  for(const blocked of [true,false]){
    const g=encounter(1,'d23-g3')
    tickFight(g,.03)
    const n=g.enemies.find(n=>n.weapon===6)
    g.enemies=[n]
    Object.assign(n,{x:0,z:-7,next:0,strafeUntil:0,ammo:6})
    tickFight(g,.03)
    assert.equal(n.ammo,5)
    assert.equal(g.player.hp,96)
    if(blocked)g.life.people.push({x:0,z:-3,hp:100})
    for(let i=0;i<2;i++){
      g.t+=.15
      tickFight(g,.03)
    }
    assert.equal(g.player.hp,blocked?96:88)
    assert.equal(n.ammo,blocked?5:3)
    assert.equal(g.effects.length,blocked?1:3)
    assert.ok(n.next-g.t>(blocked?.4:1.9))
  }
})

test('После перезарядки противники получают магазин именно своего оружия',()=>{
  const g=encounter()
  for(const weapon of [1,2,3,6,7,8]){
    const n={weapon,ammo:1,burst:1,next:0}
    consumeRound(g,n)
    assert.equal(n.ammo,0)
    assert.ok(n.reloading)
    g.t+=n.reloadTime+.21
    opponentStep(g,n,.03,3,true)
    assert.equal(n.ammo,weapons[weapon].clip)
    assert.ok(!n.reloading&&!n.burst)
  }
})

test('Разные экипажи на высоких звёздах используют ПП, карабин, автомат и не больше одной винтовки',()=>{
  const life={people:[],wanted:1}
  for(const [rank,unit] of ['special','special','patrol','patrol','dps','special','special','special'].entries())
    life.people.push({rank,unit,police:true,hp:100})
  for(const expected of [
    [0,0,0,0,0,0,0,0], [1,1,1,1,1,1,1,1], [1,1,2,2,1,1,1,1],
    [3,6,2,6,1,6,3,6], [7,3,2,6,1,8,7,3],
  ]){
    for(const n of life.people)outfit(life,n)
    assert.deepEqual(life.people.map(n=>n.weapon),expected)
    life.wanted++
  }
  life.wanted=2
  for(const n of life.people)outfit(life,n)
  assert.ok(life.people.every(n=>n.weapon===1&&!n.reloading&&!n.burst))
})

test('Спецназ перезаряжает новое оружие, при отсутствии угрозы на двух звёздах прекращает огонь',()=>{
  for(const [rank,wanted,weapon] of [[1,4,6],[0,5,7],[5,5,8]]){
    const shots=[]
    const n={rank,unit:'special',police:true,hp:100,x:0,z:-13}
    const life={people:[n],cars:[],wanted,time:0,random:()=>0,world:{solid:()=>false},
      hooks:{policeShot:n=>shots.push(n.weapon)}}
    const p={armed:true,x:0,z:0}
    outfit(life,n)
    n.rounds=1
    assert.ok(engage(life,n,p,.03))
    life.time=3
    engage(life,n,p,.03)
    assert.deepEqual(shots,[weapon])
    assert.ok(n.reloading)
    life.time=7
    cycleWeapon(life,n,.03)
    assert.ok(!n.reloading&&n.rounds>1)
    life.wanted=2
    for(let i=0;i<100;i++){
      life.time+=.03
      cycleWeapon(life,n,.03)
      engage(life,n,p,.03)
    }
    assert.deepEqual(shots,[weapon])
  }
})

test('При смене цели дроп получает оружие только побеждённых до очистки их состояния',()=>{
  const g=encounter(1,'d52-g2')
  tickFight(g,.03)
  const n=g.enemies[1]
  assert.ok(isGun(n.weapon))
  const first=n.weapon
  n.hp=0
  const drops=[]
  g.life.hooks={downed:o=>drops.push([o.hostile,o.weapon])}
  leaveScene(g)
  assert.deepEqual(drops,[[true,first]])
  assert.equal(n.weapon,0)
  assert.equal(g.enemies.length,0)
})
