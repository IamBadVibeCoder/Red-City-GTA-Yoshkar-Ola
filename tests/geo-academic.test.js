import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World,dist} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {entranceFrame} from '../src/geo/civic-square.js'
import {square,squareSeats,squarePosts,shketanColumns} from '../src/geo/academic-square.js'
import {District,building} from '../src/render/buildings.js'
import {SquareChain} from '../src/render/square-chain.js'
import {Fixtures} from '../src/destruction.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const doors=[[3,42,1.853],[2134,9,.603],[2097,7,.237]]
const centre=square.at(0,83)

test('Площадь Ленина · под обоими навесами проходят люди, опоры и перепады высот совпадают',()=>{
  const f=new Fixtures(w)
  for(const [id,length,top] of doors){
    const d=w.doors[id]
    assert.equal(d.stairs.height,top)
    const {at}=entranceFrame(d)
    f.refresh(d)
    trackWood(w,d)
    for(const offset of [-.57,0,.57]){
      let h=top
      for(let i=0;i<length*10;i++){
        const {x,z}=at(offset,.61+i*.1)
        const y=w.floor(x,z)
        assert.ok(y<=h+.001&&h-y<.124)
        assert.ok(!w.blocked(x,z,.34,y)&&!f.at(x,z,.34))
        assert.ok(!w.solid(x,y+1.746,z))
        if(y>.01)assert.ok(w.solid(x,y-.01,z)&&w.blocked(x,z,.45,y,true))
        h=y
      }
      assert.equal(h,0)
    }
    const p=at(0,2.77),h=w.clearance(p.x,p.z,.12)
    if(id===2097)continue
    assert.equal(h,id===3?15.849:3.475)
    assert.ok(w.solid(p.x,h+.13,p.z)&&!w.solid(p.x,h-.13,p.z))
  }
  assert.equal(shketanColumns.length,12)
  for(const {u,d} of shketanColumns){
    const {x,z}=square.at(u,d)
    assert.ok(w.solid(x,10,z)&&w.blocked(x,z,.194))
  }
})

test('Площадь Ленина · от улицы до зала, обратно и в сохранение через главный вход',()=>{
  for(const [id,length,h] of doors){
    const d=w.doors[id],{at}=entranceFrame(d),start=at(0,length)
    const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{location:{...start,yaw:0},view:0}})
    const p=g.player
    function walk(dest){
      g.cameraYaw=p.yaw=Math.atan2(dest.x-p.x,p.z-dest.z)
      for(let j=0;j<620&&dist(p,dest)>.157;j++){
        const before=p.ground
        g.step(1/30,{forward:1})
        assert.ok(Math.abs(p.ground-before)<.178)
      }
      assert.ok(dist(p,dest)<.158,'d'+id+' remaining '+dist(p,dest))
      g.step(1/30,{})
    }
    walk(at(0,1.18))
    assert.equal(p.ground,h)
    assert.equal(g.interaction?.[2]?.id,id)
    g.action()
    assert.ok(g.room&&g.door===d)
    g.leave()
    assert.equal(p.ground,h)
    assert.equal(g.interaction?.[2]?.id,id)
    assert.ok(g.runs.explore.location)
    walk(start)
    assert.equal(p.ground,0)
  }
})

test('Площадь Ленина · действующие лавки и фонари остаются вне всех троп',()=>{
  const f=new Fixtures(w)
  f.refresh(centre)
  trackWood(w,centre)
  const check=(p,r)=>{
    const lane=w.nearest(p.x,p.z,9,()=>true)
    if(lane)assert.ok(lane.d>=lane.s.r.width*.5+r)
  }
  for(const [u,d] of squarePosts){
    const p=square.at(u,d)
    assert.ok(w.solid(p.x,4.274,p.z))
    check(p,.323)
  }
  for(const t of w.sites.academic.trees)check(t,.491)
  for(const [u,d] of squareSeats){
    const p=square.at(u,d)
    f.refresh(p)
    assert.equal(f.at(p.x,p.z,.12)?.kind,'bench')
    const bench=w.near(p.x,p.z,2,'benches').filter(q=>dist(p,q)<.2)
    assert.equal(bench.length,1)
    for(const k of [-.95,0,.95])check(square.at(u+k,d),.429)
    const approach=square.at(u,d+.85)
    assert.ok(!w.blocked(approach.x,approach.z,.354)&&!f.at(approach.x,approach.z,.315))
  }
})

test('Площадь Ленина · чугунная ограда сохраняет проходимость троп. Луч проходит над провисом',()=>{
  const f=new Fixtures(w)
  f.refresh(centre)
  const fence=w.sites.academic.fence
  assert.equal(fence.panels.length,64)
  for(const q of fence.panels){
    const o=f.objects.get(q.id),c=Math.cos(q.angle),s=Math.sin(q.angle)
    assert.equal(o.kind,'chain')
    for(let i=-5;i<=5;i++){
      const x=q.x+q.width*i*.1*c,z=q.z+q.width*i*.1*s
      assert.equal(f.at(x,z,.057)?.kind,'chain')
      const a=w.nearest(x,z,10,()=>true)
      assert.ok(!a||a.d>=a.s.r.width*.5+.246)
    }
    const ray=(y,u=0)=>f.trace({x:q.x-s*2+u*c,y,z:q.z+c*2+u*s},{x:s,y:0,z:-c},2.4)
    assert.ok(!ray(.127)&&!ray(.731)&&!ray(1.015))
    assert.equal(ray(.432)?.o.id,q.id)
    assert.equal(ray(.731,q.width*.5-.045)?.o.kind,'chain')
  }
})

test('Площадь Ленина · медленный упор, удар бампером, проезд в обе стороны и сохранение разрыва',()=>{
  const f=new Fixtures(w)
  f.refresh(centre)
  const q=w.sites.academic.fence.panels[2],o=f.objects.get(q.id)
  const scene=new T.Scene(),v=new SquareChain(scene),matrix=new T.Matrix4()
  v.update(f)
  assert.equal(scene.children.length,2)
  assert.equal(v.links.count,64)
  assert.equal(v.posts.count,71)
  const hit=(speed,side=1,d=1.81)=>{
    const car={speed,variant:0}
    const result=f.vehicle(car,o.x-o.sin*d*side,o.z+o.cos*d*side,o.angle+(side<0?Math.PI:0),speed)
    return [result,car.speed]
  }
  assert.deepEqual(hit(1),[true,1])
  assert.equal(o.hp,33)
  assert.deepEqual(hit(10),[false,8.6])
  assert.equal(o.hp,0)
  f.tick(1,{time:1})
  v.update(f)
  v.links.getMatrixAt(2,matrix)
  assert.ok(matrix.elements[5]<.1)
  for(const idx of [2,3]){
    v.posts.getMatrixAt(idx,matrix)
    assert.ok(matrix.elements[5]>.99)
  }
  for(const side of [1,-1])for(let i=-32;i<32;i++){
    assert.deepEqual(hit(1,side,i*.1),[false,1])
  }
  const saved=JSON.parse(JSON.stringify(f.snapshot()))
  f.restore(saved)
  f.refresh(centre)
  v.update(f)
  assert.equal(f.at(q.x,q.z,.423),null)
  assert.ok(!f.trace({x:o.x-o.sin*.61,y:.43,z:o.z+o.cos*.61},{x:o.sin,y:0,z:-o.cos},.87))
  const next=f.objects.get(w.sites.academic.fence.panels[3].id)
  assert.ok(f.damage(next,42,{x:1,z:0}))
  f.tick(1,{time:2})
  v.update(f)
  v.posts.getMatrixAt(3,matrix)
  assert.ok(matrix.elements[5]<.04)
  assert.ok(scene.children.reduce((n,m)=>n+m.geometry.index.count*m.count/3,0)<6200)
})

test('Площадь Ленина · бюджет геометрии ансамбля на двух расстояниях',()=>{
  for(const detail of [false,true]){
    const g=new District(w)
    for(const id of [3,29787,29740])building(g,w.buildings[id],detail)
    let triangles=0
    for(const batch of g.batches.values()){
      const geom=batch.geometry()
      triangles+=geom.index.count/3
      assert.ok(Array.from(geom.getAttribute('position').array).every(Number.isFinite))
      geom.dispose()
    }
    assert.ok(triangles>=12000&&triangles<(detail?35000:17000))
  }
})
