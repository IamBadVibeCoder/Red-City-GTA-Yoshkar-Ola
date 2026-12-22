import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {movePoint} from '../src/geo/branches.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data,{consume:true})
const layers=[w.layers.buildings,w.layers.fixed,w.layers.water]
function cache(active){
  for(const layer of layers)layer.fine=active?new Map():null
}

// Exercise both sides of the 16 m cell and its parent 128 m cell. Include
// queries at the single-bin limit and the existing large-radius fallback.
test('Коллизии на границах ячеек, у всех входов, ступеней и стоянок совпадают с полным перебором ячейки',t=>{
  const probes=[]
  for(const d of w.doors){
    const l=d.stairs?.depth??.96
    probes.push([d.x+d.nx*l,d.z+d.nz*l,.339,0,false,0])
    if(d.stairs){
      const p=d.stairs.at(d.stairs.half,l*.64)
      probes.push([p.x,p.z,.042,0,false,.623])
    }
  }
  for(const p of w.parking)probes.push([p.x,p.z,1.08,0,true,0])
  for(const [x,z]of [[390,-72],[3131,-143],[-3200,-142],[328,-646],[-1020,-409],[807,-41]]){
    const u=Math.floor(x/128)*128,v=Math.floor(z/128)*128
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      for(const r of [.01,.37,1.271,4.999,5,5.001,14.01]){
        for(const c of [-1e-8,0,1e-8])
          probes.push([u+16*i+c,v+16*j-c,r,j%2?-1.5:0,i%3===0,r===.01?2.36:0])
      }
    }
  }
  const calculate=()=>probes.map(args=>w.blocked(...args))
  cache(false)
  const expected=calculate()
  cache(true)
  assert.deepEqual(calculate(),expected)
  for(const l of layers)assert.ok(l.fine.size<=2048)
  t.diagnostic('Сверено '+probes.length+' точек')
})

test('Одинаковые траектории машин, пешеходов и героя при повторе одного маршрута',()=>{
  function run(enabled){
    cache(enabled)
    const g=new Run({world:w,mobile:false,settings:{quality:2,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,null)
    g.day=4
    g.minutes=722
    const frames=[]
    const pose=o=>[o.x,o.z,o.yaw,o.speed,o.ground,o.dir,o.v]
    for(const [x,z]of [[390,-72],[-3200,-142]]){
      g.travel({x,z})
      g.stage()
      for(let i=0;i<60;i++){
        g.cameraYaw+=.008
        g.step(1/30,i<25?{forward:.65}:{})
        frames.push([g.life.seed,pose(g.player),g.life.people.map(pose),g.life.cars.map(pose)])
      }
    }
    return frames
  }
  assert.deepEqual(run(true),run(false))
  cache(true)
})

test('Разрушение на ходу, добавление и перестановка оград видны сразу',()=>{
  const fixtures=new Fixtures(w)
  fixtures.refresh({x:390,z:-72})
  const o=[...fixtures.objects.values()].find(q=>q.kind==='lamp'&&fixtures.at(q.x,q.z)===q)
  assert.ok(o)
  w.blocked(o.x,o.z,.32)
  assert.ok(fixtures.damage(o,9999,{x:1,z:0}))
  assert.notEqual(fixtures.at(o.x,o.z),o)
  // Place a temporary post outside the previous 16 m cell. The inserted
  // point must be present even if an empty shortlist has just been reused.
  const layer=w.layers.fixed
  const p=w.parking.find(p=>layer.at(p.x,p.z).length&&!w.blocked(p.x,p.z,.37))
  const q=w.parking.find(q=>Math.abs(p.x-q.x)>128&&!w.blocked(q.x,q.z,.37))
  assert.ok(p&&q)
  const post={x:p.x,z:p.z,r:.194,top:2.4}
  layer.insert(post,p.x,p.z)
  assert.ok(w.blocked(p.x,p.z,.37))
  assert.ok(!w.blocked(p.x,p.z,.37,0,false,2.7))
  movePoint(layer,post,{x:q.x,z:q.z})
  assert.ok(!w.blocked(p.x,p.z,.37))
  assert.ok(w.blocked(q.x,q.z,.37))
})
