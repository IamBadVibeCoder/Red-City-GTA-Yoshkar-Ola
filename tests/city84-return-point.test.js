import {test} from 'node:test'
import assert from 'node:assert/strict'
import {returnPoint} from '../online/return-point.mjs'
import {World} from '../src/geo/index.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map,{consume:true})
const empty=()=>false
const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
function check(anchor,occupied=empty){
  const q=returnPoint(world,anchor,occupied)
  assert.ok(q)
  assert.equal(q.yaw,anchor.yaw)
  assert.ok(distance(anchor,q)<=20)
  assert.ok(!occupied(q.x,q.z))
  assert.ok(!world.wet(q.x,q.z,.45))
  assert.ok(!world.rail(q.x,q.z,.45))
  assert.ok(!world.blocked(q.x,q.z,.45,world.floor(q.x,q.z)))
  assert.deepEqual(world.safe(q.x,q.z,.39),{x:q.x,z:q.z})
  const road=world.nearest(q.x,q.z,20)
  assert.ok(!road||road.d>=road.s.r.width*.5+.56)
  assert.deepEqual(returnPoint(world,q,occupied),q)
  return q
}

test('Unoccupied ground keeps the exact position and facing on every reconnect',()=>{
  for(const anchor of [{x:-84,z:311.8,yaw:-2.7},{x:3551,z:-235.3,yaw:.15},{x:1054,z:-323,yaw:0}]){
    assert.deepEqual(check(anchor),anchor)
  }
})

test('On Uraeva and Baumana the player returns beside the traffic, outside parked vehicles',()=>{
  for(const anchor of [{x:2615,z:-429,yaw:1.55},{x:-2741,z:-517,yaw:-.73}]){
    const road=world.nearest(anchor.x,anchor.z,15)
    assert.ok(road.d<road.s.r.width*.5)
    const first=check(anchor)
    assert.ok(distance(anchor,first)<12)
    const next=check(anchor,(x,z)=>Math.hypot(x-first.x,z-first.z)<4)
    assert.ok(distance(first,next)>=4)
    assert.ok(Number.isInteger(next.x)&&Number.isInteger(next.z))
  }
})

test('A nearby river bank, walls, rails and other players are handled locally',()=>{
  const water={x:950,z:-320,yaw:.7},wall={x:117,z:115,yaw:-.14},track={x:-673,z:1357,yaw:.75}
  assert.ok(world.wet(water.x,water.z))
  assert.ok(world.blocked(wall.x,wall.z,.45))
  assert.ok(world.rail(track.x,track.z))
  for(const anchor of [water,wall,track])assert.ok(distance(anchor,check(anchor))<13)
  const peer={x:1054,z:-323,yaw:1}
  const nearby=check(peer,(x,z)=>Math.hypot(x-peer.x,z-peer.z)<2)
  assert.ok(distance(peer,nearby)>=2&&distance(peer,nearby)<4)
})

test('Invalid data, deep water and an occupied neighbourhood fall back to the faction',()=>{
  const base={x:1054,z:-323,yaw:2}
  for(const anchor of [null,{}, {...base,x:NaN},{...base,z:Infinity},{...base,yaw:'0'},
    {...base,x:world.extent.left-1},{...base,z:world.extent.bottom+1}]){
    assert.equal(returnPoint(world,anchor,empty),null)
  }
  assert.ok(world.wet(1080,-100))
  assert.equal(returnPoint(world,{x:1080,z:-100,yaw:0},empty),null)
  let probes=0
  assert.equal(returnPoint(world,base,(x,z)=>{
    assert.ok(distance(base,{x,z})<=20)
    probes++
    return true
  }),null)
  assert.ok(probes>0&&probes<=103)
})

test('At a junction a narrow side road does not hide the edges of a wide avenue',()=>{
  const crossing=new World({bounds:[-100,-100,100,-100,100,100,-100,100],buildings:[],areas:[],
    roads:[{type:'secondary',width:4,p:[-80,0,80,0]},{type:'primary',width:18,p:[0,-80,0,80]}]})
  const anchor={x:6,z:4,yaw:0}
  assert.equal(crossing.nearest(anchor.x,anchor.z).s.r.width,4)
  const result=returnPoint(crossing,anchor,empty)
  assert.ok(Math.abs(result.x)>9.5&&Math.abs(result.z)>2.5)
})
