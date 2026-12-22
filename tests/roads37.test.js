import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {crossingMark,crossingRoad,dividingLine,streetMarks,missingWalk} from '../src/geo/street-marks.js'
import {Fixtures} from '../src/destruction.js'
import {paintTwoWay} from '../src/vehicles/lane-lines.js'
import {crossing} from '../src/render/streets.js'
import {turnArrows} from '../src/render/turn-arrows.js'
import {roadChunks} from '../src/render/road-tiles.js'
import data from '../public/data/world.json' with {type:'json'}
import south from '../public/data/south48.json' with {type:'json'}

const w=new World(data)
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-6,a+' != '+b)

test('All mapped crossing profiles, zebra spacing, tactile strips and approach stop lines',()=>{
  let marked=0,stops=0,omitted=0,pads=0
  for(const c of w.crossings){
    const road=crossingRoad(w,c),kind=crossingMark(w,c)
    if(!road){omitted++;continue}
    const {s}=road,r=s.r
    let bars=0,slabs=0,ribs=0,last
    const paint={strip(tint,x,z,u,v,width,y){
      if(y<.01){
        if(tint===0xe4ac40||tint===0xeebb47)slabs++
        if(tint===0xb6852b){
          close((u-x)*s.dx+(v-z)*s.dz,0)
          ribs++
        }
        return
      }
      close(width,.4)
      const length=Math.abs((u-x)*s.dx+(v-z)*s.dz)
      const side=(z-road.z)*s.dx-(x-road.x)*s.dz
      if(length<.1){
        stops++
        assert.ok(kind==='s'||kind==='S')
        close(side,dividingLine(w,r))
        const dist=(x-road.x)*s.dx+(z-road.z)*s.dz
        const end=(v-road.z)*s.dx-(u-road.x)*s.dz
        close(end,-Math.sign(dist)*r.width*.5)
        if(r.oneway)assert.ok(dist<0)
        assert.ok(Math.abs(dist)-.2>=3)
      }else{
        assert.ok(length>3.99999&&length<6)
        assert.notEqual(kind,'u')
        if(last!=null)assert.ok([.5,1].some(v=>Math.abs(side-last-v)<1e-6))
        assert.ok(Math.abs(side)+.2<r.width*.5)
        bars++;last=side
      }
    }}
    crossing({world:w,use:()=>paint},road,c,true)
    if(bars)marked++
    if(slabs){
      assert.ok(kind==='S'||kind==='N')
      assert.equal(slabs,20)
      assert.equal(ribs,100)
      pads++
    }
  }
  const access=south.crossings.map(c=>crossingRoad(w,c).s.r)
  assert.equal(access.length,3)
  assert.ok(access.every(r=>r.drive&&r.oneway))
  assert.equal(new Set(access).size,3)
  const ruem=w.crossings.filter(p=>p.sosnyPosts)
  assert.equal(ruem.length,1)
  assert.equal(crossingRoad(w,ruem[0]).s.id,1055)
  const kiosk=w.sites.shumelyova73.crossing
  assert.ok(w.crossings.includes(kiosk))
  assert.equal(crossingRoad(w,kiosk).s.id,68923)
  assert.deepEqual({marked,stops,omitted,pads},{marked:722+south.crossings.length+ruem.length+1,stops:473,omitted:1,pads:6})
})

test('Paired signs flank the crossing, a moved pole retains its v36 damage record',()=>{
  const c=w.crossings[0],road=crossingRoad(w,c),f=new Fixtures(w)
  const key='sign_16979_3702'
  f.restore([[key,0]])
  f.refresh(c)
  for(const side of [1,-1]){
    const post=f.objects.get(side===1?key:key+'_left')
    assert.ok(post&&post.signal===c)
    const x=post.x-road.x,z=post.z-road.z
    close((road.s.dx*x+road.s.dz*z)*side,-2.32)
    assert.ok((road.s.dx*z-road.s.dz*x)*side>road.s.r.width*.5)
    assert.equal(post.hp>0,side<0)
    assert.equal(f.at(post.x,post.z,.14)?.kind==='sign',side<0)
  }
})

test('Directional survey is isolated by source, no-marking and sidewalk flags match the roads',()=>{
  const asymmetric=w.roads[797]
  close(dividingLine(w,asymmetric),asymmetric.width/6)
  assert.equal(streetMarks({},asymmetric),undefined)
  close(dividingLine({},asymmetric),0)
  assert.equal(missingWalk(w,w.roads[273],-1),true)
  assert.equal(missingWalk(w,w.roads[273],1),false)
  const unmarked=w.roads[28]
  assert.equal(streetMarks(w,unmarked)[2],4)
  for(const s of w.segments)if(s.r===unmarked)paintTwoWay({world:w,use:()=>assert.fail()},s,.013)
})

test('Two-way lane lines end at pedestrian crossings, 1.5 dashes have three-length gaps',()=>{
  for(const speed of [60,90]){
    const s={a:{x:0,z:0,links:[]},b:{x:512,z:0,links:[]},len:512,dx:1,dz:0,r:{width:7,speed}}
    let last,total=0
    const group={world:{near:()=>[{x:253,z:0}]},use:()=>({strip(c,x,z,u,v,width){
      close(width,.15)
      close(u-x,speed===60?2:4)
      if(last!=null)assert.ok(x-last>=3*(u-x)-1e-6)
      assert.ok(u<=249||x>=257)
      last=u;total++
    }})}
    for(const part of roadChunks(s))paintTwoWay(group,part,.013)
    assert.ok(total>28)
  }
})

test('Only complete pairs of arrow rows fit on tagged approaches across segment boundaries',()=>{
  const rows=new Map()
  for(const road of w.segments){
    const r=road.r
    for(const s of roadChunks(road))turnArrows({world:w,use:()=>({quad(c,a,b,d,e){
      for(const p of [a,b,d,e]){
        assert.ok(p.every(Number.isFinite))
        const x=p[0]-s.a.x,z=p[2]-s.a.z
        assert.ok(Math.abs(x*s.dz-z*s.dx)<r.width/2)
      }
      if(Math.abs(Math.hypot(a[0]-b[0],a[2]-b[2])-.15)>.001)return
      const tags=streetMarks(w,r)
      assert.ok(tags[3]||tags[4])
      rows.set(r,(rows.get(r)||0)+1)
    }})},s,.013)
  }
  assert.equal(rows.size,36)
  assert.equal([...rows.values()].reduce((a,b)=>a+b,0),186)
  for(const n of rows.values())assert.equal(n%2,0)
  assert.equal(rows.get(w.roads[176]),6)
  assert.equal(rows.get(w.roads[2622]),8)
})
