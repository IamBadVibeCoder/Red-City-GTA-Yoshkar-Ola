import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Life } from '../src/life/index.js'
import { Chase } from '../src/life/chase.js'
import { chaseJobs } from '../src/life/chase-jobs.js'
import { World } from '../src/geo/index.js'
import { hurtCar } from '../src/vehicles/damage.js'
import { chaseDrive } from '../tools/vehicles-chase.mjs'

function trial(mode) {
  const world=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],
    roads:[{type:'primary',width:10,p:[0,300,0,0,0,-300]}]})
  const life=new Life(world)
  life.refreshAt=Infinity
  const car={x:1.9,z:41,yaw:0,driven:true,hp:100,variant:0,speed:0}
  const player={...car,car}
  life.cars.push(car)
  const chase=new Chase(life,{kind:'chase',mode,x:0,z:0,route:[{x:0,z:-242}],variant:1})
  function drive(t,move) {
    for(let i=0;i<Math.round(t*30);i++) {
      if(move)move(chase.car)
      life.update(1/30,player)
      if(chase.update(1/30,player))break
    }
    return chase.result
  }
  return {chase,drive,life,player,car}
}

test('A tail starts only in a vehicle and breaks after prolonged exposure or loss of contact',()=>{
  const {chase,drive,life,player,car}=trial('tail')
  player.car=null
  drive(3)
  assert.ok(!chase.active)
  assert.equal(chase.target,chase.car)
  const z=chase.car.z
  player.car=car
  drive(1)
  assert.ok(chase.active&&chase.car.z<z)
  assert.equal(drive(7,c=>{player.z=car.z=c.z+7}),'lost')
  assert.match(chase.reason,/заметили/)
  chase.dispose()
  chase.dispose()
  assert.deepEqual(life.cars,[car])
  const away=trial('tail')
  assert.equal(away.drive(40),'lost')
  assert.match(away.chase.reason,/скрылась/)
})

test('Damage, a sustained roadblock or pressure on the horn can end an interception',()=>{
  const a=trial('intercept')
  a.drive(.3)
  hurtCar(a.chase.car,1.9,1,50)
  a.car.z=a.player.z=25
  assert.equal(a.drive(2),'done')
  a.chase.dispose()
  assert.ok(a.life.cars.includes(a.chase.car))
  assert.ok(a.chase.car.parked&&!a.chase.car.chase)
  const b=trial('intercept')
  b.drive(.3)
  b.car.z=b.player.z=-7
  assert.equal(b.drive(4),'done')
  const h=trial('intercept')
  h.drive(.3)
  const close=c=>{
    h.player.z=h.car.z=c.z+9
    h.life.report('horn',h.player,0)
  }
  assert.equal(h.drive(1,close),undefined)
  assert.equal(h.chase.honks,1)
  assert.equal(h.drive(10,close),'done')
  assert.ok(h.chase.yielded)
  assert.equal(h.life.wanted,0)
})

test('A quick change of car preserves a chase and horn use alone never raises an alarm',()=>{
  for(const mode of ['tail','intercept','escape']) {
    const {life,player,car,chase,drive}=trial(mode)
    drive(.3)
    const target=chase.car
    life.report('horn',player,0)
    player.car=null
    car.driven=false
    car.parked=true
    player.x+=3
    drive(1.3)
    const replacement=player.car={...car,parked:false,driven:true,x:player.x}
    life.cars.push(replacement)
    drive(.3)
    assert.equal(chase.out,0)
    assert.equal(chase.car,target)
    assert.equal(chase.active,true)
    assert.equal(life.wanted,0)
    assert.equal(life.pending,null)
  }
})

test('Escape switches the route marker to safety, and abandoning the car or an invalid path fails cleanly',()=>{
  const {chase,player,drive,life}=trial('escape')
  drive(.2)
  assert.equal(chase.target.z,-242)
  player.car=null
  assert.equal(drive(12),'lost')
  assert.match(chase.reason,/машина/)
  chase.dispose()
  const invalid=new Chase(life,{x:0,z:0,mode:'tail',route:[]})
  assert.equal(invalid.update(.02,player),'lost')
  assert.ok(invalid.reason)
})

test('The five real mission routes are drivable with both controllers, rain and all street fixtures',()=>{
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  for(const [id,goal] of Object.entries(chaseJobs)) {
    const run=chaseDrive(world,goal,{quality:0,traffic:false,rain:1})
    assert.equal(run.result,'done',id+' '+JSON.stringify(run))
    assert.equal(run.blocked,0)
    assert.ok(run.hp>0)
    if(goal.mode==='tail')assert.ok(run.length-run.progress<94)
  }
})
