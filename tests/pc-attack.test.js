import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Input} from '../src/input.js'

function outdoor(t){
  const events={}
  globalThis.window={addEventListener:(type,fn)=>{events[type]=fn}}
  globalThis.document={addEventListener:(type,fn)=>{events[type]=fn},querySelectorAll:()=>[]}
  t.after(()=>{delete globalThis.window;delete globalThis.document})
  const canvas={closest:()=>null,matches:()=>false}
  const g={started:true,player:{hp:100},ui:{},canvas,weapon:0,settings:{sensitivity:1}}
  g.input=new Input(g)
  const down=(button=0,pointerType='mouse')=>{
    const e={pointerType,pointerId:1,button,clientX:240,clientY:120,target:canvas,preventDefault(){}}
    events.pointerdown(e)
    return ()=>events.pointerup({...e,type:'pointerup',buttons:0})
  }
  const ctrl=(code,repeat=false)=>{
    events.keydown({target:canvas,code,repeat})
    events.keyup({code})
  }
  return {g,events,down,ctrl,read:()=>g.input.read()}
}

test('Улица без захвата мыши. Короткая ЛКМ бьёт или стреляет один раз, удержание даёт очередь',t=>{
  const {g,down,read,events}=outdoor(t)
  for(const id of [0,1,7]){
    g.weapon=id
    down()()
    assert.equal(read().fire,true)
    assert.equal(read().fire,false)
  }
  const release=down()
  assert.equal(read().fire,true)
  assert.equal(read().fire,true)
  release()
  assert.equal(read().fire,false)
  down()
  events.blur()
  assert.equal(read().fire,false)
})

test('Быстрые левый и правый Ctrl между кадрами дают по одной атаке',t=>{
  const {g,ctrl,read}=outdoor(t)
  for(const id of [0,1,7])for(const code of ['ControlLeft','ControlRight']){
    g.weapon=id
    ctrl(code)
    assert.equal(read().fire,true)
    assert.equal(read().fire,false)
    ctrl(code,true)
    assert.equal(read().fire,false)
  }
})

test('Свободный курсор по L, меню, касания, ПКМ и камера не вызывают атаку',t=>{
  const {g,down,read}=outdoor(t)
  g.input.mouse.toggle()
  down()()
  assert.equal(read().fire,false)
  g.input.mouse.toggle()
  down(0,'touch')()
  assert.equal(read().fire,false)
  const release=down(2)
  const block=read()
  assert.ok(block.guard&&!block.fire)
  release()
  assert.equal(read().guard,false)
  for(const flag of ['menu','paused','dialogue','photo']){
    g[flag]=true
    g.shootPhoto=()=>{}
    down()()
    g[flag]=false
    assert.equal(read().fire,false,flag)
  }
})
