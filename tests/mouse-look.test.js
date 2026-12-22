import test from 'node:test'
import assert from 'node:assert/strict'
import {MouseLook} from '../src/mouse-look.js'

function setup(t){
  const events={},moves=[]
  const doc=globalThis.document={addEventListener:(k,fn)=>{events[k]=fn},
    exitPointerLock(){this.pointerLockElement=null}}
  globalThis.window={}
  t.after(()=>{delete globalThis.document;delete globalThis.window})
  const g={started:true,canvas:{},player:{},ui:{},pause(){this.menu='pause'}}
  const input={g,arms:{},clear(){},look(x,y){moves.push([x,y])}}
  const mouse=new MouseLook(input)
  const pointer=(x,y,target=g.canvas,pointerType='mouse',buttons=0)=>
    mouse.hover({target,clientX:x,clientY:y,pointerType,buttons})
  return {mouse,g,pointer,moves,doc,events}
}
test('Когда браузер запретил захват, мышь поворачивает без кнопки, после меню нет рывка',async t=>{
  const {g,mouse,pointer,moves}=setup(t)
  g.canvas.requestPointerLock=()=>Promise.reject(Error('not supported'))
  mouse.request()
  await Promise.resolve()
  pointer(200,20);pointer(222,31)
  assert.deepEqual(moves,[[22,11]])
  g.menu='phone';mouse.release();pointer(280,387);pointer(310,333)
  g.menu=null;pointer(800,120);pointer(808,121)
  assert.deepEqual(moves,[[22,11],[8,1]])
  mouse.toggle();pointer(812,140);pointer(825,169)
  assert.equal(moves.length,2)
  mouse.toggle();pointer(10,20);pointer(11,25)
  assert.deepEqual(moves.at(-1),[1,5])
})
test('Сенсорный экран, меню пассажира, диалог и выбор оружия не поворачивают камеру',t=>{
  const {g,mouse,pointer,moves}=setup(t)
  let requests=0
  g.mobile=true
  g.canvas.requestPointerLock=()=>{requests++}
  mouse.request(true)
  pointer(10,3,g.canvas,'touch');pointer(30,8,g.canvas,'touch')
  assert.equal(requests,0)
  g.mobile=false
  for(const key of ['menu','dialogue','cinema','drone','paused']){
    g[key]=true;pointer(20,40);pointer(25,77);g[key]=false
  }
  mouse.input.arms.tracking={id:'Tab'}
  pointer(20,40);pointer(22,42)
  assert.deepEqual(moves,[])
})
test('Захват, освобождение по L, запоздалый захват поверх карты и системный Esc',t=>{
  const {g,mouse,events,doc}=setup(t)
  g.canvas.requestPointerLock=()=>{}
  const acquire=()=>{doc.pointerLockElement=g.canvas;events.pointerlockchange()}
  mouse.request();acquire()
  assert.equal(mouse.locked,true)
  mouse.toggle();events.pointerlockchange()
  assert.ok(!mouse.locked&&!g.menu)
  mouse.toggle();g.menu='map';mouse.release();acquire()
  assert.ok(!mouse.locked&&g.menu==='map')
  g.menu=null;mouse.request();acquire()
  doc.exitPointerLock();events.pointerlockchange()
  assert.equal(g.menu,'pause')
})

test('Первый ПКМ после меню не переносит камеру в угол, резкий разворот сохраняется',t=>{
  const {g,mouse,events,doc,moves}=setup(t)
  g.canvas.requestPointerLock=()=>{}
  const capture=()=>{
    doc.pointerLockElement=null
    events.pointerdown({pointerType:'mouse',clientX:222.03,clientY:431.79})
    mouse.request()
    doc.pointerLockElement=g.canvas
    events.pointerlockchange()
  }
  const jump={movementX:-222,movementY:-431,buttons:0,clientX:0,clientY:0}
  capture()
  events.pointerdown({pointerType:'mouse',clientX:0,clientY:0})
  mouse.relative({...jump,movementX:0,movementY:0})
  mouse.relative(jump)
  assert.deepEqual(moves,[])
  mouse.relative(jump)
  assert.deepEqual(moves,[[-222,-431]])
  capture()
  mouse.relative({...jump,movementX:-820})
  assert.deepEqual(moves.at(-1),[-820,-431])
})
