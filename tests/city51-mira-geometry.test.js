import {distantUraeva} from '../src/render/housing.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {miraHomes} from '../src/geo/mira51.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,search} from '../src/geo/places.js'
import {insideCar} from '../src/life/math.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'

const {first,count}=w.sites.mira51
const entries=[]
let next=first
for(const [id,address,levels,steps,rows,n=1] of miraHomes)
  for(const [j,[side,u,key]] of rows.entries())
    entries.push({id,address,levels,steps,side,u,key,n:n+j,d:w.doors[key??next++]})

test('Нумерация входов на улице Мира и в соседних кварталах, на Ураева, 5 третий подъезд выходит к бульвару',()=>{
  const list=directory(w),seen=new Set()
  assert.equal(count,11)
  assert.equal(next,first+count)
  assert.equal(entries.length,21)
  for(const {id,address,n,d,side,u} of entries){
    const tag=address+' подъезд '+n
    assert.equal(d.b.id,id,tag)
    assert.equal(d.b.addr,address,tag)
    assert.equal(d.porch.stairNo,n,tag)
    const at=edge(d.b.p,side)
    assert.ok(dist(d,at.point(u,.956))<.001,tag)
    assert.ok(d.nx*at.nx+d.nz*at.nz>.9999,tag)
    assert.ok(search(list,tag,d).some(p=>p.door===d),tag)
    assert.equal(w.layers.doors.at(d.x,d.z).filter(v=>v===d).length,1,tag)
    assert.ok(!seen.has(d.id),tag)
    seen.add(d.id)
  }
  assert.ok(w.doors[2843].nz<-.93&&w.doors[2843].porch.stairNo===3)
  assert.equal(w.doors[2843].porch.i,35)
  assert.equal(w.buildings[2434].plot,undefined)
})

test('От карманов и тротуаров к порогам можно подойти в обе стороны',async()=>{
  await walkers()
  for(const d of w.doors.filter(d=>d.b.suburbHome==='mira51')){
    const tag=d.id+' '+d.b.addr
    const q=approachPath(w,d)
    assert.ok(q?.road&&q.path.length>1,tag)
    const check=(p,y=w.floor(p.x,p.z))=>{
      stream(p)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,tag+': '+p.x+', '+p.z)
      assert.ok(!w.near(p.x,p.z,4.7,'parking').some(c=>insideCar(p,{...c,variant:2},.366)),tag)
    }
    if(d.porch){
      const s=w.steps(d.x,d.z)
      assert.ok(s&&s.porch===d.porch&&s.count===(d.b.boulevard?6:entries.find(e=>e.d===d).steps),tag)
      for(const u of [-.47,0,.47]){
        let h=0
        for(let j=0;j<=32;j++){
          const v=s.depth+.43-(s.depth-.073)*j/32,p=s.at(u,v),floor=w.floor(p.x,p.z)
          check(p,h)
          assert.ok(floor-h<=.137&&floor>=h-.002,tag+' '+h+' -> '+floor)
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

test('У фасадов есть таблички всех подъездов, каркас и геометрия обоих уровней детализации корректны',()=>{
  const ids=new Set(entries.map(q=>q.id))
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
  }
})
