import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import v from '../src/blues/data.json' with {type:'json'}
import {opening,tower} from '../src/blues/places.js'
import {itinerary} from '../src/blues/routes.js'
import {eligible,BluesCampaign} from '../src/blues/campaign.js'
import {sites} from '../src/blues/network-play.js'
import {flyDrone,launchDrone} from '../src/blues/drone.js'
import {filmLens} from '../src/blues/cinema.js'
import {PerspectiveCamera} from 'three'

const world=new World(data)
const make=(s,free=false)=>{
  const g=new Run({world,mobile:true,edition:true,settings:{quality:1,auto:false},
    hint(t){this.message=t},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(free,s)
  return g
}
const checkpoint=g=>JSON.parse(JSON.stringify(g.runs))
function here(g,q){
  Object.assign(g.player,{x:q.x,z:q.z,yaw:q.yaw||0,ground:q.ground||0})
}
function skip(g){
  for(let n=0;g.dialogue&&!g.dialogue.options;n++){
    assert.ok(n<18)
    g.advance()
  }
}

test('В Руэме можно дойти до фургона, провести осмотр, вернуться от закусочной и возобновить выбор',()=>{
  let g=make()
  assert.equal(g.money,14500)
  assert.equal(g.currentCar,'liftback')
  assert.ok(g.owned[5])
  assert.equal(g.player.x,opening.start.x)
  assert.equal(g.dialogue.id,'d_1_01_01')
  assert.equal(g.victim,null)
  g.advance()
  g=make(checkpoint(g))
  assert.equal(g.dialogue.id,'d_1_01_02')
  skip(g)
  for(let i=0;i<130&&!g.interaction;i++)g.step(1/30,{forward:1,side:0})
  assert.equal(g.interaction?.[1],'mission')
  for(let i=0;i<2;i++){
    const old=g.goal.id
    g.action()
    for(let n=0;n<65&&g.goal?.id===old;n++)g.step(1/30,{forward:0,side:0})
    assert.notEqual(g.goal?.id,old)
  }
  assert.equal(g.goal.kind,'talk')
  here(g,g.goal)
  g.action()
  skip(g)
  here(g,g.goal)
  g.action()
  assert.equal(g.dialogue.options.length,2)
  g=make(checkpoint(g))
  const previous=g.dialogue
  g.advance()
  g.advance(2)
  assert.equal(g.dialogue,previous)
  g.advance(0)
  const cash=g.money
  g=make(checkpoint(g))
  assert.equal(g.blues.choices.m_1_01,'c_1_01_a')
  skip(g)
  assert.equal(g.campaign.mission,2)
  assert.equal(g.money,cash+12000)
  assert.equal(g.blues.news.length,1)
  assert.equal(g.blues.missions_state.m_1_01.count,1)
  assert.equal(make(checkpoint(g)).money,g.money)
})

test('Съёмка не выключает пешеходов и машины, защищает игрока, сохраняет позу и плавное движение камеры',()=>{
  const g=make(),p=g.player
  const camera=new PerspectiveCamera(55,16/9,.06,2000)
  const actor=g.film.actors[0]
  assert.ok(actor&&actor.speaking)
  const cars=g.life.cars.map(n=>[n,n.x,n.z])
  const people=g.life.people.map(n=>[n,n.x,n.z])
  let last
  for(let i=0;i<160;i++){
    g.step(1/60,{forward:1,fire:true})
    filmLens(g,camera)
    const position=camera.position.clone()
    if(last)assert.ok(last.distanceTo(position)<.02)
    last=position
  }
  assert.ok(g.life.time>2.65)
  assert.ok(cars.some(([n,x,z])=>Math.hypot(n.x-x,n.z-z)>.75))
  assert.ok(people.some(([n,x,z])=>Math.hypot(n.x-x,n.z-z)>.55))
  assert.equal(p.x,opening.start.x)
  g.damage(100)
  assert.equal(p.hp,100)
  g.advance()
  assert.equal(g.film.actors[0],actor)
  assert.ok(p.speaking&&!actor.speaking)
  assert.equal(g.life.filming,false)
  skip(g)
  assert.equal(g.film,null)
  g.damage(16)
  assert.equal(p.hp,84)
})

for(const [mode,ending] of v.endings.entries())test('Достижима развязка №'+(mode+1)+' без правок сохранения',()=>{
  let g=make()
  const shots=new Set(),visited=new Set()
  for(let n=0;n<600&&(!g.campaign.done||g.campaign.questId);n++){
    const c=g.campaign,a=c.slot,b=c.state,id=a.id
    if(!c.side&&!c.dialogue&&!g.life.wanted){
      const inter=v.interlude_missions.find(j=>b.interludes_state[j.id].status==='available')
      if(inter&&g.startQuest(inter.id))continue
      if(mode===4&&!b.player.collectibles_found.length&&g.startQuest('side_collectibles_cats'))continue
    }
    const save=c.snapshot(),copy=new BluesCampaign(JSON.parse(JSON.stringify(save)))
    assert.equal(copy.dialogue?.id,c.dialogue?.id)
    assert.equal(copy.goal?.id,c.goal?.id)
    assert.deepEqual(copy.answers,c.answers)
    if(c.answers){
      let i=0
      if(id==='m_5_01'&&[2,3].includes(mode))i=1
      if(id==='m_5_04')i=c.answers.indexOf(a.i===0?(mode===3?3:-1):mode===4?0:mode)
      assert.ok(i>=0)
      g.advance(i)
    }else{
      const q=g.goal
      if(q?.kind==='escape')g.life.dismiss()
      if(q?.kind==='chase')assert.ok(g.chase?.course.length>100)
      if(q&&isFinite(q.x)){
        here(g,q)
        visited.add(q.site)
        if(q.ground===70&&q.kind==='talk'&&mode===0){
          g.save()
          g=make(checkpoint(g))
          assert.equal(g.player.ground,tower.height)
          assert.equal(g.interaction?.[1],'mission')
        }
      }
      if(g.dialogue)shots.add(g.dialogue.id)
      g.advance()
    }
  }
  const b=g.blues
  assert.ok(g.campaign.done)
  assert.equal(b.ending,ending.id)
  assert.ok(eligible(b,ending.trigger_condition))
  assert.ok(shots.size>100&&visited.size>30)
  assert.ok(v.missions.every(m=>b.missions_state[m.id].count===1))
  assert.ok(v.interlude_missions.every(m=>b.interludes_state[m.id].count===1))
  assert.ok(g.campaign.ending)
  assert.equal(g.campaign.goal,null)
  g=make(checkpoint(g))
  const badges=g.blues.achievements_unlocked.slice()
  assert.equal(g.blues.ending,ending.id)
  assert.equal(g.campaign.done,true)
  assert.equal(g.newSeason('crisis'),true)
  assert.equal(g.campaign.mission,1)
  assert.equal(g.money,14500)
  assert.ok(g.garage.sport)
  assert.deepEqual(g.blues.achievements_unlocked,badges)
  assert.equal(g.blues.ending,null)
  assert.equal(g.blues.difficulty,'crisis')
})

test('Все поручения и точки Кассы имеют доступные цели, в том числе выбор пути',()=>{
  const g=make()
  for(const m of [...v.missions,...v.interlude_missions,...v.side_missions_and_activities]){
    const targets=sites.filter(s=>m.robbery_target_ids?.includes(s.id))
    for(const site of targets.length?targets:[null]){
      const route=itinerary(m,site)
      for(const q of route.flatMap(s=>s.paths||[s])){
        if(typeof q==='string'||q.kind==='escape')continue
        assert.ok(Number.isFinite(q.x+q.z+q.radius),m.id)
        if(['talk','inspect'].includes(q.kind)){
          g.campaign.dialogue=null
          g.campaign.goal=q
          here(g,q)
          assert.equal(g.interaction?.[1],'mission',m.id+' '+q.site)
        }
      }
    }
  }
})
test('Свободная игра и история хранят отдельные заказы, отмена не начисляет деньги',()=>{
  let g=make()
  skip(g)
  const prior=g.goal.id
  assert.ok(g.startQuest('side_collectibles_cats'))
  const money=g.money
  g.advance()
  assert.equal(g.money,money+5000)
  assert.ok(g.cancelQuest())
  assert.equal(g.goal.id,prior)
  assert.ok(g.startQuest('side_collectibles_cats'))
  assert.equal(g.goal.cat,'cat_2')
  g=make(checkpoint(g),true)
  assert.equal(g.campaign.questId,undefined)
  assert.equal(g.blues.player.collectibles_found.length,0)
  assert.ok(g.startQuest('side_taxi_night_shift'))
  g=make(checkpoint(g),true)
  assert.equal(g.goal.passengers,1)
  assert.ok(g.cancelQuest())
  assert.equal(g.goal,null)
  g=make(checkpoint(g))
  assert.equal(g.goal.cat,'cat_2')
  assert.equal(g.money,money+5000)
})
test('Физика дрона · прерывание, повторный запуск и восемь ворот с управлением по двум осям',()=>{
  const g=make()
  skip(g)
  assert.ok(g.startQuest('side_fpv_roof_race'))
  here(g,g.goal)
  launchDrone(g)
  for(let i=0;i<180&&g.drone;i++)flyDrone(g,1/30,{side:1,forward:0})
  assert.equal(g.drone,null)
  assert.equal(g.campaign.questId,'side_fpv_roof_race')
  launchDrone(g)
  for(let i=0;i<1200&&g.drone;i++){
    const f=g.drone,target=f.path[f.index]
    const axis=x=>Math.min(1,Math.max(-1,x*.22))
    flyDrone(g,1/30,{side:axis(target.x-f.x),forward:axis(f.z-target.z)})
  }
  assert.equal(g.drone,null)
  assert.equal(g.blues.missions_state.side_fpv_roof_race.count,1)
})

test('Все тридцать дополнительных дел можно запустить, пройти по шагам и закрыть один раз',()=>{
  for(const m of v.side_missions_and_activities){
    const g=make(null,m.id!=='side_collectibles_cats')
    if(!g.free)skip(g)
    g.money=100000
    assert.ok(g.startQuest(m.id),m.id)
    for(let i=0;i<60&&g.campaign.questId;i++){
      if(g.goal?.kind==='escape')g.life.dismiss()
      if(g.goal&&Number.isFinite(g.goal.x))here(g,g.goal)
      g.advance(g.dialogue?.options?0:undefined)
    }
    assert.equal(g.campaign.questId,undefined,m.id)
    assert.equal(g.blues.missions_state[m.id].count,1,m.id)
    assert.ok(Number.isFinite(g.money+g.blues.player.koksha_coin))
  }
})

test('Один вариант остаётся доступен, если условия светлых исходов сорваны',()=>{
  const g=make()
  const b=g.blues
  const mission=v.missions.at(-2)
  b.betrayals_committed.push('betrayed_sveta')
  assert.ok(mission.branching_choices.every(choice=>!eligible(b,choice.requirements)))
  g.campaign.main={id:mission.id,i:itinerary(mission).indexOf('choose'),line:0}
  g.campaign.refresh()
  assert.deepEqual(g.campaign.answers,[2])
  g.advance(0)
  assert.equal(g.blues.ending,v.endings[2].id)
})

test('У ворот видны оба собеседника и в бой вступают те же двое',()=>{
  let g=make()
  skip(g)
  g.advance();g.advance()
  here(g,g.goal)
  g.action()
  skip(g)
  assert.equal(g.creditors.length,2)
  here(g,g.goal)
  g.action()
  g=make(checkpoint(g))
  const pair=g.creditors.slice()
  assert.equal(pair.length,2)
  g.advance(1)
  assert.equal(g.creditors[0],pair[0])
  skip(g)
  assert.ok(g.goal.collectors)
  g.step(1/30,{side:0,forward:0})
  assert.equal(g.enemies.length,2)
  assert.ok(pair.every(n=>g.enemies.includes(n)))
})
