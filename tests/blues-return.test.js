import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {BluesCampaign} from '../src/blues/campaign.js'
import data from '../public/data/world.json' with {type:'json'}
import v from '../src/blues/data.json' with {type:'json'}

const world=new World(data)
const parcel='side_pvz_express'
const job=id=>v.side_missions_and_activities.find(j=>j.id===id)
const title=v.missions.find(m=>m.id==='m_1_02').title
const saved=g=>JSON.parse(JSON.stringify(g.runs))
function move(g){
  const {x,z,yaw=0,ground=0}=g.goal
  Object.assign(g.player,{x,z,yaw,ground,speed:0})
}
function drive(g){
  move(g)
  Object.assign(g.car,{x:g.goal.x,z:g.goal.z,driven:true,parked:false,speed:0})
  g.player.car=g.car
}
function load(s){
  const g=new Run({world,mobile:true,edition:true,settings:{quality:0,auto:false},
    hint(t){this.message=t},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,s)
  return g
}
function afterRuem(){
  const g=load()
  for(let n=0;n<32&&g.campaign.main.id==='m_1_01';n++){
    if(g.goal)move(g)
    g.advance(g.dialogue?.options?0:undefined)
  }
  assert.equal(g.goal.id,'m_1_02-g0')
  assert.equal(g.campaign.mainTitle,title)
  return g
}
function resumed(g,checkpoint,cash,id='m_1_02-g0'){
  assert.equal(g.campaign.questId,undefined)
  assert.equal(g.campaign.missionTitle,title)
  assert.equal(g.goal.id,id)
  assert.equal(g.target,g.goal)
  assert.deepEqual(g.checkpoint,checkpoint)
  assert.equal(g.blues.choices.m_1_01,'c_1_01_a')
  assert.equal(g.blues.missions_state.m_1_01.count,1)
  assert.equal(g.money,cash)
  const n=g.blues.network
  assert.equal(n.job,null)
  assert.equal(n.loud,false)
  assert.equal(n.raidTarget,null)
}

test('Одинаковые адреса у двух заданий · после доставки возвращаются сюжетный GPS и точка повтора',()=>{
  let g=afterRuem()
  const {checkpoint,money,goal}=g
  assert.ok(g.startQuest(parcel))
  assert.equal(g.campaign.mainTitle,title)
  assert.notEqual(g.campaign.missionTitle,title)
  assert.deepEqual([g.goal.x,g.goal.z],[goal.x,goal.z])
  assert.ok(!g.startQuest(parcel))
  move(g)
  g.advance() // successful label matching
  g=load(saved(g))
  assert.equal(g.goal.id,parcel+'-g1')
  assert.notDeepEqual(g.checkpoint,checkpoint)
  for(const stop of [1,2]){
    assert.equal(g.goal.id,parcel+'-g'+stop)
    drive(g)
    g.pin={x:123,z:321,label:'Вручную'}
    g.step(1/30,{gas:0,steer:0})
  }
  const cash=money+job(parcel).tiers[0].payout_rub
  assert.match(g.message,/\+.*₽ · Снова в сюжете$/)
  resumed(g,checkpoint,cash)
  for(let n=0;n<2;n++){
    g=load(saved(g))
    assert.ok(!g.cancelQuest())
    assert.equal(g.blues.missions_state[parcel].count,1)
    resumed(g,checkpoint,cash)
    g.save()
  }
})

test('Возврат в середину миссии · гонка не возвращает взнос, следующая реплика не повторяет начало',()=>{
  let g=afterRuem()
  move(g)
  g.action()
  assert.equal(g.dialogue.id,'d_1_02_01')
  const race='side_race_north_arc'
  assert.ok(!g.startQuest(race))
  for(let i=0;i<8&&g.dialogue;i++)g.advance()
  const {checkpoint,money}=g
  assert.equal(g.goal.id,'m_1_02-g2')
  assert.ok(g.startQuest(race))
  move(g)
  g.advance()
  g.pin={x:123,z:321,label:'Вручную'}
  g.save()
  g=load(saved(g))
  assert.ok(g.goal.sprint)
  assert.ok(g.cancelQuest())
  assert.ok(!g.cancelQuest())
  const cash=money-job(race).entry_fee
  resumed(g,checkpoint,cash,'m_1_02-g2')
  g=load(saved(g))
  resumed(g,checkpoint,cash,'m_1_02-g2')
  move(g)
  g.advance()
  assert.equal(g.dialogue.id,'d_1_02_04')
  assert.equal(load(saved(g)).dialogue.id,g.dialogue.id)
})

test('План налёта переживает загрузку, после отмены служебные признаки не переходят в новое дело',()=>{
  let g=afterRuem()
  const {checkpoint,money}=g
  assert.ok(g.startQuest('side_rob_convenience'))
  const address=g.blues.network.raidTarget
  assert.ok(address)
  g.advance()
  assert.ok(!g.cancelQuest())
  g.advance(1)
  g=load(saved(g))
  assert.equal(g.blues.network.raidTarget,address)
  assert.equal(g.blues.network.loud,true)
  assert.ok(g.cancelQuest())
  resumed(g,checkpoint,money)
  const old=saved(g)
  Object.assign(old.story.campaign.state.network,{job:'side_rob_convenience',raidTarget:address,loud:true})
  g=load(old)
  resumed(g,checkpoint,money)
  assert.ok(g.startQuest(parcel))
  assert.equal(g.blues.network.loud,false)
  assert.ok(!g.blues.network.raidTarget)
})

test('Активная побочная погоня · отмена после загрузки убирает машину преследования и не даёт денег',()=>{
  let g=afterRuem()
  const {checkpoint,money}=g
  assert.ok(g.startQuest('side_rob_cit_convoy'))
  drive(g)
  g.chase.update(1/30,g.player)
  assert.ok(g.chase.active)
  g.save()
  g=load(saved(g))
  const chase=g.chase,unit=chase.car
  assert.ok(chase.active&&g.life.cars.includes(unit))
  assert.ok(g.cancelQuest())
  assert.ok(chase.disposed&&!g.chase&&!g.life.pursuit)
  assert.ok(!g.life.cars.includes(unit))
  resumed(g,checkpoint,money)
  g=load(saved(g))
  assert.ok(!g.chase&&!g.life.pursuit)
  resumed(g,checkpoint,money)
})

test('В свободной игре основная миссия отсутствует, заголовок эпилога не раскрывает концовку',()=>{
  assert.equal(new BluesCampaign(undefined,true).mainTitle,'')
  const snapshot=new BluesCampaign().snapshot()
  snapshot.main={id:'m_5_05',i:0,line:0}
  assert.equal(new BluesCampaign(snapshot).mainTitle,'Эпилог')
  snapshot.main=null
  assert.equal(new BluesCampaign(snapshot).mainTitle,'')
})

test('Снять ручную метку можно без отмены дела, прерывания поездки и продвижения истории',()=>{
  let g=afterRuem()
  const main=g.goal.id,money=g.money
  const mark=()=>{g.pin={x:780,z:46,label:'Моя метка'};g.plan();g.save()}
  mark()
  g=load(saved(g))
  assert.equal(g.target,g.pin)
  assert.ok(g.trackGoal())
  assert.equal(g.target,g.guidance)
  assert.equal(g.routeTo,g.guidance)
  assert.equal(g.goal.id,main)
  assert.ok(g.startQuest(parcel))
  const step=g.goal.id
  mark()
  g=load(saved(g))
  for(const key of ['hire','room']){
    g[key]={}
    assert.equal(g.trackGoal(),false)
    assert.equal(g.cancelQuest(),false)
    assert.equal(g.target,g.pin)
    g[key]=null
  }
  g.player.passenger={}
  assert.equal(g.trackGoal(),false)
  assert.equal(g.cancelQuest(),false)
  g.player.passenger=null
  assert.ok(g.trackGoal())
  assert.equal(g.campaign.questId,parcel)
  assert.equal(g.goal.id,step)
  assert.equal(g.target,g.guidance)
  g=load(saved(g))
  assert.equal(g.pin,null)
  assert.equal(g.goal.id,step)
  assert.ok(g.cancelQuest())
  assert.equal(g.goal.id,main)
  assert.equal(g.money,money)
})
