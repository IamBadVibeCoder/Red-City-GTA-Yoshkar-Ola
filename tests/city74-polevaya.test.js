import test from 'node:test'
import assert from 'node:assert/strict'
import {Ray,Vector3} from 'three'
import {World} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {tileUV} from '../src/render/district-textures.js'
import {narrowSpans74,narrowSpan74} from '../src/render/narrow-spans74.js'
import {styleFor} from '../src/render/district.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const north=w.buildings[1322],south=w.buildings[1323],span=north.spans[0]
const east=edge(span.p,3),west=edge(span.p,1)
const a=east.point(east.length/2),b=west.point(west.length/2)
const line=(t,off)=>new Vector3(a.x+(b.x-a.x)*t+east.nz*off,0,a.z+(b.z-a.z)*t-east.nx*off)

// Cast at the actual graded batches used by both levels of detail.
// Looking at the building metadata alone misses a black or absent panel.
function firstSurface(group,start,end){
  const dir=end.clone().sub(start),max=dir.length()
  const ray=new Ray(start,dir.normalize())
  const x=new Vector3(),y=new Vector3(),z=new Vector3(),p=new Vector3()
  let match=null
  for(const [name,batch]of group.batches){
    const {idx,pos}=batch
    for(let i=0;i<idx.length;i+=3){
      x.fromArray(pos,idx[i]*3)
      y.fromArray(pos,idx[i+1]*3)
      z.fromArray(pos,idx[i+2]*3)
      if(!ray.intersectTriangle(x,y,z,false,p))continue
      const d=p.distanceTo(start)
      if(d>max||match&&d>=match.d)continue
      const k=idx[i]
      match={name,d,uv:batch.tex.slice(k*2,k*2+2),rgb:batch.rgb.slice(k*3,k*3+3)}
    }
  }
  return match
}

test('Полевая 5. Между подъездами №2 и №3 остаются открытый проход и перекрытие на 3,80 м',()=>{
  assert.equal(w.doors[8433].b,south)
  assert.equal(w.doors[8434].b,north)
  assert.ok(east.length>2.2&&west.length>2.2)
  assert.equal(span.base,3.8)
  assert.equal(span.h,16.1)
  for(const offset of [-.47,0,.47])for(let i=-10;i<=210;i++){
    const {x,z}=line(i/200,offset)
    assert.equal(w.blocked(x,z,.415),false)
    assert.equal(w.solid(x,1.96,z),false)
    if(i>0&&i<200){
      assert.equal(w.clearance(x,z,.233),span.base)
      assert.equal(w.solid(x,3.8,z),true)
    }
  }
})

test('У Полевой 3 панельный фасад, у обеих секций дома 5 кирпичный. Под домом проходит только пешеходная дорожка',()=>{
  const three=w.buildings[1349],profile=styleFor(three)
  assert.equal(three.addr,'Полевая улица, 3')
  assert.equal(three.spans?.length||0,0)
  assert.equal(three.porches.length,4)
  assert.ok(profile.panel&&profile.tile===2&&profile.far===50)
  for(const block of [north,south]){
    const p=styleFor(block)
    assert.equal(block.addr,'Полевая улица, 5')
    assert.ok(!p.panel&&p.masonry&&p.tile===1&&p.far===40)
  }
  assert.equal(north.spans.length,1)
  assert.equal(south.spans?.length||0,0)
  const lane=w.segments[86903]
  assert.equal(lane.r.type,'footway')
  assert.equal(lane.r.drive,false)
  assert.ok(Math.hypot(a.x-lane.b.x,a.z-lane.b.z)<.06)
  assert.ok(Math.hypot(b.x-lane.a.x,b.z-lane.a.z)<.06)
})

for(const detail of [true,false])test('Четыре светлых этажа с красными поясами с двух сторон прохода, без отдельной текстуры кирпича, detail='+detail,()=>{
  const group=new District(w)
  for(const block of [north,south])gradedBuilding(group,block,detail)
  assert.ok(!group.batches.get('brickwork')?.pos.length)
  assert.ok(!group.batches.get('panel')?.pos.length)
  const brick=tileUV(1).map(Math.fround)
  function sample(e,u,y){
    const {x,z}=e.point(u)
    const hit=firstSurface(group,new Vector3(x+2*e.nx,y,z+2*e.nz),new Vector3(x-.5*e.nx,y,z-.5*e.nz))
    assert.equal(hit?.name,'district')
    return hit
  }
  function checkBrick(hit,red){
    if(red)assert.ok(hit.rgb[0]>hit.rgb[1]*2&&hit.rgb[1]>hit.rgb[2])
    else assert.ok(hit.rgb.every(n=>n>100))
    assert.ok(hit.uv[0]>=brick[0]&&hit.uv[0]<=brick[2]&&hit.uv[1]>=brick[1]&&hit.uv[1]<=brick[5])
  }
  for(const e of [east,west])for(const red of [false,true]){
    const heights=red?[4.08,7.14,10.22,13.42]:[5.24,8.35,11.31,14.61]
    for(const y of heights){
      const hit=sample(e,e.length/2,y)
      assert.ok(Math.abs(hit.d-2)<.002)
      checkBrick(hit,red)
    }
  }
  // The striped return along the drive differs from the rows of windows
  // on the main road. Test the actual triangles, including the coarse view.
  const side=edge(south.p,4),road=edge(north.p,19)
  checkBrick(sample(side,side.length*.67,4.23),true)
  checkBrick(sample(side,side.length*.67,5.51),false)
  const glass=sample(road,road.length*.3,8.65)
  assert.ok(detail?glass.uv[1]>=.6&&glass.uv[1]<.7:glass.uv[1]>=.5&&glass.uv[1]<.6)
  for(const offset of [-.47,0,.47]){
    for(const y of [1.73,3.72])assert.equal(firstSurface(group,
      line(-.05,offset).setY(y),line(1.05,offset).setY(y)),null)
    const cap=firstSurface(group,line(.5,offset).setY(1.65),line(.5,offset).setY(4.01))
    assert.equal(cap?.name,'plain')
    assert.ok(Math.abs(cap.d+1.65-span.base)<.002)
  }
})

test('Ещё 30 узких перемычек используют атлас жилой секции, не меняя исходные отметки проёма',()=>{
  assert.equal(narrowSpans74.length,30)
  const checked=new Set()
  for(const [id,x,z,len,top]of narrowSpans74){
    const b=w.buildings[id],profile=styleFor(b)
    const s=b.spans.find(s=>s.p[0]===x&&s.p[1]===z)
    assert.ok(s&&s.p.length===len&&s.h===top&&s.base===3.8,String(id))
    const points=[]
    for(let i=0;i<len;i+=2)points.push([s.p[i],s.p[i+1]])
    const width=Math.min(...points.map((_,i)=>{
      const e=edge(s.p,i)
      if(e.length<.6)return Infinity
      const d=points.map(([x,z])=>(x-e.x)*e.nx+(z-e.z)*e.nz)
      return Math.max(...d)-Math.min(...d)
    }))
    assert.ok(width>2.1&&width<2.45,id+' '+width)
    for(const detail of [false,true]){
      const group=new District(w)
      assert.equal(narrowSpan74(group,b,s,detail,styleFor),true,String(id))
      const face=group.batches.get('district')
      assert.equal(face.tex[0],Math.fround(tileUV(profile.tile)[0]))
      assert.ok(face.rgb.some(c=>c>30))
      assert.ok(face.pos.every(Number.isFinite))
      assert.ok(!group.batches.has('brickwork')&&!group.batches.has('panel'))
      const corners=new Set()
      for(let j=0;j<face.pos.length;j+=3){
        const y=face.pos[j+1]
        assert.ok(y>=s.base-.001&&y<=top+.001)
        for(const [i,[x,z]]of points.entries())if(Math.hypot(x-face.pos[j],z-face.pos[j+2])<.001){
          if(Math.abs(y-s.base)<.001)corners.add(i)
          if(Math.abs(y-top)<.001)corners.add(i+len)
        }
      }
      assert.equal(corners.size,len,String(id))
    }
    assert.equal(narrowSpan74(new District(w),b,{...s,base:3.85},true,styleFor),false)
    checked.add(s)
  }
  assert.equal(checked.size,30)
})
