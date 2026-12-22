import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import {vehicleWidth} from '../src/life/math.js'
import {machineBends} from '../src/geo/engineering63.js'
const {canFit}=await import('../src/life/traffic.js')

test('Машиностроителей и Магистральная. Проходы, фасады, проезды за гаражами и проходы у арок',async()=>{
  await walkers()
  const restored=[
    64664,41787,64567,64623,64639,64495,74156,25562,60159,82354,88766,89531,89533,
    19861,81382,19876,75440,12927,81347,81348,12933,12834,80228,81774,70021,12848,
    12852,75446,17765,17766,17771,12857,20523,29832,29836,29838,29844,49401,49403,
    72025,21241,21242,83104,29858,20526,77503,598,29827,29839,26565,51346,21244,
    10604,29841,19108,90905,46986,w.sites.arbatApproach.west.id
  ]
  const covered=new Set(restored.map(id=>w.segments[id]))
  for(const s of w.segments)if(s.walkOrigin===90905||s.walkOrigin===46986)covered.add(s)
  assert.equal(machineBends.length,47)
  for(const [,,,...to]of machineBends){
    const node=w.nodes.find(v=>v.x===to[0]&&v.z===to[1])
    assert.ok(node&&node.links.length,to.join(','))
    for(const s of node.links)covered.add(s)
  }
  assert.ok(covered.size>80)
  for(const s of covered){
    assert.ok(!s.indoor&&s.a.links.includes(s)&&s.b.links.includes(s))
    const n=Math.ceil(s.len/.08),v={variant:2}
    for(let j=0;j<=n;j++){
      const u=j*s.len/n
      // Only the last half metre of an exterior approach is in a door plane.
      if([21241,21244,89533].includes(s.id)&&u<.56)continue
      if([21242,89531].includes(s.id)&&s.len-u<.56)continue
      const p=along(s,u)
      stream(p)
      if(!s.r.drive){
        assert.ok(open(p,w.floor(p.x,p.z)),[s.id,p.x,p.z].join(' '))
        continue
      }
      for(const dir of [-1,0,1]){
        if(dir<0&&s.r.oneway)continue
        const q=along(s,u,dir?laneAt({world:w},s,dir):0)
        assert.ok(canFit(w,v,q,Math.atan2(s.dx,-s.dz)),[s.id,dir,q.x,q.z].join(' '))
        assert.ok(!fixtures.at(q.x,q.z,vehicleWidth(v)*.51),[s.id,dir,q.x,q.z].join(' '))
      }
    }
  }
  const {link,west}=w.sites.arbatApproach
  assert.ok(link.b!==west.a&&link.b.links.length===1&&west.a.links.length===1)
  assert.equal(w.segments[21243].indoor,11824)
  assert.equal(w.segments[89532].indoor,8527)
})

test('Суворова, 13В. Фургон, легковая и очередь из трёх машин проходят поворот под зданием',()=>{
  const b=w.buildings[29728],out=w.buildings[29729]
  const [cap]=b.spans
  assert.equal(cap.base,3.8)
  assert.deepEqual(cap.p.slice(2,6),[...b.p.slice(6,8),...b.p.slice(4,6)])
  assert.deepEqual(cap.p.slice(10,12),out.p.slice(4,6))
  for(const id of [81347,81348]){
    const s=w.segments[id]
    assert.equal(s.r.width,2.86)
    assert.ok(s.r.passage&&s.r.fitted)
  }
  const turns=[
    [81347,81348,1],[81348,81347,-1],[81242,81241,-1],[81241,81242,1],
    [81347,81241,-1],[81241,81347,-1],[81348,81403,1],[81403,81348,-1]
  ]
  for(const [id,to,dir] of turns){
    const {x,z}=dir===1?w.segments[id].b:w.segments[id].a
    for(const kind of ['sedan','van'])for(const line of [false,true]){
      // A three-car test from the east starts behind the controlled
      // entrance. Lift only that gate for the authorised vehicle test.
      const r=replay([id,dir,to,x,z,'junction',kind],kind,line,id===81403)
      assert.ok(r.initialFit&&r.ok&&r.stall<4,JSON.stringify(r))
      if(line)assert.equal(r.vehicles,3)
    }
  }
})
