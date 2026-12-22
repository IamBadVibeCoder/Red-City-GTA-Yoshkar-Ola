import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,open,stream,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {building,District} from '../src/render/buildings.js'
import {gamePoint,recreationClearance} from '../src/geo/recreation.js'
import {archedHeight} from '../src/geo/nursery-east44.js'
import {directory,search} from '../src/geo/places.js'
import {playPad} from '../src/geo/courts42.js'
import grounds from '../src/geo/nursery-east44.json' with {type:'json'}

await walkers()
const sites=[1434,68,564,446,447,471].map(id=>w.buildings[id])
const bays=w.sites.nurseryEast
const arches=w.sites.recreation.filter(p=>p.kind==='archedShelter')
const shades=[...bays,...arches]
const parked=q=>w.near(q.x,q.z,4,'parking').some(c=>insideCar(q,{...c,variant:2},.415))


test('Мира, 3-я Целинная, Кирова, Земнухова, Добролюбова и Либкнехта сохраняют прежние двери',()=>{
  assert.deepEqual(sites.map(b=>b.doors.map(d=>d.id)),[[654],[7562],[292],[251],[252],[257]])
  assert.equal(arches.length,11)
  assert.equal(bays.length,14)
  const ids=new Set(bays.map(p=>p.building))
  assert.equal(ids.size,7)
  const places=directory(w),lib=w.buildings[447]
  assert.match(w.doors[252].tenants[0].name,/Ёлочка/)
  for(const name of ['Белоснежка','Ёлочка Либкнехта','детский сад 55','Карла Либкнехта, 78А']){
    assert.ok(search(places,name,lib).some(p=>p.door===w.doors[252]),name)
  }
  assert.ok(search(places,'Белоснежка',lib).some(p=>p.door?.id===460))
  for(const id of ids){
    const b=w.buildings[id]
    assert.ok(b.openShelter&&b.type==='yes'&&b.doors.length===0)
    assert.equal(b.p.length,16)
    assert.equal(b.eastBays.length,2)
    for(const p of b.eastBays){
      assert.ok(bays.includes(p)&&recreationClearance(w,p.x,p.z))
      assert.ok(playPad(w,p.x,p.z)?.pitch)
    }
  }
})

test('Через пролёты Крепыша и Лесной сказки можно пройти под крышей. Все скаты, скамьи и стойки имеют коллизию',()=>{
  for(const p of shades){
    const X=p.width/2,Z=p.depth/2,arch=p.kind==='archedShelter'
    const pole=gamePoint(p,arch?X*.4:-p.end*.664,-Z+.104)
    const bench=gamePoint(p,0,Z-.48)
    assert.ok(w.blocked(pole.x,pole.z,.138)&&w.blocked(bench.x,bench.z,.12))
    for(let d=-Z-1.6;d<Z-1.22;d+=.153){
      const q=gamePoint(p,0,d)
      stream(q)
      assert.ok(open(q,0)&&!parked(q),p.building+' '+d)
      assert.ok(w.clearance(q.x,q.z,.23)>1.86)
      if(d<=-Z)continue
      const h=arch?archedHeight(p,d):2.563
      assert.ok(w.solid(q.x,h-.072,q.z))
      assert.ok(!w.solid(q.x,h+.263,q.z))
    }
    if(!arch)for(const t of [.135,.352,.756]){
      const q=gamePoint(p,p.end*(X-1.383+t*1.443),0)
      const h=2.563-t*1.87
      assert.ok(w.solid(q.x,h-.072,q.z))
      assert.ok(!w.solid(q.x,h+.261,q.z))
    }
  }
})

test('Наружный марш на 3-й Целинной, 29 проходим в обоих направлениях вплоть до верхней площадки',()=>{
  const s=w.buildings[1434].fireStair
  for(const u of [-.362,0,.362])for(const up of [true,false]){
    let h=up?0:s.height
    for(let i=0;i<=100;i++){
      const progress=up?i/100:1-i/100
      const t=(s.depth+.6)*(1-progress)+.443*progress
      const q=s.at(u,t)
      stream(q)
      assert.ok(open(q,h))
      const next=w.floor(q.x,q.z,h)
      assert.ok(Math.abs(next-h)<.158&&w.clearance(q.x,q.z,.23,next)>next+1.86)
      assert.ok(up?next>=h:next<=h)
      if(t<s.depth){
        assert.ok(w.steps(q.x,q.z)===s)
        const outside=s.at(-s.half-.27,t)
        assert.ok(!open(outside,0))
      }
      h=next
    }
    assert.equal(h,up?3.47:0)
  }
})

test('Сетчатая ограда обрывается у проездов и подходов, без наложения на деревья, машины и другие секции',()=>{
  const keys=new Set()
  assert.equal(w.sites.nurseryEastFence.length,678)
  for(const p of w.sites.nurseryEastFence){
    stream(p)
    const f=fixtures.at(p.x,p.z,.053)
    assert.equal(f?.kind,'picket')
    assert.equal(f.width,p.width)
    assert.equal(p.finish,3)
    assert.ok(p.width<=2.42&&!keys.has(f.id))
    keys.add(f.id)
    for(let i=0;i<=6;i++){
      const d=(i/6-.5)*p.width
      const q={x:p.x+d*Math.cos(p.angle),z:p.z+d*Math.sin(p.angle)}
      assert.ok(!parked(q)&&!w.steps(q.x,q.z)&&!w.blocked(q.x,q.z,.21))
      assert.ok(!w.trunks?.hit(q.x,q.z,.314,0))
      const s=w.nearest(q.x,q.z,6,s=>s.r.drive)
      assert.ok(!s||s.d>s.s.r.width*.5+.785,s?.s.id)
    }
  }
  for(const b of sites)for(const d of b.doors){
    const {path}=approachPath(w,d)
    assert.ok(path.length>1)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],c=path[i],n=Math.ceil(Math.hypot(c.x-a.x,c.z-a.z)/.131)
      for(let j=0;j<=n;j++){
        const q={x:a.x+(c.x-a.x)*j/n,z:a.z+(c.z-a.z)*j/n}
        stream(q)
        assert.ok(open(q,w.floor(q.x,q.z))&&!parked(q),b.addr)
      }
    }
  }
  for(const [,x,z] of grounds.rows)assert.ok(playPad(w,x,z))
})

test('Корпуса и веранды дают корректную геометрию обеих степеней детализации',t=>{
  for(const detail of [false,true]){
    const all=new Set([...w.buildings.filter(b=>b.eastSite),...bays.map(p=>w.buildings[p.building])])
    let triangles=0
    for(const b of all){
      const g=new District(w)
      building(g,b,detail)
      let n=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.rgb.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
        n+=batch.idx.length/3
      }
      assert.ok(n>0)
      triangles+=n
    }
    t.diagnostic(JSON.stringify({detail,buildings:all.size,triangles}))
  }
})
