import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,open,stream,walkers} from '../tools/city41/access-core.mjs'
import {gamePoint} from '../src/geo/recreation.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {yasnayaHomes} from '../src/geo/yasnaya-homes44.js'
import {playPad} from '../src/geo/courts42.js'
import {insideCar} from '../src/life/math.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {Fixtures} from '../src/destruction.js'

await walkers()
const a=w.buildings[23767],b=w.buildings[29814]
const front=edge(a.p,0),rear=edge(b.p,4)
const shelves=w.sites.recreation.filter(p=>p.kind==='veranda'&&p.x< -5150&&p.x> -5300)
const vans=w.parking.filter(p=>p.x< -5000&&p.x> -5340&&p.z< -690&&p.z> -844)
  .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))

function walk(q,r=.385){
  const at=[q.x,q.z].join(' ')
  stream(q)
  assert.ok(open(q,0),at)
  assert.ok(w.clearance(q.x,q.z,r)>1.86,at)
  assert.ok(vans.every(p=>!insideCar(q,p,r)),at)
}

test('Средина, 9А · подъезды 1–5 имеют по два выхода, 6-й находится у угла',()=>{
  assert.equal(a.doors.length,5)
  assert.equal(b.doors.length,11)
  const {first}=yasnayaHomes
  for(let i=0;i<5;i++){
    const d=w.doors[7058+i],q=w.doors[first+1+i]
    assert.equal(d.b,b)
    assert.equal(d.opposite,q)
    assert.equal(q.opposite,d)
    assert.equal(d.porch.stairNo,i+1)
    assert.equal(q.porch.stairNo,i+1)
    assert.equal(d.porch.side,'court')
    assert.equal(q.porch.side,'street')
    assert.ok(d.previousPorch&&Math.hypot(d.x-d.previousPorch.x,d.z-d.previousPorch.z)<8)
  }
  assert.equal(w.doors[first].porch.stairNo,6)
  assert.equal(w.doors[first].opposite,undefined)
  for(const d of [...a.doors,...b.doors]){
    const path=approachPath(w,d)?.path
    assert.ok(path?.length,d.label)
    for(let i=1;i<path.length;i++){
      const A=path[i-1],B=path[i]
      const n=Math.ceil(Math.hypot(A.x-B.x,A.z-B.z)/.172)
      for(let j=0;j<=n;j++){
        const t=j/n,p={x:A.x+(B.x-A.x)*t,z:A.z+(B.z-A.z)*t}
        stream(p)
        assert.ok(open(p,w.floor(p.x,p.z)),d.id+' '+[p.x,p.z])
        assert.ok(vans.every(c=>!insideCar(p,c,.39)),d.label)
      }
    }
  }
})

test('У 9А тротуар проходит вдоль задней стены, по торцу остаётся место под венткамеру',()=>{
  for(let i=-6;i<133;i+=.187){
    const p=rear.point(i,6.3)
    walk(p)
    assert.equal(w.courtSurface(p.x,p.z),'tar')
  }
  const end=edge(b.p,5)
  for(const u of [1.32,5.2,12.77]){
    const inside=end.point(u,3.54)
    assert.ok(w.blocked(inside.x,inside.z,.23))
    assert.ok(w.solid(inside.x,3.04,inside.z))
    assert.ok(!w.solid(inside.x,3.27,inside.z))
    walk(end.point(u,4.52))
  }
})

test('Семь прогулочных зон и физкультурная площадка разделяют веранды и проходы',()=>{
  assert.equal(shelves.length,8)
  for(const p of shelves){
    const center=gamePoint(p,0,0)
    walk(center)
    assert.ok(w.solid(center.x,2.61,center.z))
    assert.ok(!w.solid(center.x,2.93,center.z))
    const side=gamePoint(p,p.width*.5-.073,0)
    assert.ok(w.blocked(side.x,side.z,.12))
    for(const direction of [-1,1]){
      const q=gamePoint(p,0,direction*2.39)
      assert.ok(Math.abs(w.clearance(q.x,q.z,.01)-(2.547-direction*.189))<.096)
    }
    for(let t=-3;t<1.38;t+=.13)walk(gamePoint(p,0,t))
    assert.equal(w.blocked(center.x,center.z,.14),false)
    const pad=gamePoint(p,0,-8.13)
    assert.ok(playPad(w,pad.x,pad.z))
    assert.equal(shoeSurface({world:w},{},pad.x,pad.z),p.style===0&&p.x> -5250?'tar':'sand')
  }
})

test('Входы со стороны трёх дорожек остаются открытыми и при полной парковке двора',()=>{
  for(let u=-4.61;u<=111.95;u+=.137)walk(front.point(u,10.05))
  for(let d=1.36;d<=41.2;d+=.135)walk(front.point(-4.6,d))
  for(let d=5.1;d<=37.28;d+=.147)walk(front.point(52.17,d))
  for(let d=37.28;d<=53.88;d+=.131)walk(front.point(52.17+4.96*(d-37.28)/16.6,d))
  for(let u=4.5;u<100;u+=.134)walk(front.point(u,5.57))
})

test('Зелёные секции используют реальную ширину. После поломки остаётся только свой проём',()=>{
  let panel
  assert.ok(w.sites.schoolFence.length>70)
  const keys=new Set()
  for(const p of w.sites.schoolFence){
    stream(p)
    const f=fixtures.at(p.x,p.z,.036)
    assert.equal(f?.kind,'picket')
    assert.equal(f.width,p.width)
    assert.equal(p.finish,3)
    assert.ok(!w.parkingLane(p.x,p.z,.37))
    assert.ok(vans.every(c=>!insideCar(p,c,.37)))
    keys.add(f.id)
    if(p.width>2)panel=p
  }
  assert.equal(keys.size,w.sites.schoolFence.length)
  const first=new Fixtures(w),restored=new Fixtures(w)
  first.refresh(panel)
  const o=first.at(panel.x,panel.z,.12)
  assert.ok(first.damage(o,90,{x:1,z:0}))
  restored.restore(first.snapshot())
  restored.refresh(panel)
  assert.equal(restored.at(panel.x,panel.z,.38),null)
})
