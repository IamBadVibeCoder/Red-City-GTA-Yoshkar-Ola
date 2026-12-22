import test from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {blankScooter} from '../src/life/scooter-motion.js'
import {headless} from '../tools/journey/controls.js'
import {footSpeed} from '../src/pace.js'

const world=new World(data)
// Straight, level 100 m of Leninsky Prospekt.
const start={x:-418.33,z:235.60,yaw:1.9287,ground:0}
function setup(mobile){
  const g=new Run({world,mobile,edition:true,settings:{quality:1,auto:false},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{})
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.cars.length=g.life.people.length=g.life.scooters.length=0
  Object.assign(g.player,start)
  g.cameraYaw=start.yaw;g.fixtures.refresh(g.player)
  return g
}
function ride(g,model){
  const s=blankScooter(g.player,1167,model)
  g.life.scooters.push(s);g.rideBike(s)
  assert.equal(g.player.scooter,s)
  assert.equal(s.rental,model==='go')
}
function timed(mode,fps,mobile){
  const g=setup(mobile),p=g.player
  if(mode!=='run'&&mode!=='jog')ride(g,mode)
  if(mobile)g.input.stick.y=-1
  else{
    g.input.keys.add('KeyW')
    if(mode==='run')g.input.keys.add('ShiftLeft')
  }
  for(let i=1;i<=42*fps;i++){
    g.step(1/fps,g.input.read())
    if(Math.hypot(p.x-start.x,p.z-start.z)>=100)return i/fps
  }
  assert.fail('Failed to finish '+mode)
}
test('100 м с места на Ленинском различаются по времени с клавиатурой и сенсорным стиком',()=>{
  assert.ok(Math.abs(timed('jog',30,false)-32.26)<.15)
  for(const [mode,expected] of [['run',17.70],['go',12.65],['city',15.8],['trail',14]]){
    const touch=timed(mode,30,true),keys=timed(mode,60,false)
    assert.ok(Math.abs(touch-expected)<.32,mode+' '+touch)
    assert.ok(Math.abs(touch-keys)<.15,mode+' '+keys+' / '+touch)
  }
})
test('Стик плавно переходит от шага к бегу без рывка на границе спринта',()=>{
  const g=setup(true)
  let previous=0
  for(let i=0;i<=100;i++){
    g.input.stick.y=-i/100
    const keys=g.input.read(),speed=footSpeed(keys,false,false)*keys.forward
    assert.ok(speed>=previous&&speed-previous<.15)
    if(i===50)assert.ok(speed>=1.5&&speed<=1.6)
    previous=speed
  }
  assert.equal(previous,5.65)
  g.input.keys.add('KeyD')
  g.go(1/30,g.input.read())
  assert.ok(Math.abs(g.player.speed-5.65)<.001)
})
test('Стик, газ и тормоз двухколёсного транспорта не мешают рулению и отпусканию',()=>{
  for(const mode of ['go','city','classic']){
    const g=setup(true),input=g.input
    input.stick.y=-1
    ride(g,mode)
    assert.equal(input.read().gas,0)
    input.stick.y=-.15;input.stick.x=.95
    assert.equal(input.read().gas,0)
    assert.equal(input.read().steer,.95)
    input.stick.x=0;input.stick.y=-.58
    const partial=input.read().gas
    assert.ok(partial>.5&&partial<.65)
    input.stick.y=-1
    assert.equal(input.read().gas,1)
    input.holds.set(7,'brake')
    assert.equal(input.read().gas,-1)
    input.holds.set(8,'gas')
    assert.equal(input.read().gas,-1)
    input.holds.delete(7)
    input.stick.y=.7
    assert.equal(input.read().gas,1)
    input.holds.clear()
    assert.equal(input.read().gas,-1)
    input.clear()
    assert.equal(input.read().gas,0)
    g.settings.steering=1;input.stick.y=-1
    assert.equal(input.read().gas,0)
  }
})
