import test from 'node:test'
import assert from 'node:assert/strict'
import {AreaStream} from '../src/render/area-stream.js'
import {makeCone,blocked} from '../src/render/occlusion82.js'

test('Отсечение за стеной сохраняет ближнюю геометрию, края и выступы над склоном',()=>{
  const wall=makeCone(-5,10,5,10,-2,6)
  assert.ok(wall)
  assert.equal(makeCone(-5,10,5,10,1,6),null)
  assert.equal(makeCone(-5,2,5,2,-2,6),null)
  const ctx={cones:[wall],removed:0,x:0,y:2,z:0,h:95,tx:0,tz:0}
  const hidden=(x,z,top,level=95)=>blocked(ctx,[-1,z,x,z+2],[0,top,95,level],0)
  assert.equal(hidden(1,20,5),true)
  assert.equal(hidden(1,9,5),false)
  assert.equal(hidden(10,20,5),false)
  assert.equal(hidden(1,20,15),false)
  assert.equal(hidden(1,20,5,106),false)
  assert.equal(ctx.removed,1)
})

test('Устаревший ответ не заменяет новый район, при сбое остаётся обычная отрисовка',t=>{
  class WorkerStub {
    postMessage(data){this.last=data}
    terminate(){this.stopped=true}
  }
  const old=Object.getOwnPropertyDescriptor(globalThis,'Worker')
  t.after(()=>{
    if(old)Object.defineProperty(globalThis,'Worker',old)
    else delete globalThis.Worker
  })
  globalThis.Worker=WorkerStub
  const p={x:0,z:0}
  const stream=new AreaStream({sites:{},near:()=>[{id:123,type:'grass',p:[0,0,1,1,2,0]}]})
  const worker=stream.worker
  const reply=data=>worker.onmessage({data})
  const groundWork={parts:['original']},terrain={groundWork,focus:p,lastArea:p}
  stream.request(groundWork,p,150,180)
  assert.equal(groundWork.ticket,undefined)
  reply({ready:true})
  stream.request({},p,150,180)
  assert.equal(worker.last.added.length,1)
  const previous=worker.last.id
  stream.request(groundWork,p,150,180)
  assert.equal(worker.last.added.length,0)
  assert.deepEqual(worker.last.order,[123])
  reply({id:previous,bytes:0,ms:1})
  assert.equal(stream.stats.stale,1)
  assert.equal(groundWork.ticket.data,undefined)
  worker.onerror({message:'cancelled'})
  assert.equal(worker.stopped,true)
  assert.equal(stream.resolve(terrain,Infinity),true)
  assert.equal(groundWork.ticket,null)
  assert.deepEqual(groundWork.parts,['original'])
  assert.equal(stream.stats.fallback,1)
})
