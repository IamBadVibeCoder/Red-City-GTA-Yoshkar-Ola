import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import data from '../public/data/world.json' with {type:'json'}
import v from '../src/blues/data.json' with {type:'json'}
import {World,dist} from '../src/geo/index.js'
import {walkSection} from '../src/geo/ride-path.js'
import {Fixtures} from '../src/destruction.js'
import {weapons} from '../src/activities.js'
import {itinerary} from '../src/blues/routes.js'
import {opening,points,roads,setBluesObstacles,tower,van,wreck} from '../src/blues/places.js'
import {clearView,readyFight} from '../src/fighting.js'
import {attack,tickFight} from '../src/combat.js'
import {restoreDrops} from '../src/weapon-drops.js'
import {simulate} from '../src/ragdoll.js'
import {Life} from '../src/life/index.js'
import {Chase} from '../src/life/chase.js'
import {aheadOn,roadCourse,RoadDriver} from '../src/life/road-driver.js'
import {chaseDrive} from '../tools/vehicles-chase.mjs'

const world=new World(data),fixtures=new Fixtures(world,()=>{})
const post=(x,z,r)=>fixtures.at(x,z,r)
const walkable=(a,b)=>walkSection(world,a,b,post,{limit:259,zebra:false})
setBluesObstacles(world,true)

test('Все 60 сюжетных площадок доступны пешком с основной дорожной сети',()=>{
  assert.equal(v.map_and_zones.length,20)
  assert.equal(Object.keys(points).length,60)
  assert.deepEqual(Object.keys(roads),Object.keys(points))
  for(const zone of v.map_and_zones)for(const {id} of zone.pois){
    const p=points[id],a=roads[id]
    assert.equal(p.zone,zone.id)
    assert.ok(p.label&&Number.isFinite(p.yaw),id)
    fixtures.refresh(p)
    assert.ok(!world.blocked(p.x,p.z,.8)&&!post(p.x,p.z,.75),id)
    assert.equal(world.floor(p.x,p.z),0,id)
    const road=world.nearest(a.x,a.z,.1,s=>s.r.drive&&world.network.component[s.a.id]===world.network.main)
    assert.ok(road,id)
    for(const delta of [-2.32,0,2.32]){
      const x=a.x+Math.sin(a.yaw)*delta,z=a.z-Math.cos(a.yaw)*delta
      assert.ok(!world.blocked(x,z,1.04,0,true)&&!post(x,z,1.04),id+' / '+delta)
    }
    assert.ok(walkable(a,p),id)
  }
})

test('У ворот хватает места для старта, обхода фургона и выезда на дорогу',()=>{
  const {start,car}=opening
  fixtures.refresh(start)
  for(const to of [car,van,points.poi_ruem_garage])assert.ok(walkable(start,to))
  assert.ok(walkable(van,points.poi_ruem_garage))
  for(const dx of [-1.6,0,1.6])assert.ok(!world.blocked(car.x+dx,car.z,1.11,0,true)&&!post(car.x+dx,car.z,1.11))
  assert.ok(!world.blocked(van.x,van.z,.8))
  assert.ok(world.blocked(wreck.x,wreck.z,.33))
  assert.ok(world.solid(wreck.x,1.29,wreck.z))
  assert.ok(!world.solid(wreck.x,2.67,wreck.z))
  setBluesObstacles(world,false)
  assert.ok(!world.blocked(wreck.x,wreck.z,.33))
  setBluesObstacles(world,true)
  setBluesObstacles(world,true)
  assert.ok(world.blocked(wreck.x,wreck.z,.33))
})

test('Лифт и площадка связаны на высоте 70 м, с земли на крышу попасть нельзя',()=>{
  const {lift,pad,exit,height}=tower
  assert.ok(!world.blocked(exit.x,exit.z,.38))
  for(let i=0;i<=80;i++){
    const x=lift.x+(pad.x-lift.x)*i/80,z=lift.z+(pad.z-lift.z)*i/80
    assert.equal(world.floor(x,z,height),height)
    assert.ok(!world.blocked(x,z,.37,height))
    assert.ok(world.blocked(x,z,.37,0))
    assert.ok(world.blocked(x,z,.37,height,true))
    assert.ok(world.solid(x,height-.02,z))
    assert.ok(!world.solid(x,height+1.6,z))
  }
  for(const [u,z] of [[15,0],[-14,6],[17,0],[-17,0],[0,8.85],[0,-8.85]]){
    const c=Math.cos(tower.angle),s=Math.sin(tower.angle)
    assert.ok(world.blocked(tower.x+u*c-z*s,tower.z+u*s+z*c,.33,height))
  }
})

const fights=[...v.missions,...v.interlude_missions,...v.side_missions_and_activities]
  .flatMap(m=>itinerary(m).flatMap(step=>step.paths||[step]).filter(q=>q.kind==='fight').map(q=>({...q,id:m.id})))
function encounter(goal,yaw,where=goal){
  fixtures.refresh(where)
  const {x,z,ground}=where
  const camera=new PerspectiveCamera(55,2.24,.15,335)
  camera.position.set(x-Math.sin(yaw)*3.25,ground+2.01,z+Math.cos(yaw)*3.25)
  camera.lookAt(x,ground+1.6,z)
  camera.updateMatrixWorld()
  const g={t:10,cameraYaw:yaw,pitch:0,highest:3,weapon:3,graphics:{camera},blues:{},
    player:{x,z,yaw,hp:100,ground},goal,settings:{aim:true},
    hint(){},hitDirection(){},reload(){},advance(){this.finished=true},
    damage(n){this.player.hp-=n},sound:{fx(){}},
    life:{people:[],cars:[],random:()=>0,time:10,dismiss(){},world},
    world,fixtures,enemies:[],owned:[true,false,false,true],clip:weapons.map(w=>w.clip),rounds:weapons.map(()=>0),
  }
  readyFight(g)
  return g
}

test('Волны всех сюжетных и побочных боёв собираются и завершаются при разных поворотах камеры',()=>{
  for(const goal of fights)for(let i=0;i<12;i++){
    const g=encounter(goal,i*Math.PI/6)
    const tag=goal.id+' / '+goal.site+' / '+i
    for(const group of goal.groups){
      tickFight(g,.03)
      const live=g.enemies.filter(n=>n.hp>0)
      assert.deepEqual(live.map(n=>n.weapon),group,tag)
      for(const n of live){
        assert.ok(!world.blocked(n.x,n.z,.32,n.ground)&&clearView(g,n,g.player),tag)
        n.hp=0
      }
      tickFight(g,.03)
      g.t+=3
    }
    assert.ok(g.finished&&!g.enemies.length,tag)
  }
})

test('Бой не начинается через стену поликлиники или сквозь перекрытие башни',()=>{
  const hospital=fights.find(q=>q.site==='somb_clinic')
  for(const [site,p] of [[hospital,{x:1262,z:693,ground:0}],[fights.find(q=>q.ground===70),tower.exit]]){
    const g=encounter(site,1,p)
    tickFight(g,.03)
    assert.ok(!g.combat&&!g.enemies.length)
  }
})

test('На крыше охрана перемещается, стреляет и оставляет оружие на том же уровне',()=>{
  const goal=fights.find(q=>q.site==='twr_roof')
  const g=encounter(goal,1)
  restoreDrops(g,[])
  tickFight(g,.03)
  const start=g.enemies.map(n=>({x:n.x,z:n.z}))
  for(let i=0;i<105;i++){
    g.t+=.03
    tickFight(g,.03)
    for(const n of g.enemies){
      assert.equal(n.ground,70)
      assert.ok(!world.blocked(n.x,n.z,.32,70))
    }
  }
  assert.ok(g.enemies.some((n,i)=>dist(start[i],n)>.72))
  assert.ok(g.effects.some(o=>o.shooter?.hostile)&&g.player.hp<100)
  const target=g.enemies.filter(n=>clearView(g,n,g.player)).sort((a,b)=>dist(a,g.player)-dist(b,g.player))[0]
  assert.ok(target)
  const p=g.player,c=g.graphics.camera
  c.position.set(p.x,71.5,p.z)
  c.lookAt(target.x,71.14,target.z)
  g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
  g.aiming=true
  for(let i=0;i<3;i++){g.t+=.2;attack(g)}
  assert.equal(target.hp,0)
  assert.equal(g.blues.shots,3)
  assert.equal(g.drops.length,1)
  assert.equal(g.drops[0].ground,70)
  for(let i=0;i<34;i++)simulate(target,.03,world,g.life)
  assert.equal(target.ground,70)
  assert.ok(target.ragdoll.points.pelvis.y<.52)
})

const chases=[...v.missions,...v.side_missions_and_activities]
  .flatMap(m=>itinerary(m).filter(q=>q.kind==='chase').map(q=>({...q,id:m.id})))
test('Шесть погонь имеют свободный старт, за курьером и фургонами можно проехать в дождь',()=>{
  assert.equal(chases.length,6)
  for(const goal of chases){
    fixtures.refresh(goal)
    const life=new Life(world,{quality:0,fixture:post})
    const chase=new Chase(life,goal)
    const player=goal.mode==='escape'?goal:goal.from
    assert.ok(chase.course?.length>500&&chase.spawn(player),goal.site)
    assert.ok(!world.blocked(chase.car.x,chase.car.z,1,0,true)&&!post(chase.car.x,chase.car.z,.96),goal.site)
    assert.ok(dist(chase.car,player)>=18)
    chase.dispose()
    if(goal.mode==='escape')continue
    const run=chaseDrive(world,goal,{quality:0,traffic:false,rain:1})
    assert.equal(run.result,'done',goal.site+' '+JSON.stringify(run))
    assert.ok(!run.blocked&&run.hp>0)
    if(goal.mode==='tail')assert.ok(run.length-run.progress<94)
  }
})

test('Уход до Семёновки на двух физических машинах с дождём и конечным боекомплектом',()=>{
  const goal=chases.find(q=>q.mode==='escape')
  let shots=0
  const life=new Life(world,{quality:0,fixture:post,chaseShot(){shots++}})
  life.obstacle=(...args)=>fixtures.vehicle(...args)
  life.rain=1
  life.refreshAt=Infinity
  const chase=new Chase(life,goal)
  const route=roadCourse(world,[goal,...goal.route])
  const driver=new RoadDriver(route)
  const car={...aheadOn(route,0),variant:0,hp:100,speed:0,driven:true}
  const p={...car,car}
  life.cars.push(car)
  const dt=1/30
  for(let i=0;i<30*560&&!chase.result;i++){
    fixtures.refresh(p)
    fixtures.clock=i*dt
    driver.step(life,car,p,dt,chase.active?21:10)
    Object.assign(p,{x:car.x,z:car.z,yaw:car.yaw,speed:car.speed})
    life.cameraYaw=car.yaw
    life.update(dt,p)
    chase.update(dt,p)
    assert.doesNotMatch(chase.hint,/мост/iu)
    if(i===2){
      assert.ok(chase.active&&dist(chase.car,p)>30)
      assert.match(chase.hint,/Семёновк/u)
    }
    if(i===1800){
      const clone=new Chase(new Life(world),goal)
      assert.equal(clone.restore(chase.snapshot(c=>({...c}))),true)
      assert.equal(clone.ammo,chase.ammo)
      clone.dispose()
    }
  }
  assert.equal(chase.result,'done',chase.reason)
  assert.ok(driver.at>6000&&dist(chase.finish,p)<28)
  assert.ok(shots>0&&shots<=goal.ammo&&car.hp>0)
  assert.match(chase.hint,/Семёновк/u)
  chase.dispose()
})
