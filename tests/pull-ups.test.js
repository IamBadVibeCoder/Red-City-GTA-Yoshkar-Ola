import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {matPoint} from '../src/pull-up.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const bars=world.sites.pullUps
function trial(saved){
  const g=new Run({world,mobile:true,settings:{auto:false,quality:0},sound:{fx(){},speak(){},stopVoice(){}},hint(){}})
  g.load(true,saved||{explore:{hp:72,location:matPoint(bars[0])}})
  return g
}
function tick(g,n){
  for(let i=0;i<n;i++)g.step(1/30,{})
}
function train(g,count){
  assert.equal(g.interaction?.[1],'workout')
  g.action()
  tick(g,53)
  assert.equal(g.player.pullUp.phase,'hang')
  for(let i=1;i<=count;i++){
    g.action()
    assert.equal(g.player.pullUp.phase,'pull')
    tick(g,45)
    assert.equal(g.player.pullUp.count,i)
  }
  g.ride()
  tick(g,22)
  assert.equal(g.player.pullUp,undefined)
}
test('У каждого турника с площадки можно начать подход и сразу отменить его',()=>{
  const g=trial()
  assert.ok(bars.length>=70)
  let failures=[]
  for(const bar of bars){
    const landing=matPoint(bar)
    Object.assign(g.player,landing)
    if(g.interaction?.[2]!==bar){
      failures.push([bar.id,g.interaction?.[1]])
      continue
    }
    assert.ok(!world.blocked(landing.x,landing.z,.368))
    g.action()
    assert.equal(g.canTravel,false)
    g.ride()
    assert.equal(g.player.pullUp,undefined)
    assert.ok(g.canTravel)
  }
  assert.deepEqual(failures,[])
})
test('Сохранение в висе возвращает игрока на землю. Повторная тренировка сохраняет рекорд и не дублирует награду',()=>{
  const g=trial()
  train(g,6)
  assert.equal(g.player.hp,78)
  assert.equal(g.workout.best,6)
  g.action()
  tick(g,53)
  g.action();tick(g,17)
  assert.ok(g.player.pullUp.weight>.9)
  g.save()
  const restored=trial(structuredClone(g.runs))
  assert.equal(restored.player.pullUp,undefined)
  assert.equal(restored.player.y,0)
  assert.equal(restored.workout.best,6)
  train(restored,7)
  assert.equal(restored.workout.best,7)
  assert.equal(restored.player.hp,78)
  restored.day++
  train(restored,6)
  assert.equal(restored.workout.best,7)
  assert.equal(restored.player.hp,84)
})
test('Буфер хранит одно нажатие. Ожидание утомляет хват, а прерванные повторы не учитываются',()=>{
  const g=trial()
  g.action()
  tick(g,51)
  g.action()
  tick(g,26)
  for(let i=0;i<8;i++)g.action()
  tick(g,72)
  assert.equal(g.player.pullUp.count,2)
  assert.equal(g.player.pullUp.phase,'hang')
  g.action()
  tick(g,10)
  g.ride()
  tick(g,38)
  assert.equal(g.workout.best,2)
  g.action()
  tick(g,838)
  assert.equal(g.player.pullUp,undefined)
  assert.equal(g.player.hp,72)
})
test('Во время погони и при опасности занятие недоступно',()=>{
  const g=trial()
  g.remaining=10
  assert.notEqual(g.interaction?.[1],'workout')
  g.remaining=0
  g.action();tick(g,51)
  assert.equal(g.player.pullUp.phase,'hang')
  g.life.report('mission',g.player,2,true)
  tick(g,1)
  assert.equal(g.player.pullUp,undefined)
  assert.notEqual(g.interaction?.[1],'workout')
})
