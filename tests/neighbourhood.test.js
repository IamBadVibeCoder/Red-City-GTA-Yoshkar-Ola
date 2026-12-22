import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {targetFor} from '../src/geo/places.js'
import {readStreet,checkStreet,publish,postSpots,replyTo,thread} from '../src/neighbourhood.js'
import {places,streetTalk} from '../src/story/neighbours.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const make=(old={})=>{
  const player={x:1230,z:-45}
  const g={world,t:0,day:0,minutes:978,rain:0,player,location:player,
    life:{cars:[],wanted:0},save(){}}
  readStreet(g,old)
  return g
}
test('Neighbour recommendations all lead to a usable mapped entrance or outdoor attraction',()=>{
  const g=make(),spots=postSpots(world)
  assert.deepEqual([...spots.keys()].sort(),Object.keys(places).sort())
  for(const [id,q] of spots){
    const target=targetFor(world,q,g.player)
    assert.ok(Math.hypot(target.x-q.point.x,target.z-q.point.z)<3,id)
    if(q.door)assert.ok(q.door.tenants.some(t=>t.type===q.type))
  }
  assert.equal(g.posts.length,3)
  assert.equal(new Set(g.posts.map(p=>p.place)).size,3)
  for(const line of [...Object.values(places),...Object.values(streetTalk)]){
    assert.equal(line.length,4)
    for(const answer of line.slice(2))assert.ok(answer.length===2&&answer.every(t=>t.length>3))
    assert.notEqual(line[2][1],line[3][1])
  }
})
test('Choice persists, receives one reply in game time and correctly rolls over at midnight',()=>{
  for(const option of [0,1]){
    let g=make()
    g.minutes=1439.8
    const a=publish(g,'Снимок',{photo:250.4})
    assert.equal(thread(a),streetTalk.photo)
    assert.ok(replyTo(g,a,option))
    assert.ok(!replyTo(g,a,1-option))
    assert.ok(!replyTo(g,{},option))
    assert.ok(!replyTo(g,g.posts[1],3))
    assert.ok(!a.replied)
    const b=JSON.parse(JSON.stringify({posts:g.posts,street:g.street}))
    g=make(b)
    g.day=1
    g.minutes=6
    g.t=2
    checkStreet(g)
    const reply=g.posts.find(p=>p.photo)
    assert.ok(reply.replied&&reply.fresh)
    assert.equal(reply.reply,option)
    assert.equal(reply.likes,a.likes+1)
    g.t+=5
    checkStreet(g)
    assert.equal(reply.likes,a.likes+1)
  }
})
test('Street changes follow in-game events, coalesce siren notices and preserve pending answers',()=>{
  const g=make()
  const a=g.posts[0]
  assert.ok(replyTo(g,a,0))
  for(let i=0;i<60;i++)publish(g,'Проба '+i)
  assert.equal(g.posts.length,24)
  assert.ok(g.posts.includes(a))
  g.life.wanted=3
  checkStreet(g)
  assert.ok(g.posts[0].local)
  for(let i=0;i<25;i++){
    g.t+=1
    g.minutes+=.47
    g.rain=1
    checkStreet(g)
  }
  assert.equal(g.posts.filter(p=>p.topic==='alarm').length,1)
  assert.ok(g.posts.some(p=>p.topic==='rain'))
  assert.ok(a.replied)
})
