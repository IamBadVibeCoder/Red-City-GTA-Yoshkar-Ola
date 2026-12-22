import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along} from '../src/geo/index.js'
import {roadPaving} from '../src/render/road-deck.js'
import {deckSkin} from '../src/geo/road-deck.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {bridgeModel,spanPaving} from '../src/render/river-bridges.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),crossings=w.sites.riverBridges
const walking=crossings.filter(b=>b.walk),driving=crossings.filter(b=>!b.walk)

test('River crossings link both mapped banks, including approaches and curved crowns',()=>{
  assert.equal(walking.length,3)
  assert.equal(driving.length,3)
  assert.equal(w.roads[3045].width,4.5)
  assert.equal(w.roads[4557].width,8)
  const theatre=walking.find(b=>b.id===4557)
  assert.ok(Math.abs(theatre.joints[2]-theatre.joints[1]-84)<1e-8)
  for(const b of walking){
    let last=0
    for(let t=-b.first-.7;t<=b.length+b.last+.7;t+=.168){
      const p=b.at(t),h=w.floor(p.x,p.z)
      assert.ok(Math.abs(h-b.deck(t))<1e-5,b.name+' '+t)
      assert.ok(Math.abs(h-last)<.031)
      assert.ok(!w.blocked(p.x,p.z,.72,last),b.name+' '+t)
      assert.ok(!w.wet(p.x,p.z,.39),b.name+' '+t)
      if(h>.06){
        assert.ok(w.ramp(p.x,p.z))
        assert.ok(w.solid(p.x,h-.053,p.z))
        assert.equal(w.solid(p.x,h+1.23,p.z),false)
      }
      last=h
    }
    assert.equal(last,0)
    for(const v of [b.left,b.right]){
      const p=b.at(.47*b.length,v),y=b.deck(.47*b.length)
      assert.ok(w.blocked(p.x,p.z,.21,y))
      assert.ok(w.solid(p.x,y+.67,p.z))
      assert.equal(w.solid(p.x,y+1.45,p.z),false)
      assert.equal(w.blocked(p.x,p.z,.22,y,false,y+1.58),false)
    }
  }
  assert.equal(w.walkSpan(-620,1370),0)
})
test('Both Gogol switchbacks follow the actual OSM links without height jumps',()=>{
  const links=w.segments.filter(s=>s.r.spanApproach)
  assert.equal(links.filter(s=>s.r.type==='footway').length,14)
  assert.equal(links.filter(s=>s.r.type==='steps').length,4)
  for(const s of links){
    let prev=w.floor(s.a.x,s.a.z)
    const n=Math.ceil(s.len/.15)
    for(let j=0;j<=n;j++){
      const p=along(s,j*s.len/n),height=w.floor(p.x,p.z,prev)
      assert.ok(Math.abs(height-prev)<.044,s.id+' '+j+' '+prev+' → '+height)
      assert.ok(!w.blocked(p.x,p.z,.33,prev),s.id+' '+j)
      prev=height
    }
  }
})
test('Every lane and the six parallel sidewalks have continuous surfaces above water',()=>{
  const roads=w.segments.filter(s=>s.r.river&&s.r.type!=='pedestrian')
  assert.equal(roads.filter(s=>!s.r.drive).length,6)
  for(const s of roads){
    for(let t=0;t<s.len;t+=.49){
      const p=along(s,t)
      assert.ok(!w.wet(p.x,p.z,.3),s.id+' '+t)
      assert.ok(!w.blocked(p.x,p.z,.33),s.id+' '+t)
      const b=w.roadDeck(p.x,p.z),height=w.floor(p.x,p.z)
      assert.equal(b.id,s.r.river)
      assert.ok(Math.abs(height-b.height(p.x,p.z))<1e-6)
      const n=s.r.drive?s.r.lanes:1
      for(let lane=0;lane<n;lane++){
        const d=((lane+.5)/n-.5)*s.r.width
        const x=p.x-d*s.dz,z=p.z+d*s.dx
        const h=w.floor(x,z)
        assert.ok(!w.blocked(x,z,s.r.drive?1.31:.38,h,s.r.drive),[s.id,lane,t])
        assert.ok(Math.abs(h-b.height(x,z))<1e-6)
        if(h>.024){
          assert.equal(w.walkSpan(x,z),h)
          assert.equal(w.walkSurface(x,z),h+deckSkin)
          assert.ok(w.ramp(x,z))
          assert.ok(w.solid(x,h-.014,z))
          assert.equal(w.solid(x,h+1.21,z),false)
        }
      }
    }
  }
})
test('Road profiles are smooth at both abutments and the broad phase covers a full bus',()=>{
  assert.equal(w.roadDeck(0,0),null)
  for(const b of driving){
    const L=b.length,center=L/2
    if(b.id===92){
      assert.equal(b.radius,2870)
      for(const [i,length] of [31.4,42.1,31.4].entries())
        assert.ok(Math.abs(b.joints[i+1]-b.joints[i]-length)<1e-6)
      assert.equal(b.gap,1.8)
    }
    const crown=(b.outer[0]+b.outer[1])*.5
    for(const v of [b.left,b.outer[0]+1.5,crown,b.outer[1]-1.5,b.right]){
      assert.ok(b.deck(center,v)>.70&&b.deck(center,v)<1.32)
      for(const t of [-7.99,L+7.99,-.034,L+.034]){
        const p=b.at(t,v)
        assert.equal(w.roadDeck(p.x,p.z),b)
        assert.equal(w.walkSpan(p.x,p.z),0)
      }
      for(const t of [-8.01,L+8.01]){
        const p=b.at(t,v)
        assert.equal(w.roadDeck(p.x,p.z),null)
      }
      for(let i=0;i<800;i++){
        const t=L*i/800
        const d=b.deck(t+.01,v)-b.deck(t,v)
        assert.ok(Math.abs(d)<.000424,[b.id,t,v,d])
        assert.ok(Math.abs(b.deck(t,v)-b.deck(L-t,v))<1e-7)
      }
    }
    for(const sign of [-1,1]){
      const v=b.outer[sign>0?1:0]
      assert.ok(Math.abs(b.deck(center,v-sign*2)-b.deck(center,v-sign)-.017)<1e-6)
      const p=b.at(center,v)
      assert.ok(w.blocked(p.x,p.z,.12))
      assert.ok(w.solid(p.x,b.deck(center,v)+.48,p.z))
      assert.equal(w.solid(p.x,b.deck(center,v)+1.08,p.z),false)
    }
  }
})
test('Detailed and distant bridge geometry stays finite and retains river lights',()=>{
  assert.equal(walking.reduce((n,b)=>n+b.lamps.length,0),76)
  assert.equal(walking.reduce((n,b)=>n+b.underlights.length,0),62)
  for(const b of crossings){
    let near
    for(const detail of [true,false]){
      const f=new DistrictBatch(),lights=new DistrictBatch()
      bridgeModel(f,b,detail,lights)
      assert.ok(f.count>0&&f.pos.every(Number.isFinite)&&lights.pos.every(Number.isFinite))
      const total=(f.idx.length+lights.idx.length)/3
      assert.ok(total<22000,b.name+' '+total)
      if(detail)near=total
      else assert.ok(total<near*.24,b.name+' '+total)
      if(b.walk)assert.ok(lights.count>0)
    }
    if(b.walk){
      const surface=new DistrictBatch()
      const g={world:w,use:()=>surface}
      for(const s of w.segments.filter(s=>s.r.river===b.id))spanPaving(g,s)
      assert.ok(surface.count>0&&surface.pos.every(Number.isFinite))
      const p=surface.pos
      for(let j=0;j<p.length;j+=3)assert.ok(Math.abs(w.walkSpan(p[j],p[j+2])+.031-p[j+1])<.001)
    }
  }
})
test('Road, paving and lane markings follow the same profiles as wheel contact',()=>{
  for(const b of driving){
    const batches={}
    const g={world:w,use:k=>batches[k]??=new DistrictBatch()}
    for(const s of w.segments.filter(s=>s.r.river===b.id))roadPaving(g,s)
    assert.deepEqual(Object.keys(batches).sort(),['paving','stripes','tar'])
    let triangles=0
    for(const [name,batch] of Object.entries(batches)){
      const p=batch.pos
      assert.ok(batch.count>0)
      triangles+=batch.idx.length/3
      for(let j=0;j<p.length;j+=3){
        const x=p[j],z=p[j+2],h=b.height(x,z)+deckSkin+(name==='stripes'?.012:0)
        assert.ok(Math.abs(h-p[j+1])<.00008,b.name+' '+name)
      }
    }
    assert.ok(triangles<3000)
  }
})
test('Visible treads retain the same 13 risers on both banks and continuous wheel ramps',()=>{
  for(const b of walking.filter(v=>v.rise>0))for(const side of [-1,1]){
    const L=side<0?b.first:b.last
    const n=13
    for(let i=0;i<n;i++){
      const length=(L-1.955)/n
      const t=(side<0?0:b.length)+side*(1.325+length*(i+.5))
      const q=t+side*length*.18
      const expected=b.rise*(1-(i+.5)/n)+.024
      for(const u of [t,q]){
        const p=b.at(u),h=w.walkSurface(p.x,p.z)
        assert.ok(Math.abs(h-expected)<1e-5,b.name+' '+i)
        const v=b.at(u,b.width*.5-.338)
        assert.ok(Math.abs(w.walkSurface(v.x,v.z)-b.deck(u)-.073)<1e-5)
      }
    }
  }
})

test('The five named pedestrian bridges and every OSM footbridge have a dry, walkable centreline',()=>{
  const keys=['footway','path','pedestrian','steps','cycleway','bridleway']
  const rows=w.roads.filter(r=>r.bridge&&!r.drive&&!r.inferredBridge)
  assert.equal(rows.filter(r=>keys.includes(r.type)).length,70)
  assert.equal(rows.length,71)
  const segments=w.segments.filter(s=>rows.includes(s.r))
  assert.equal(segments.length,104)
  for(const [id,name,ids] of [
    [4557,'Театральный мост',[29331,29332]],
    [3045,'Воскресенский мост',[21158]],
    [4242,'Гоголевский мост',[27325]],
    [138,'Парковый мост',[1204]],
    [12085,'Понтонный мост',[68497,68498,68499]]
  ]){
    const road=w.roads[id]
    assert.equal(road.name,name)
    assert.deepEqual(segments.filter(s=>s.r===road).map(s=>s.id),ids)
    for(const j of ids){
      const s=w.segments[j]
      assert.ok(s.a.links.length>1&&s.b.links.length>1,name)
    }
  }
  let length=0
  for(const s of segments){
    const r=s.r,high=r.riverWalk||r.viaduct||r.walkbridge||r.river
    for(let d=0;d<s.len;d+=.145){
      const {x,z}=along(s,d),y=w.floor(x,z,high?8:0)
      assert.ok(!w.wet(x,z,.34),s.id+' water '+d)
      assert.ok(!w.blocked(x,z,.34,y),s.id+' blocked '+d)
    }
    length+=s.len
  }
  const path=segments.find(s=>s.r.osm===972353289)
  assert.ok(path&&Math.abs(path.len-Math.hypot(17.3,41.6))<.001)
  assert.ok(length-path.len>3187&&length-path.len<3188)
})
