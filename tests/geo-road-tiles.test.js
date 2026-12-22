import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {transitLines} from '../src/life/transit.js'
import {maxRoadSpan,roadChunks,firstDash,stripChunk} from '../src/render/road-tiles.js'
import {surfaceKind,soilStrip} from '../src/render/road-soil.js'
import {Batch} from '../src/render/mesh.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const long=world.segments.filter(s=>s.len>maxRoadSpan)
const close=(a,b,tol=1e-7)=>assert.ok(Math.abs(a-b)<tol,a+' != '+b)

test('Render subdivision leaves all OSM nodes, endpoints, bridge spans and contact wire sections intact',()=>{
  let total=0
  const first=world.sites.frontier42.firstSegment,north=world.sites.north46.firstSegment,south=world.sites.south48.firstSegment
  // Three new driveway junctions split the 272.54 m road at Nolka.
  // Check that all four sections still cover the original centreline.
  const {main}=world.sites.nolka75
  assert.equal(main.length,4)
  assert.equal(main[1],world.segments[60684])
  const a=main[0].a,b=main.at(-1).b
  const len=Math.hypot(a.x-b.x,a.z-b.z)
  close(len,272.5427122489244)
  close(main.reduce((sum,s)=>sum+s.len,0),len)
  for(const [j,s]of main.entries()){
    if(j)assert.equal(s.a,main[j-1].b)
    assert.equal(s.r,main[0].r)
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    assert.ok(s.len<=maxRoadSpan)
    assert.deepEqual(roadChunks(s),[s])
  }
  assert.equal(long.filter(s=>!s.frontier&&s.id<first).length,1566)
  assert.equal(long.filter(s=>s.id>=first&&s.id<north).length,91)
  assert.equal(long.filter(s=>s.id>=north&&s.id<south).length,159)
  assert.equal(long.filter(s=>s.id>=south).length,152)
  assert.equal(long.filter(s=>s.frontier).length,3)
  assert.ok(transitLines.every(l=>l.sections.every(s=>s.len<=maxRoadSpan)))
  for(const s of long){
    const paths=roadChunks(s)
    assert.equal(s.r.bridge,undefined)
    assert.equal(paths[0].a,s.a)
    assert.equal(paths.at(-1).b,s.b)
    let at=0,dash=3.55
    for(const p of paths){
      assert.ok(p.len<=128.000001)
      assert.equal(p.source,s)
      assert.equal(p.id,s.id)
      assert.equal(p.r,s.r)
      close(p.offset,at)
      close(firstDash(p)+at,dash)
      while(dash<at+p.len)dash+=8.2
      const center=along(s,at+p.len/2)
      const x=Math.floor(center.x/128)*128+64,z=Math.floor(center.z/128)*128+64
      assert.ok(world.near(x,z,96,'segments').includes(s))
      for(const q of [p.a,p.b])assert.ok(Math.hypot(q.x-x,q.z-z)<155)
      at+=p.len
      total++
    }
    close(at,s.len)
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
  }
  const added=long.filter(s=>s.frontier).reduce((n,s)=>n+roadChunks(s).length,0)
  assert.equal(added,10)
  const outskirts=long.filter(s=>s.id>=first&&s.id<north).reduce((n,s)=>n+roadChunks(s).length,0)
  assert.equal(outskirts,321)
  const extra=long.filter(s=>s.id>=north&&s.id<south).reduce((n,s)=>n+roadChunks(s).length,0)
  assert.equal(extra,703)
  const villages=long.filter(s=>s.id>=south).reduce((n,s)=>n+roadChunks(s).length,0)
  assert.equal(villages,628)
  assert.equal(total-added-outskirts-extra-villages,5823)
})

test('All tile cuts share the exact same road edge and repeat phase',()=>{
  for(const s of long){
    const kind=surfaceKind(s)
    let last=null
    for(const p of roadChunks(s)){
      const batch=new Batch()
      if(kind<0)stripChunk(batch,p,0xffffff,s.r.width,.013,4.7,1.35,0)
      else soilStrip({use:()=>batch},p,kind)
      assert.equal(batch.idx.length,6)
      assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
      if(last){
        for(let i=0;i<3;i++){
          close(batch.pos[i],last.pos[i+9])
          close(batch.pos[i+3],last.pos[i+6])
        }
        close(batch.tex[1],last.tex[7])
        close(batch.tex[3],last.tex[5])
      }
      last=batch
    }
  }
})

test('Earth, gravel and walking trails sample separate atlas columns. Bridges keep their decks',()=>{
  const counts=[0,0,0,0],outskirts=[0,0,0,0],north=[0,0,0,0],south=[0,0,0,0]
  for(const [i,road] of world.roads.entries()){
    const n=surfaceKind(road)
    if(road.bridge||road.passage)assert.equal(n,-1)
    if(n>=0)(i<world.sites.frontier42.firstRoad?counts:i<world.sites.north46.firstRoad?outskirts:i<world.sites.south48.firstRoad?north:south)[n]++
  }
  // The unmarked lane has one shared road. Gravel on Telmana covers
  // only three individual segments, not the entire parent street.
  assert.equal(world.roads[1345].name,'переулок Розы Люксембург')
  assert.equal(surfaceKind(world.roads[1345]),0)
  assert.equal(surfaceKind(world.roads[631]),-1)
  for(const id of [4924,4925,4926])assert.equal(surfaceKind(world.segments[id].r),2)
  assert.deepEqual(counts,[1377,84,44,190])
  // Additional streets in the city are also appended after the expansion.
  const trail=world.sites.semLots.trail
  assert.equal(trail.length,6)
  for(const s of trail)assert.equal(surfaceKind(s.r),3)
  assert.equal(surfaceKind(world.sites.nurseryAisle.r),2)
  assert.deepEqual(outskirts,[117,5,2,2+trail.length])
  assert.deepEqual(north,[115,30,0,0])
  assert.equal(surfaceKind(world.sites.eastAisle70.r),2)
  assert.equal(surfaceKind(world.sites.mosolova71.aisle[0].r),2)
  const lanes=world.sites.nolka75.lanes
  assert.equal(lanes.length,3)
  for(const [i,s]of lanes.entries()){
    assert.equal(s.a,world.sites.nolka75.main[i].b)
    assert.equal(surfaceKind(s.r),2)
    assert.ok(world.roads.indexOf(s.r)>=world.sites.south48.firstRoad)
  }
  assert.deepEqual(south,[200,5,4+lanes.length,3])
  for(const s of world.segments){
    const n=surfaceKind(s.r)
    if(n<0)continue
    const batch=new Batch()
    soilStrip({use:()=>batch},s,n)
    for(let i=0;i<8;i+=2){
      assert.equal(Math.floor(batch.tex[i]*4),n)
      assert.ok(Number.isFinite(batch.tex[i+1]))
    }
  }
})
