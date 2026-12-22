import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {opera,operaPosts,operaPorch,frontSoffit} from '../src/geo/opera.js'
import {District,building} from '../src/render/buildings.js'
import {silhouette} from '../src/render/visibility.js'
import {Batch} from '../src/render/mesh.js'
import {baton} from '../src/render/conductor.js'
import {Fixtures} from '../src/destruction.js'
import {kittens} from '../src/dispatch/kittens.js'
import {photoSpot,sightline} from '../src/photo.js'
import {photographs,viewpoint} from '../tools/photomap.mjs'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),d=w.doors[851],{at}=opera
const {height,start,depth,count}=operaPorch

test('Опера · открытый вестибюль, высоты и подходы к каждому из трёх порталов',()=>{
  assert.equal(d.osm,9761266379)
  assert.equal(d.b.id,5348)
  const f=new Fixtures(w)
  f.refresh(d)
  trackWood(w,d)
  for(const u of [-3.02,-.6,0,.6,3.669]){
    let prev=height
    for(let i=0;i<220;i++){
      const {x,z}=at(u,.84+i*.073)
      const y=w.floor(x,z)
      assert.ok(prev-y>=-.001&&prev-y<.124)
      assert.ok(!w.blocked(x,z,.35,y)&&!f.at(x,z,.35))
      assert.ok(!w.solid(x,y+1.746,z))
      if(y>.01)assert.ok(w.solid(x,y-.01,z)&&w.blocked(x,z,.45,y,true))
      prev=y
    }
    assert.equal(prev,0)
    const p=at(u,2.77)
    assert.equal(w.clearance(p.x,p.z,.12),frontSoffit)
    assert.ok(w.solid(p.x,frontSoffit+.13,p.z)&&!w.solid(p.x,frontSoffit-.13,p.z))
  }
  for(const u of operaPosts){
    const p=at(u,3.477)
    assert.ok(w.solid(p.x,2.116,p.z)&&w.blocked(p.x,p.z,.075))
  }
  for(let i=0;i<count;i++){
    const p=at(0,start+(depth-start)*(i+.5)/count)
    assert.ok(Math.abs(w.floor(p.x,p.z)-height*(1-i/count))<.001)
  }
})

test('Опера · с тротуара в помещение и обратно, загрузка героя на верхней ступени',()=>{
  const origin=at(0,16.477)
  function start(saved){
    const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,saved||{explore:{location:{...origin,yaw:0},view:0}})
    return g
  }
  let g=start()
  function go(dest){
    const p=g.player
    g.cameraYaw=p.yaw=Math.atan2(dest.x-p.x,p.z-dest.z)
    for(let j=0;j<320&&dist(p,dest)>.143;j++){
      const before=p.ground
      g.step(1/30,{forward:1})
      assert.ok(Math.abs(p.ground-before)<.178)
    }
    assert.ok(dist(p,dest)<.144,'remaining '+dist(p,dest))
    g.step(1/30,{})
  }
  go(at(0,1.173))
  assert.equal(g.player.ground,height)
  assert.equal(g.interaction?.[2]?.id,d.id)
  g.action()
  assert.ok(g.room&&g.door===d)
  g.leave()
  assert.equal(g.player.ground,height)
  g=start(structuredClone(g.runs))
  assert.equal(g.player.ground,height)
  assert.equal(g.interaction?.[2]?.id,d.id)
  go(origin)
  assert.equal(g.player.ground,0)
})

test('Опера · Бусинка стоит на площадке, считывается с прежней точки фотозадания',()=>{
  const goal=photographs(w).find(q=>q.id==='cab-ballet-2')
  const photo=photoSpot(goal),f=new Fixtures(w)
  f.refresh(photo)
  assert.equal(goal.y,height+1.14)
  const camera={player:photo,goal,enemies:[]}
  Run.prototype.openCamera.call(camera)
  assert.ok(Math.abs(1.67-Math.tan(camera.pitch)*dist(photo,goal)-goal.y)<.01)
  assert.equal(photo.x,63.24)
  assert.equal(photo.z,100.27)
  const spot=viewpoint(w,goal)
  assert.equal(spot.x,photo.x)
  assert.equal(spot.z,photo.z)
  const s=kittens(w).find(a=>a[0].includes('Бусинка')),g=new Batch()
  s.at(-1)(g)
  const y=g.pos.filter((v,i)=>i%3===1)
  assert.ok(Math.abs(Math.min(...y)-height)<.01)
  assert.ok(Math.max(...y)>height+1.433)
  for(const h of [1.483,1.67,1.901])assert.equal(sightline(w,{...photo,y:h},goal,null,f),'ready')
})

test('Опера · у дирижёра работает та же физика, что у шлагбаумов во дворах',()=>{
  const {x,z}=w.sites.baton,f=new Fixtures(w)
  f.refresh({x,z})
  for(const id of [65977,65978])assert.deepEqual(w.segments[id].barrier,{x,z})
  const o=f.at(x,z)
  assert.ok(o.baton&&o.kind==='barrier')
  const dir={x:o.sin,z:-o.cos}
  const hit=speed=>f.vehicle({variant:0,speed},o.x-dir.x*1.72,o.z-dir.z*1.72,o.angle,speed)
  assert.equal(hit(1),true)
  assert.equal(hit(9),false)
  assert.equal(o.hp,0)
  assert.equal(hit(1),false)
  const saved=JSON.parse(JSON.stringify(f.snapshot()))
  f.restore(saved)
  f.refresh({x,z})
  assert.equal(f.at(x,z),null)
  const batch=new Batch()
  baton(batch)
  assert.ok(batch.pos.every(Number.isFinite)&&batch.idx.length/3<710)
})

test('Опера и Шкетан · купола и фронтон видны издали',()=>{
  for(const [x,z,h] of [[39.9,101.56,25.5],[18.647,114.339,32.9]]){
    assert.ok(w.solid(x,h-.014,z)&&!w.solid(x,h+.013,z))
  }
  for(const id of [3,5348]){
    const b=w.buildings[id],far=new Batch()
    silhouette(far,b)
    const y=far.pos.filter((v,i)=>i%3===1)
    assert.ok(far.pos.every(Number.isFinite)&&Math.max(...y)>(id===3?24.36:32.881))
    assert.ok(far.idx.length/3<440)
  }
  for(const detail of [false,true]){
    const g=new District(w)
    building(g,d.b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      const geom=batch.geometry()
      triangles+=geom.index.count/3
      assert.ok(geom.getAttribute('position').array.every(Number.isFinite))
      geom.dispose()
    }
    assert.ok(triangles>=9000&&triangles<(detail?17500:12500))
  }
})
