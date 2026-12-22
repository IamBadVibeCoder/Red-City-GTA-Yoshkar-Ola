import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import data from '../public/data/world.json' with {type:'json'}
const w=new World(data)
const entries=directory(w)
const g=new Run({world:w,hint(){},settings:{quality:0},sound:{fx(){},speak(){},stopVoice(){}}})
g.load(true)
test('Северный двор. Четыре двери идут с востока на запад. Старые идентификаторы сохранены',async()=>{
  await warmRooms()
  const b=w.buildings[1349]
  const doors=b.doors.slice().sort((a,b)=>b.x-a.x)
  assert.deepEqual(doors.map(d=>d.id),[5021,5022,7606,5023])
  for(const [i,d] of doors.entries()){
    const n=i+1
    assert.ok(d.porch.estimated&&d.nz<-.99&&d.porch.stairNo===n)
    assert.ok(search(entries,'Полевая 3 подъезд '+n,d).some(e=>e.door===d))
    const s=w.steps(d.x,d.z)
    assert.equal(s.count,3)
    let last=0
    for(let i=70;i>=0;i--){
      const r=s.at(0,.68+i*.034)
      const floor=w.floor(r.x,r.z)
      assert.ok(!w.blocked(r.x,r.z,.47))
      assert.ok(floor>=last&&floor<=s.height)
      last=floor
    }
    assert.equal(last,s.height)
    for(const sign of [-1,1]){
      const r=s.at(sign*s.half,1)
      assert.ok(w.blocked(r.x,r.z,.171))
    }
    assert.ok(g.travel({x:d.x,z:d.z}))
    assert.equal(g.interaction[2].id,d.id)
    g.action()
    assert.equal(g.room.home.levels,5)
    assert.equal(g.room.home.hasLift,false)
    g.leave()
    assert.ok(Math.hypot(g.player.x-d.x,g.player.z-d.z)<3)
  }
})
test('Оба входа в ReLab ведут в один зал и позволяют выйти на другом крыльце',async()=>{
  await warmRooms()
  g.minutes=1119
  for(const id of [1723,7607]){
    const d=w.doors[id]
    for(let i=0;i<30;i++){
      const r=d.stairs.at(0,.579+i*.091)
      assert.ok(!w.blocked(r.x,r.z,.465))
      assert.ok(w.floor(r.x,r.z)>=0)
    }
    const p=d.stairs.at(0,.892)
    assert.ok(g.travel(p))
    assert.equal(g.interaction[2].id,id)
    g.action()
    assert.equal(g.room.profile.code,'relab')
    const opposite=g.otherExit
    assert.equal(opposite.id,id===7607?1723:7607)
    assert.equal(g.till,'666.7|108.2|ReLab')
    g.leave(true,false,opposite)
    assert.ok(Math.hypot(g.player.x-opposite.x,g.player.z-opposite.z)<3)
  }
})
