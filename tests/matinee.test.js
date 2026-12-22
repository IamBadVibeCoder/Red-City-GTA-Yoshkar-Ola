import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {moviePrice,movieLens} from '../src/matinee.js'
import {PerspectiveCamera,Vector3} from 'three'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data),door=world.doors[2166]
const movie=door.tenants.find(t=>t.type==='cinema')
const make=saved=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{explore:{hp:30}})
  g.enter(door,movie)
  Object.assign(g.player,g.room.counter)
  return g
}
test('Пауза, прерывание и повторный вход сохраняют место, стоимость и один билет до конца сеанса',()=>{
  const g=make(),p=g.player
  g.transaction()
  assert.ok(g.cinema)
  assert.equal(g.money,1860)
  assert.equal(g.interaction,null)
  for(let i=0;i<151;i++)g.step(1/30,{gas:1,forward:1})
  assert.equal(p.x,g.room.screen.seat.x)
  assert.equal(p.z,g.room.screen.seat.z)
  g.transaction(true)
  assert.ok(!g.raid)
  g.action()
  assert.equal(p.hp,30)
  assert.equal(p.seated,0)
  assert.equal(p.x,g.room.counter.x)
  assert.equal(g.interaction[1],'counter')
  assert.equal(moviePrice(g),0)
  g.transaction()
  assert.equal(g.money,1860)
  g.step(.1,{})
  g.save()
  const back=make(structuredClone(g.runs))
  assert.equal(moviePrice(back),0)
  back.transaction()
  assert.equal(back.room.screen.remaining,36)
  const time=back.minutes
  for(let i=0;i<1080;i++)back.step(1/30,{})
  assert.equal(back.cinema,null)
  assert.equal(back.money,1860)
  assert.equal(back.minutes,time)
  assert.equal(back.player.hp,42)
  assert.equal(back.room.screen.playing,false)
  assert.equal(moviePrice(back),340)
  back.leave()
  assert.ok(!back.room)
})
test('Сеанс недоступен при погоне, срочном рейсе и нехватке денег',()=>{
  const g=make()
  for(const [object,k,limit] of [[g,'remaining',56],[g,'passengers',1],[g.life,'wanted',2],[g,'money',339]]){
    const was=object[k]
    object[k]=limit
    const cash=g.money
    g.transaction()
    assert.equal(g.money,cash)
    assert.ok(!g.cinema)
    object[k]=was
  }
})
test('Видны все углы киноэкрана на мониторе и телефоне',()=>{
  const g=make()
  g.transaction()
  const s=g.room.screen
  for(const ratio of [4/3,568/320,812/375,21/9]){
    const cam=new PerspectiveCamera(65,ratio,.05,60)
    movieLens(g,cam)
    cam.updateProjectionMatrix();cam.updateMatrixWorld()
    for(const x of [-2.98,2.98])for(const y of [-1.5285,1.5285]){
      const q=new Vector3(x,s.target.y+y,s.target.z).project(cam)
      assert.ok(Math.max(Math.abs(q.x),Math.abs(q.y))<1)
    }
  }
})
