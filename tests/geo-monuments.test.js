import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {filters,nearby} from '../src/geo/outings.js'
import {cards} from '../src/geo/history.js'
import {monuments,monumentAt,monumentFor} from '../src/geo/monuments.js'
import {paintLabels} from '../src/geo/atlas.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),entries=directory(w),list=monuments(w)
test('Historical notes retain their public attribution, exact location and reachable reading position',()=>{
  assert.equal(list.length,cards.length)
  assert.ok(list.length>=60)
  assert.equal(new Set(list.map(p=>p.id)).size,list.length)
  for(const card of list){
    assert.ok(card.name&&card.source&&card.text.length>75,card.name)
    assert.equal(new URL(card.url).protocol,'https:')
    assert.equal(monumentFor(w,card.poi),card)
    const rows=entries.filter(e=>e.point===card.poi)
    assert.equal(rows.length,1,card.name)
    const player=targetFor(w,rows[0],{})
    assert.ok(!w.blocked(player.x,player.z,.53),card.name)
    assert.equal(monumentAt(w,player),card)
    assert.ok(Math.abs(Math.atan2(card.x-player.x,player.z-card.z)-player.yaw)<.01)
  }
  assert.ok(!monumentFor(w,w.doors[1723]))
  assert.ok(!monumentAt(w,{x:8000,z:1000}))
})
test('History filter and clickable captions use the same cards as search and preserve the original names',()=>{
  const choice=filters.findIndex(r=>r[1]==='storylog')
  const rows=nearby(w,entries,choice,{x:0,z:0},Infinity)
  assert.equal(rows.length,list.length)
  const ctx=new Proxy({},{get:(_,key)=>key==='measureText'?()=>({width:102}):()=>{}})
  for(const c of list){
    assert.ok(search(entries,c.poi.name,c.poi).some(e=>e.card===c),c.poi.name)
    const hits=paintLabels(ctx,w,{x:c.x,z:c.z,k:5,w:760,h:420},null,filters[choice])
    assert.ok(hits.some(h=>h.entry.card===c),c.poi.name)
  }
  for(const name of ['Релаб','ReLab'])assert.ok(search(entries,name,{x:0,z:0}).some(e=>e.door===w.doors[1723]))
})
