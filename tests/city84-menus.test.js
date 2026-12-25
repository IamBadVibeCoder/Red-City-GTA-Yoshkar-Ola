import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {quotation,requestCab,boardCab} from '../src/hire.js'
import data from '../public/data/world.json' with {type:'json'}
import stops from '../src/cab-stops.json' with {type:'json'}

function frameFixture(){
  const steps=[]
  const game=Object.assign(Object.create(Run.prototype),{
    suspended:new Set(),net:{connected:true},ui:{},aiming:true,
    input:{read(){return {fire:true,forward:1,gas:1}},arms:{open:false}},
    step(dt,keys){steps.push({dt,keys})}
  })
  return {game,steps}
}

test('Online menus let the world run without reading held fire, aim, movement or throttle',()=>{
  const {game,steps}=frameFixture()
  for(const menu of ['pause','map','phone','app','cab','bag','settings','jobs']){
    game.menu=menu
    game.advanceFrame(.025)
    assert.equal(game.paused,false)
    assert.equal(game.aiming,false)
    assert.deepEqual(steps.pop(),{dt:.025,keys:{}})
  }
  game.menu=null
  game.advanceFrame(.025)
  assert.equal(steps.pop().keys.fire,true)
  game.input.arms.open=true
  game.advanceFrame(.025)
  assert.equal(steps.pop().dt,.025)
})

test('A chat or scoreboard over the menu keeps input blocked until both layers close',()=>{
  const {game,steps}=frameFixture()
  game.menu='pause'
  game.onlinePanel=true
  game.advanceFrame(.01)
  game.menu=null
  assert.equal(game.menu,'net-ui')
  game.advanceFrame(.01)
  game.menu='pause'
  game.onlinePanel=false
  assert.equal(game.menu,'pause')
  game.advanceFrame(.01)
  assert.deepEqual(steps.map(s=>s.keys),[{},{},{}])
})

test('Real suspensions and the respawn screen still block simulation in an online menu',()=>{
  const {game,steps}=frameFixture()
  game.menu='map'
  for(const reason of ['net-offline','context','background','portrait','another-tab']){
    game.suspended.add(reason)
    game.advanceFrame(.025)
    game.suspended.delete(reason)
  }
  game.net.dead=true
  game.advanceFrame(.025)
  assert.equal(steps.length,0)
  game.net.dead=false
  game.advanceFrame(.025)
  assert.equal(steps.length,1)
})

test('Solo pause, passenger phone and solo weapon wheel preserve their own clocks',()=>{
  const {game,steps}=frameFixture()
  game.net=null
  for(const menu of ['pause','map','phone']){
    game.menu=menu
    game.advanceFrame(.025)
  }
  assert.equal(steps.length,0)
  game.phoneOnRide=true
  game.advanceFrame(.025)
  assert.deepEqual(steps.pop(),{dt:.025,keys:{}})
  game.phoneOnRide=false
  game.menu=null
  game.input.arms.open=true
  game.advanceFrame(.025)
  assert.equal(steps.pop().dt,.025*.18)
})

test('An online taxi arrives and drives its passenger while the player browses menus',()=>{
  const world=new World(data)
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.net={connected:true,targets:[],damage(){}}
  g.load(true,null)
  g.ui={}
  g.input={clear(){},read(){assert.fail('read controls under a menu')},arms:{open:false}}
  const q=quotation(g,stops.find(s=>s.name==='Патриаршая площадь'))
  assert.ok(requestCab(g,q))
  g.menu='map'
  for(let i=0;g.hire.approach&&i<240;i++)g.advanceFrame(1/30)
  assert.equal(g.hire.approach,0)
  g.menu=null
  const c=g.hire.car
  Object.assign(g.player,{x:c.x+1.6*Math.cos(c.yaw),z:c.z+1.6*Math.sin(c.yaw)})
  assert.ok(boardCab(g))
  const from={x:c.x,z:c.z},paid=g.money
  for(const menu of ['pause','map','phone']){
    g.menu=menu
    for(let i=0;i<50;i++)g.advanceFrame(1/30)
  }
  assert.ok(dist(g.player,from)>4)
  assert.equal(g.player.passenger,c)
  assert.equal(g.money,paid)
})
