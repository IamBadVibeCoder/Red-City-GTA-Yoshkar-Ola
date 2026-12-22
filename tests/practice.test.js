import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import {practiceEntry,trackPose,practiceStops,courseStatus,coursePrize} from '../src/geo/training.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {trainingLabel,practiceInput,resumeLesson} from '../src/practice.js'
import {digitalPilot} from '../tools/course-driver.js'
import {lessons} from '../src/story/instructor.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const entries=directory(w)
function game(saved=null){
  const messages=[],clips=[]
  const g=new Run({world:w,mobile:true,settings:{quality:0,auto:false,aim:true},hint:t=>messages.push(t),
    sound:{fx(){},speak(a){clips.push(a.id)},stopVoice(){}}})
  g.load(true,saved)
  return {g,messages,clips}
}
function start(){
  const s=game(),{g}=s
  const row=search(entries,'автодром',g.player)[0]
  assert.equal(row.label,practiceEntry.label)
  assert.ok(g.travel(targetFor(w,row,g.player)))
  g.step(1/30,{})
  assert.equal(g.interaction?.[1],'autodrome')
  assert.ok(g.action())
  assert.equal(g.player.car,g.car)
  assert.equal(g.practice.index,0)
  return s
}

test('В автошколе открывается дверь, на площадке начинается заезд. Инструктор и разметка доступны с нуля',()=>{
  const {g,clips}=start()
  assert.equal(g.canTravel,false)
  assert.equal([...g.fixtures.objects.values()].filter(o=>o.kind==='cone'&&o.hp>0).length,16)
  assert.equal(clips[0],'track-start')
  assert.match(trainingLabel(g)[0],/Левее/)
  for(const a of lessons)assert.ok(readFileSync('public/'+a.voice).length>6000)
  g.player.car=null
  g.step(1/30,{})
  assert.ok(!g.practice)
  assert.ok(g.canTravel)
  g.travel(targetFor(w,{point:w.doors[2253],door:w.doors[2253]},g.player))
  assert.equal(g.interaction?.[2].id,2253)
  g.life.wanted=2
  assert.ok(!g.travel(practiceEntry.point))
})

test('Сбитый на малой скорости конус падает без урона и розыска, штраф сохраняется, этап повторяется',()=>{
  const {g}=start()
  const c=g.player.car
  for(let i=0;i<120;i++)g.step(1/30,{gas:1})
  assert.ok(g.practice.cones>=1)
  assert.ok(!g.life.pending&&!g.life.wanted)
  assert.equal(c.hp,100)
  assert.ok(g.practice.index===0,'Центральная линия не сдаёт змейку')
  assert.ok(c.speed<4.94)
  for(let i=0;i<120;i++)g.step(1/30,{handbrake:true})
  const {time,cones}=g.practice
  g.save()
  const copy=game(JSON.parse(JSON.stringify(g.runs))).g
  assert.equal(copy.practice.cones,cones)
  assert.equal(copy.practice.time,time)
  assert.equal(copy.practice.car,copy.player.car)
  assert.equal([...copy.fixtures.objects.values()].filter(o=>o.kind==='cone'&&o.hp<=0).length,cones)
  assert.ok(!resumeLesson(copy,{...copy.practice,index:-1}))
  for(let i=0;i<72;i++)copy.step(1/30,{handbrake:true})
  assert.equal(copy.interaction?.[1],'lesson-retry')
  assert.ok(copy.action())
  assert.equal(copy.practice.retries,1)
  assert.ok(copy.practice.time>=time)
  assert.equal(copy.practice.cones,cones)
  assert.equal([...copy.fixtures.objects.values()].filter(o=>o.kind==='cone'&&o.hp<=0).length,0)
  copy.life.report('mission',copy.player,1,true)
  copy.step(1/30,{})
  assert.ok(!copy.practice)
  const keys={gas:1}
  assert.equal(practiceInput(copy,keys),keys)
})

test('Экзамен пройден дискретными командами стика и педалей, без изменения координат или углов',()=>{
  const {g,clips}=start()
  const funds=g.money
  assert.match(courseStatus(g),/раз в день/)
  const s={i:0,stage:0}
  const dt=1/30,order=new Set()
  let input
  for(let i=0;i<4900&&g.practice;i++){
    order.add(g.practice.index)
    if(i%3===0)input=digitalPilot(g.player.car,s,true)
    g.step(dt,input)
  }
  assert.equal(order.size,practiceStops.length)
  assert.ok(g.practiceBest>80&&g.practiceBest<160)
  assert.equal(g.practice,null)
  assert.equal(g.player.car.hp,100)
  assert.ok(dist(g.player,trackPose(43,26))<.5)
  assert.equal(clips.at(-1),'track-clean')
  assert.equal(g.runs.explore.practiceBest,g.practiceBest)
  assert.equal(g.runs.explore.practice,null)
  assert.equal(g.money,funds+coursePrize)
  const copy=game(JSON.parse(JSON.stringify(g.runs))).g
  assert.match(courseStatus(copy),/Рекорд .*Премия за сегодня получена/)
  assert.equal(copy.money,g.money)
  copy.day++
  assert.match(courseStatus(copy),/раз в день/)
})

test('Приз ограничен одним за день и только за заезд без штрафов',()=>{
  const {g}=start()
  const funds=g.money
  function finish(cones,retries){
    const c=g.player.car
    Object.assign(c,practiceStops[13],{speed:0,slide:0})
    g.practice={car:c,time:152,index:13,cones,retries,reverse:4,overhead:1,idle:0}
    g.step(1/30,{})
    assert.ok(!g.practice)
  }
  finish(1,0);finish(0,1)
  assert.equal(g.money,funds)
  assert.equal(g.practiceBest,157)
  finish(0,0);finish(0,0)
  assert.equal(g.money,funds+coursePrize)
  g.day++
  finish(0,0)
  assert.equal(g.money,funds+2*coursePrize)
})
