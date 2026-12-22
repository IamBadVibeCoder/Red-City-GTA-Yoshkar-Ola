import test from 'node:test'
import assert from 'node:assert/strict'
import {w,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,search} from '../src/geo/places.js'
import {insideCar} from '../src/life/math.js'
import {distantUraeva} from '../src/render/housing.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import survey from '../src/geo/kirova50.json' with {type:'json'}

const {first,count}=w.sites.kirova50
const entries=[]
let next=first
for(const [id,address,levels,steps,rows,n] of survey.profiles)
  for(const [j,[side,u,key]] of rows.entries())
    entries.push({id,address,levels,steps,side,u,key,n:n+j,d:w.doors[key??next++]})


test('Номера подъездов идут по всем частям дома, два выхода одной лестницы имеют один адрес',()=>{
  const list=directory(w),seen=new Set(),places=new Map()
  assert.equal(count,26)
  assert.equal(next,first+count)
  assert.equal(entries.length,103)
  for(const {id,address,n,d,side,u} of entries){
    const tag=address+' подъезд '+n
    assert.equal(d.b.id,id,tag)
    assert.equal(d.b.addr,address,tag)
    assert.equal(d.porch.stairNo,n,tag)
    const at=edge(d.b.p,side)
    assert.ok(dist(d,at.point(u,.956))<.001,tag)
    assert.ok(d.nx*at.nx+d.nz*at.nz>.9999,tag)
    const found=search(list,tag,d)
    assert.ok(found.some(p=>p.door===d||d.opposite&&p.door===d.opposite),tag)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,tag)
    assert.ok(!seen.has(d.id),tag)
    seen.add(d.id)
    if(places.has(tag))assert.equal(places.get(tag).opposite?.id,d.id,tag)
    else places.set(tag,d)
  }
  assert.equal(places.size,97)
  assert.equal(new Set(entries.map(q=>q.address)).size,15)
  assert.equal(new Set(entries.map(q=>q.id)).size,25)
  const doors=entries.filter(q=>q.id===3233)
  assert.deepEqual(doors.map(q=>q.n),[2,3,4,5,6])
  for(const {d}of doors)assert.equal(d.porch.i,3)
})
test('На ступенях и вдоль каждого подхода хватает места пешеходу рядом с припаркованными машинами',async()=>{
  await walkers()
  for(const d of w.doors.filter(d=>d.b.suburbHome==='kirova50')){
    const tag=d.id+' '+d.b.addr
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>1,tag)
    const check=(p,y=w.floor(p.x,p.z))=>{
      stream(p)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,tag)
      assert.ok(!w.near(p.x,p.z,4.7,'parking').some(c=>insideCar(p,{...c,variant:2},.366)),tag)
    }
    if(d.porch){
      const s=w.steps(d.x,d.z)
      assert.ok(s&&s.porch===d.porch&&s.count===(d.b.boulevard?4:2),tag)
      for(const u of [-.47,0,.47]){
        let h=0
        for(let j=0;j<=16;j++){
          const v=s.depth+.43-(s.depth-.073)*j/16,p=s.at(u,v),floor=w.floor(p.x,p.z)
          check(p,h)
          assert.ok(floor-h<=.128&&floor>=h-.002,tag)
          h=floor
          const lane=w.nearest(p.x,p.z,5,r=>r.r.drive)
          if(v<=s.depth&&lane)assert.ok(lane.d>=lane.s.r.width*.5+.38,tag)
        }
      }
    }
    for(let i=1;i<q.path.length;i++){
      const a=q.path[i-1],b=q.path[i],n=Math.max(1,Math.ceil(dist(a,b)/.159))
      for(let j=0;j<=n;j++)check({x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n})
    }
  }
})

test('Номера подъездов различимы с обеих сторон сквозных лестниц, табличка 19А относится к пристройке',()=>{
  const ids=new Set(entries.map(q=>q.id).concat([29761,29762]))
  for(const id of ids)for(const detail of [false,true]){
    const b=w.buildings[id],mesh=new District(w)
    building(mesh,b,detail)
    if(b.boulevard&&!detail)distantUraeva(mesh.use('plain'),{sites:{boulevard:[b]}})
    if(!b.boulevard)assert.equal(styleFor(b).med.address,b.addr)
    assert.ok(mesh.batches.size,id)
    for(const v of mesh.batches.values()){
      assert.ok(v.pos.every(Number.isFinite)&&v.rgb.every(Number.isFinite),id)
      assert.ok(v.idx.every(k=>k>=0&&k*3<v.pos.length),id)
    }
    if(!detail)continue
    const label=b.boulevard?'№ ':'ПОДЪЕЗД '
    const expected=b.doors.filter(d=>d.porch).map(d=>label+d.porch.stairNo).sort()
    const signs=mesh.signs.map(s=>s[0])
    assert.deepEqual(signs.filter(s=>s.startsWith(label)).sort(),expected,b.addr)
    if(id===29761)assert.ok(signs.includes('19А')&&signs.includes('19'))
  }
})
test('У Луначарского, 91 над примыкающей кровлей магазина остаются окна жилой секции',()=>{
  const b=w.buildings[30210],mesh=new District(w)
  building(mesh,b,true)
  const e=edge(b.volumes[0].p,16)
  const {pos}=mesh.batches.get('district')
  let points=0
  for(let i=0;i<pos.length;i+=3){
    const x=pos[i]-e.x,y=pos[i+1],z=pos[i+2]-e.z
    const u=Math.cos(e.angle)*x+Math.sin(e.angle)*z,v=e.nx*x+e.nz*z
    if(u>1&&u<e.length-1&&v>.057&&v<.87&&y>5&&y<15)points++
  }
  assert.ok(points>=36)
})
test('У арки Кирова, 9 можно полностью обойти круглый сквер с тремя лавками',async()=>{
  await walkers()
  const s=w.segments[51794],c=along(s,s.len-9.34,-4.62)
  assert.equal(w.sites.courts42.benches.filter(p=>dist(c,p)<4).length,3)
  for(let i=0;i<144;i++){
    const a=i/72*Math.PI,p={x:c.x+4.076*Math.cos(a),z:c.z+4.076*Math.sin(a)}
    stream(p)
    assert.ok(open(p,w.floor(p.x,p.z)))
    assert.equal(w.courtSurface(p.x,p.z),'stone')
  }
})
