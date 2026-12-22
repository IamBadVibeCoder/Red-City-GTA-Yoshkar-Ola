import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import {railway} from '../src/render/railway.js'
import {locomotive} from '../src/render/locomotive.js'
import {station,hall} from '../src/render/civic.js'
import {Batch,disposeGroup} from '../src/render/mesh.js'
import {Group} from 'three'

const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const bridge=w.sites.overpass
const lerp=(a,b,t)=>a+(b-a)*t
const point=(s,t)=>[lerp(s.a.x,s.b.x,t),lerp(s.a.z,s.b.z,t)]
const all=new Set([...w.layers.railways.bins.values()].flat())
test('Railway tiles follow the 190 original OSM lines and 27 more in Пемба and Сурок, ten platforms and five bridges',()=>{
  assert.equal(w.rails.length,217)
  let d=0
  for(const p of w.rails)
    for(let i=2;i<p.length;i+=2)d+=Math.hypot(p[i]-p[i-2],p[i+1]-p[i-1])
  assert.ok(Math.abs(w.sites.railLength-d)<.01)
  assert.ok(d>161700&&d<161800)
  const list=[...all]
  assert.equal(new Set(list.map(s=>s.platform).filter(Boolean)).size,10)
  assert.ok(list.some(s=>s.platform===840891832))
  assert.equal(new Set(list.map(s=>s.bridge).filter(Boolean)).size,5)
  assert.equal(list.filter(s=>s.crossing).length,44)
  assert.ok(list.some(s=>s.crossing&&s.x===9563.2&&s.z===13342.2))
  assert.equal(list.filter(s=>s.buffer).length,21)
  for(const s of list.filter(s=>s.a)){
    assert.ok(s.len>0&&s.len<=51.01)
    assert.ok(w.rail(s.x,s.z))
    if(s.bridge)assert.ok(!w.wet(s.x,s.z,.31))
  }
})

test('Station stairs and both spans are continuous in either direction',()=>{
  assert.equal(bridge.flights.length,11)
  for(const reverse of [false,true]){
    let ground=0,peak=0
    const list=reverse?[...bridge.flights].reverse():bridge.flights
    for(const s of list){
      const n=Math.ceil(s.len/.147)
      for(let i=0;i<=n;i++){
        const [x,z]=point(s,reverse?1-i/n:i/n)
        assert.ok(w.ramp(x,z))
        assert.ok(!w.blocked(x,z,.461,ground))
        const h=w.floor(x,z,ground)
        assert.ok(Math.abs(h-ground)<.04)
        peak=Math.max(peak,h)
        ground=h
      }
      for(const rail of s.sides)
        assert.ok(w.blocked(...point(rail,.5),.34,(s.a.y+s.b.y)/2))
    }
    assert.equal(peak,bridge.high)
    assert.equal(ground,0)
  }
  for(const p of [bridge.line[0],bridge.line.at(-1)]){
    assert.ok(!w.blocked(p.x,p.z,.388))
    assert.ok(w.blocked(p.x,p.z,.86))
  }
  for(const p of bridge.columns)assert.ok(!w.rail(p.x,p.z,.16))
  const road=w.nearest(-693.2,1391.9,8)
  assert.ok(road)
  assert.ok(!w.blocked(road.x,road.z,1.05))
  assert.equal(w.floor(road.x,road.z,0),0)
  assert.equal(w.floor(road.x,road.z,bridge.high),bridge.high)
  assert.equal(w.floor(0,0),0)
  assert.equal(w.ramp(0,0),false)
})

test('Station and Yubileynaya Square surfaces have complete finite geometry',()=>{
  const {culture,hall:office,station:terminal,fountain,canopies,civicLamps}=w.sites
  assert.ok(w.blocked(fountain.x,fountain.z,.33))
  assert.equal(canopies.length,4)
  assert.equal(culture.doors[0].id,650)
  assert.ok(!w.blocked(-5348.34,81.7,.42))
  assert.ok(civicLamps.length>=20)
  const valid=batch=>{
    assert.ok(batch.pos.length)
    for(const k of ['pos','tex','rgb'])assert.ok(batch[k].every(Number.isFinite))
    assert.ok(batch.idx.every(i=>i>=0&&i*3<batch.pos.length))
  }
  for(const detail of [false,true]){
    const g=new District(w)
    for(const b of [culture,office,terminal])building(g,b,detail)
    railway(g,-660,1360,()=>true,detail)
    assert.ok(g.batches.has('ballast'))
    assert.ok(g.batches.has('walkGlass'))
    assert.ok(g.batches.has('plaza'))
    for(const batch of g.batches.values())valid(batch)
  }
  const group=new Group()
  const b=new Batch()
  station(b,w,group,()=>null)
  hall(b,w,group)
  valid(b)
  disposeGroup(group)
})

test('L-1843 stands on its mapped plinth with both walks and the kitten accessible',()=>{
  const s=w.sites.locomotive
  assert.equal(s.way,1422232551)
  assert.ok(Math.hypot(s.x+602.6,s.z-1289.2)<.01)
  assert.ok(Math.abs(s.len-24.61)<.01)
  assert.ok(s.dx>0&&s.dz>0)
  for(let u=-12.3;u<=12.31;u+=.34){
    const p=s.at(u,0)
    assert.ok(w.blocked(p.x,p.z,.32))
    assert.ok(w.rail(p.x,p.z))
    for(const k of [-1,1]){
      const q=s.at(u,k*3.59)
      assert.ok(!w.blocked(q.x,q.z,.521))
    }
  }
  assert.ok(!w.blocked(-604.01,1297.802,.421))
  assert.ok(w.blocked(-604,1298.7,.141))
  for(const detail of [false,true]){
    const g=new District(w)
    locomotive(g,s,detail)
    const b=g.use('plain')
    assert.ok(b.idx.length/3<(detail?8000:1150))
    assert.ok(b.pos.every(Number.isFinite))
    assert.ok(g.signs.filter(a=>a[0]==='Л-1843').length===2)
  }
})
