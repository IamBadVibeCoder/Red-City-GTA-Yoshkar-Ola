import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,open,stream,walkers} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {insideCar} from '../src/life/math.js'
import {building,District} from '../src/render/buildings.js'
import {gamePoint,recreationClearance} from '../src/geo/recreation.js'
import {shadeHeight} from '../src/geo/nursery44.js'
import {playPad} from '../src/geo/courts42.js'
import grounds from '../src/geo/nursery-grounds44.json' with {type:'json'}

await walkers()
const sites=[12630,24667,24668].map(id=>w.buildings[id])
const shades=w.sites.nurseryShelters
const parked=q=>w.near(q.x,q.z,4,'parking').some(c=>insideCar(q,{...c,variant:2},.415))

test('Детсады на Мира, Кирова и бульваре 70-летия Победы сохранили свои входы и контуры',()=>{
  assert.deepEqual(sites.map(b=>b.doors.map(d=>d.id)),[[1457],[1985],[7561]])
  assert.equal(w.buildings[28889].openShelter,undefined)
  const ids=new Set(shades.map(p=>p.building))
  assert.equal(ids.size,29)
  assert.equal(shades.length,38)
  assert.equal(shades.filter(p=>p.gable).length,27)
  for(const id of ids){
    const b=w.buildings[id]
    assert.ok(b.openShelter&&b.type==='yes'&&b.doors.length===0)
    assert.equal(b.p.length,8)
    for(const p of b.nursery){
      assert.ok(shades.includes(p))
      assert.ok(p.width>5&&p.width<10.5)
      assert.ok(p.depth>4.4&&p.depth<5.7)
      assert.ok(recreationClearance(w,p.x,p.z))
      assert.ok(playPad(w,p.x,p.z)?.pitch)
    }
  }
})

test('По центру каждой секции можно зайти и вернуться. Боковины, опоры и оба ската крыши непроницаемы',()=>{
  for(const p of shades){
    const X=p.width/2,Z=p.depth/2
    for(const side of [-1,1]){
      const wall=gamePoint(p,side*(X-.076),0)
      const pole=gamePoint(p,side*p.stanchion,-Z+.139)
      assert.ok(w.blocked(wall.x,wall.z,.15))
      assert.ok(w.blocked(pole.x,pole.z,.115))
      for(let d=-Z-1.6;d<Z-1.22;d+=.153){
        const q=gamePoint(p,0,d)
        stream(q)
        assert.ok(open(q,0)&&!parked(q),p.building+' '+d)
        assert.ok(w.clearance(q.x,q.z,.23)>1.86)
        if(d<=-Z)continue
        const a=gamePoint(p,side*X*.57,d)
        const h=shadeHeight(p,d)
        assert.ok(w.solid(a.x,h-.072,a.z))
        assert.ok(!w.solid(a.x,h+.263,a.z))
      }
    }
  }
})

test('Сетчатая ограда обрывается у проездов и подходов, без наложения на деревья, машины и другие секции',()=>{
  const keys=new Set()
  assert.equal(w.sites.nurseryFence.length,509)
  for(const p of w.sites.nurseryFence){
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
    const all=new Set([...sites,...shades.map(p=>w.buildings[p.building])])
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
