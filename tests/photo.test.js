import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {photographs} from '../tools/photomap.mjs'
import {photoSpot,sightline,shotStatus} from '../src/photo.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Both campaigns and side trips have open, reachable photography positions outside traffic',()=>{
  const goals=photographs(w)
  assert.equal(goals.length,37)
  for(const q of goals){
    trackWood(w,q)
    const p=photoSpot(q)
    assert.ok(p!==q&&photoSpot(q)===p,q.id)
    assert.ok(dist(p,q)<q.radius&&dist(p,q)>1.45,q.id)
    assert.ok(!w.blocked(p.x,p.z,.8),q.id)
    const r=w.nearest(p.x,p.z,13,s=>s.r.drive)
    if(r)assert.ok(r.d>r.s.r.width*.5+1.5,q.id)
    const pos={x:p.x,y:1.67,z:p.z}
    assert.equal(sightline(w,pos,q),'ready',q.id)
  }
})
test('A wall or a passing bus obscures a centred photograph, while another open viewpoint works',()=>{
  globalThis.innerWidth=844
  globalThis.innerHeight=390
  const p={x:0,z:0},q={x:14,y:1.3,z:0,radius:55,kind:'photo'}
  const position={...p,y:1.67}
  const camera={position},projection={visible:true,x:422,y:195}
  const g={world:{solid:(x,y,z)=>x>6&&x<8&&Math.abs(z)<2},
    life:{cars:[]},photo:true,player:p,goal:q,graphics:{camera,project:()=>projection}}
  assert.equal(shotStatus(g),'obstructed')
  position.z=p.z=12
  assert.equal(shotStatus(g),'ready')
  g.life.cars.push({x:7,z:6,yaw:0,transit:true,variant:4})
  assert.equal(shotStatus(g),'traffic')
  g.life.cars[0].z=-14
  assert.equal(shotStatus(g),'ready')
  projection.x=5
  assert.equal(shotStatus(g),'framing')
  p.z=80
  assert.equal(shotStatus(g),'far')
  p.x=14;p.z=0
  assert.equal(shotStatus(g),'close')
  p.wheelPass={aboard:true}
  assert.equal(shotStatus(g),'')
})
