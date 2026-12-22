import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import info from '../src/geo/workzones.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Workshop profiles belong to the same map, leave playable entrances and arches intact',()=>{
  assert.equal(info.source,w.sourceSha256)
  let prev=-1
  const regions=[0,0,0],signs=new Map(info.boards.map(([id,i,title])=>[id,{i,title}]))
  assert.equal(signs.size,24)
  for(const [id,kind,palette,...front] of info.rows){
    const b=w.buildings[id]
    assert.ok(b&&id>prev)
    assert.ok([1,2].includes(kind)&&palette>=0&&palette<12)
    assert.equal(b.doors.length,0)
    assert.ok(!b.porches?.length&&!b.spans?.length&&!b.openShelter&&!b.base&&!b.parts?.length)
    assert.ok(front.every(i=>i>=0&&i*2<b.p.length))
    assert.equal(new Set(front).size,front.length)
    const board=signs.get(id)
    if(board){
      assert.equal(kind,1)
      assert.ok(board.i>=0&&board.i*2<b.p.length&&!front.includes(board.i))
      assert.ok(board.title.trim())
      signs.delete(id)
    }
    regions[kind]++
    prev=id
  }
  assert.deepEqual(regions,[0,954,2710])
  assert.equal(signs.size,0)
})

test('Brick, metal and window panels share finite geometry at both distances',()=>{
  for(const id of [6398,1418,6073,1720,5477,19731,18276,7776,6386]){
    const b=w.buildings[id]
    const before=b.p.slice(),doors=w.doors.length
    const sign=info.boards.find(([i])=>i===id)
    const offsets=[]
    for(const detail of [false,true]){
      const group=new District(w)
      building(group,b,detail)
      const batch=group.batches.get('workshop')
      assert.ok(batch?.count>0,'Missing profile for b'+id)
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.tex.every(t=>t>.001&&t<.999))
      assert.ok(batch.idx.every(i=>i<batch.count))
      assert.ok(batch.rgb.length===batch.pos.length)
      if(sign&&detail)assert.ok(group.signs.some(([text])=>text===sign[2]))
      offsets.push(batch.pos.slice(0,12))
      assert.equal(w.doors.length,doors)
      assert.deepEqual(b.p,before)
    }
    assert.deepEqual(...offsets)
  }
})
