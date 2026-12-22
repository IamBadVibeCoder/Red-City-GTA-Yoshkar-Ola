import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Input} from '../src/input.js'
import {canSelect,hasWeapon} from '../src/arms-picker.js'
import {indoorPads,paintActions} from '../src/touch-actions.js'
import {restoreArms,weapons} from '../src/activities.js'
import {demand,sightPerson} from '../src/hold-up.js'
import {Run} from '../src/run.js'
import {venue} from '../src/indoors/venues.js'

function node(){
  return {dataset:{},classList:{add(){},remove(){},toggle(){}},outerHTML:'<svg/>',
    appendChild(){},setAttribute(name,value){this[name]=value},closest(){return this.dataset.pad?this:null},
    querySelector(selector){return this[selector]??={}},querySelectorAll(){return weapons.map(node)}}
}
function room(t,owned=weapons.map(()=>true)){
  const events={}
  globalThis.window={addEventListener(){}}
  globalThis.document={createElement:node,createElementNS:node,querySelectorAll:()=>[],
    addEventListener(name,fn){events[name]=fn}}
  globalThis.innerWidth=844
  t.after(()=>{delete globalThis.window;delete globalThis.document;delete globalThis.innerWidth})
  const tenant={type:'bank'},door={id:1}
  const g=Object.assign(Object.create(Run.prototype),{started:true,mobile:true,ui:{root:node()},canvas:node(),life:{alarmAt(){return true}},
    player:{x:0,z:0,hp:100,ground:0},settings:{aim:true,sensitivity:1},t:4,cameraYaw:0,pitch:.03,
    tenant,door,events,room:{door,shop:venue(tenant),clerk:{x:0,z:-3,variant:1},react(){this.alarm=true}},
    robbed:{},save(){},line(){},hint(){}})
  restoreArms(g,{owned})
  g.input=new Input(g)
  return g
}
const pads=g=>{const out=[];indoorPads(out,g);return out}
const key=code=>({code,target:{matches:()=>false},preventDefault(){}})
function pointer(g,pad,id=1,button=0){
  const target=pad?node():g.canvas
  if(pad)target.dataset.pad=pad
  const e={pointerId:id,clientX:240,clientY:120,button,pointerType:pad?'touch':'mouse',target,preventDefault(){}}
  g.input.down(e)
  return {up(type='pointerup'){g.input.up({...e,type,buttons:0})},
    move(dx,dy){g.input.move({...e,buttons:1,clientX:240+dx,clientY:120+dy})}}
}

test('Кулаки доступны без снаряжения, оружие для ограбления и драки проверяется раздельно',t=>{
  const g=room(t,[true])
  assert.deepEqual(pads(g),['fire','aim'])
  assert.equal(hasWeapon(g),false)
  g.owned.fill(true)
  const slots=()=>weapons.flatMap((_,i)=>canSelect(g,i)?[i]:[])
  assert.deepEqual(slots(),[0,1,2,3,4,5,6,7,8])
  g.room.shop={loot:0}
  assert.deepEqual(slots(),[0,4,5])
  g.owned[4]=g.owned[5]=false
  assert.equal(hasWeapon(g),false)
  g.room.home={}
  assert.deepEqual(pads(g),[])
  assert.deepEqual(slots(),[])
  g.input.keys.add('Aim')
  g.input.keys.add('ControlRight')
  const keys=g.input.read()
  assert.ok(!keys.fire&&!keys.guard&&!g.aiming)
})

test('Телефон различает короткий удар и удержание блока, нож, биту и гаечный ключ',t=>{
  const g=room(t)
  const controls=Object.fromEntries(['fire','aim','car','jump','cover','cycle','gas','brake','handbrake'].map(k=>[k,node()]))
  for(const [id,blues,glyph,label] of [[0,false,'fist','кулаком'],[4,false,'knife','ножом'],
    [5,false,'bat','битой'],[5,true,'wrench','гаечным ключом']]){
    g.weapon=id;g.blues=blues
    paintActions(controls,g)
    assert.equal(controls.fire.dataset.glyph,glyph)
    assert.equal(controls.fire['aria-label'],'Удар '+label)
    assert.equal(controls.aim.dataset.glyph,'shield')
    assert.deepEqual(pads(g),['fire','aim','cycle'])
    pointer(g,'fire').up()
    assert.equal(g.input.read().fire,true)
    assert.equal(g.input.read().fire,false)
    const block=pointer(g,'aim')
    assert.equal(g.input.read().guard,true)
    assert.ok(!g.aiming&&!g.lockAim)
    block.up('pointercancel')
    assert.equal(g.input.read().guard,false)
  }
})

test('ЛКМ и Ctrl бьют в зале, ПКМ блокирует, осмотр мышью или смена зала не наносят удар',t=>{
  const g=room(t)
  g.mobile=false
  g.events.keydown(key('ControlRight'))
  g.events.keyup(key('ControlRight'))
  assert.equal(g.input.read().fire,true)
  const drag=pointer(g)
  for(let i=1;i<=8;i++)drag.move(i,0)
  drag.up()
  assert.equal(g.input.read().fire,false)
  const exit=pointer(g)
  g.room={...g.room}
  exit.up()
  assert.equal(g.input.read().fire,false)
  pointer(g).up()
  assert.equal(g.input.read().fire,true)
  assert.equal(g.input.read().fire,false)
  document.pointerLockElement=g.canvas
  g.events.mousedown({button:2})
  assert.equal(g.input.read().guard,true)
  g.events.mouseup({button:2})
  g.events.mousedown({button:0})
  assert.equal(g.input.read().fire,true)
  g.events.mouseup({button:0})
  const keys=g.input.read()
  assert.ok(!keys.fire&&!keys.guard)
})

test('Свайп, Tab, цифры и колёсико работают в зале без кассы, граната недоступна',t=>{
  const g=room(t)
  g.blues=true
  g.room.shop={loot:0}
  const swipe=pointer(g,'cycle')
  swipe.move(0,59)
  assert.equal(g.input.arms.title.textContent,'Гаечный ключ')
  swipe.up()
  assert.equal(g.weapon,5)
  g.events.keydown(key('Digit5'))
  assert.equal(g.weapon,4)
  g.events.wheel({deltaY:-10})
  assert.equal(g.weapon,0)
  g.events.keydown(key('KeyQ'))
  assert.equal(g.weapon,4)
  g.events.keydown(key('Tab'))
  g.events.keydown(key('Digit0'))
  assert.equal(g.input.arms.count.textContent,'Только на улице')
  g.events.keyup(key('Tab'))
  assert.equal(g.weapon,4)
  g.events.keydown(key('Tab'))
  g.events.wheel({deltaY:-1})
  g.events.keyup(key('Tab'))
  assert.equal(g.weapon,0)
})

test('После тревоги доступны пистолет и ближнее оружие, кинопоказ выключает управление боем',t=>{
  const g=room(t)
  g.room.alarm=true
  g.room.brawl={}
  assert.deepEqual(pads(g),['fire','aim','cycle'])
  g.events.keydown(key('Digit2'))
  assert.equal(g.weapon,1)
  g.events.keydown(key('Digit0'))
  assert.equal(g.weapon,1)
  g.events.keydown(key('Digit5'))
  assert.equal(g.weapon,4)
  const block=pointer(g,'aim')
  assert.equal(g.input.read().guard,true)
  g.cinema={}
  assert.equal(g.input.read().guard,false)
  assert.deepEqual(pads(g),[])
  block.up()
})

test('Огнестрел сохраняет наведение и отдельное требование денег, в рейде остаётся стрельба',t=>{
  const g=room(t)
  g.weapon=1;g.cameraYaw=-.48
  assert.deepEqual(pads(g),['fire','aim','cycle'])
  pointer(g,'aim').up()
  const keys=g.input.read()
  assert.ok(g.aiming&&!keys.guard&&!keys.fire)
  assert.equal(sightPerson(g).n,g.room.clerk)
  assert.ok(!g.raid)
  demand(g)
  assert.ok(g.raid)
  assert.deepEqual(pads(g),[])
  pointer(g,'fire').up()
  assert.equal(g.input.read().fire,true)
  assert.equal(g.aiming,false)
})
