import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {boatCourse,boatClear,boarding} from '../src/boating.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
function begin(){
  const g=new Run({world,edition:true,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:{location:boarding,money:0}})
  assert.ok(g.startQuest('side_river_smuggle'))
  assert.equal(g.goal.kind,'inspect')
  g.advance()
  assert.equal(g.goal.kind,'river')
  assert.equal(g.interaction?.[1],'pedal')
  g.action()
  assert.ok(g.player.boat?.delivery)
  for(let i=0;i<165;i++)g.step(1/30,{})
  assert.equal(g.player.boat.race.gate,0)
  return g
}
function reload(g){
  g.save()
  g.load(true,structuredClone(g.runs))
}
function back(g){
  for(let i=0;i<420&&g.player.boat;i++)g.step(1/30,{})
  assert.ok(!g.player.boat)
  assert.ok(dist(g.player,boarding)<.01)
  assert.equal(g.money,0)
}
test('Доставка по Кокшаге · семь буёв, сохранения на воде и при возврате',()=>{
  const g=begin()
  let restored=false
  for(let i=0;i<165*30;i++){
    const b=g.player.boat
    if(!b.race)break
    const t=boatCourse[b.race.gate]
    const yaw=Math.atan2(t.x-b.x,b.z-t.z)
    const a=Math.atan2(Math.sin(yaw-b.yaw),Math.cos(yaw-b.yaw))
    g.t+=1/30
    g.go(1/30,{gas:Math.abs(a)>1.16?.14:1,steer:Math.max(-1,Math.min(1,2.52*a-.35*b.yawSpeed))})
    assert.ok(boatClear(world,g.player.x,g.player.z,g.player.yaw))
    if(!restored&&b.race?.gate===3){
      reload(g)
      assert.equal(g.player.boat.race.gate,3)
      restored=true
    }
  }
  assert.ok(restored&&g.player.boat.delivered)
  reload(g)
  back(g)
  assert.equal(g.goal.site,'bruges_pier')
  assert.equal(g.goal.task,'stealth')
  assert.ok(!g.boatBest)
})
test('Доставка по Кокшаге · повтор после истечения времени и отмена в воде',()=>{
  const g=begin()
  g.player.boat.race.seconds=180
  g.step(1/30,{})
  back(g)
  assert.equal(g.goal.kind,'river')
  g.action()
  for(let i=0;i<165;i++)g.step(1/30,{})
  assert.ok(g.player.boat.race)
  g.cancelQuest()
  back(g)
  assert.ok(!g.campaign.questId)
  assert.ok(!g.blues.missions_state.side_river_smuggle)
})
