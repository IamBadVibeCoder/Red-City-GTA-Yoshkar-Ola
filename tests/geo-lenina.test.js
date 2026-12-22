import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,along,contains} from '../src/geo/index.js'
import {aperture,frontGate,workSite} from '../src/geo/soviet.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import {District,building} from '../src/render/buildings.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)

test('Открытая половина входа в кафе и закрытые ограждением двери бывшей гостиницы',()=>{
  const b=w.buildings[6235],e=edge(b.p,3),d=w.doors[978]
  assert.equal(w.sites.sovietTrees.length,17)
  assert.equal(b.hoarding.length,7)
  const p=e.point(frontGate.u)
  assert.ok(Math.hypot(p.x-d.x,p.z-d.z)<.06)
  for(const u of [-1,0,1])for(let i=0;i<40;i++){
    const q=e.point(frontGate.u+u,.64+i*.124)
    assert.equal(w.blocked(q.x,q.z,.419),false)
    assert.ok(w.clearance(q.x,q.z,.2)>2.04)
  }
  for(const {a,b} of d.b.hoarding){
    const x=(a.x+b.x)*.5,z=(a.z+b.z)*.5
    assert.ok(w.blocked(x,z,.09))
    assert.ok(w.solid(x,1.99,z))
    assert.ok(!w.solid(x,2.4,z))
  }
  const center=e.point(e.length/2,workSite.front)
  assert.ok(w.blocked(center.x,center.z,.41))
  assert.equal(w.doors[976].b.addr,'проспект Гагарина, 1')
  assert.equal(w.doors[976].b.otherAddress,'Ленинский проспект, 23')
  assert.ok(w.doors[977].nx<-.9)
  assert.ok(w.doors[964].nx<-.9)
  for(const id of [961,962,963,964,965,974,975,976,977,978,7545,2685,5496]){
    const d=w.doors[id]
    assert.ok(approachPath(w,d))
    assert.equal(w.blocked(d.x+1.74*d.nx,d.z+1.74*d.nz,.51),false)
  }
})

test('Обе стороны перекрёстка открыты для человека с отступом от оси тротуара',()=>{
  const fixtures=new Fixtures(w)
  let n=0
  for(const id of [69274,77927,77928,23051,69729,65996,26087,68896,74814,53047]){
    const s=w.segments[id]
    for(let t=0;t<s.len;t+=.25)for(const off of [0,.28,-.28]){
      const p=along(s,t,off)
      if(!off&&t%24===0){
        fixtures.refresh(p)
        trackWood(w,p)
      }
      const hit=fixtures.at(p.x,p.z,.337)
      if(hit||w.blocked(p.x,p.z,.337))assert.fail([s.id,t,off,hit?.id].join('/'))
      n++
    }
  }
  assert.equal(n,7053)
})

test('Полукруглый свод Ленинского, 19. Коллизия соответствует высоте и обеим ширинам пролёта',()=>{
  const s=w.buildings[6222].spans[0]
  assert.equal(s.base,3.8)
  for(let i=1;i<40;i++){
    const o=aperture(s,i/40)
    for(const k of [-.89,-.5,0,.5,.89]){
      const x=o.x+o.c*o.r*k,z=o.z+o.s*o.r*k
      assert.ok(contains(x,z,s))
      const expected=s.base+o.r*Math.sqrt(1-k*k)
      const h=w.clearance(x,z,0)
      assert.ok(Math.abs(expected-h)<.021)
      assert.ok(!w.solid(x,h-.16,z))
      assert.ok(w.solid(x,h+.16,z))
      if(!k)assert.ok(!w.blocked(x,z,1.35,0,true))
    }
  }
})

test('Седан и фургон проходят из двора на Ленинский и обратно через реальную арку',()=>{
  const passage=w.segments[72365]
  assert.ok(passage.r.drive)
  for(const x of [149.32,151.251,152.43])for(const end of [[140.53,479.14],[146.2,482.22],[136.23,478.18]]){
    const a={x,z:456.4-(x-149)*9.9/4,radius:1.75},b={x:end[0],z:end[1],radius:1.75}
    for(const [p,q] of [[a,b],[b,a]])for(const variant of [0,2]){
      let crossed=false
      const trip={a:p,b:q,path:w.path(p,q)}
      const ride=testDrive(w,trip,{variant,rain:variant?1:0,fixtures:true,
        onRoad(_env,car){if(Math.hypot(car.x-144.65,car.z-468.05)<2.06)crossed=true}
      })
      assert.ok(ride.ok&&crossed,ride.reason)
      assert.ok(ride.hp>=99)
    }
  }
})

test('К ресторану на Царьградском ведут восемь ступеней и общая площадка',()=>{
  const d=w.doors[2090],s=d.stairs
  assert.deepEqual(d.tenants.map(t=>t.name),['Grand chateau','Лудо'])
  for(const door of d.b.doors)for(const t of door.tenants)assert.equal(t.addr,d.b.addr)
  assert.ok(approachPath(w,d))
  assert.equal(s.count,8)
  for(const x of [-1,0,1]){
    let h=0
    for(let i=0;i<42;i++){
      const p=s.at(x,s.depth+.16-i*.096),y=w.floor(p.x,p.z)
      assert.ok(y>=h&&y-h<.13)
      assert.ok(!w.blocked(p.x,p.z,.42))
      h=y
    }
    assert.equal(h,s.height)
  }
})

test('Геометрия обоих кварталов с Ленинского и западного фасада часов',()=>{
  for(const detail of [false,true]){
    const g=new District(w)
    for(const i of [6220,6221,6222,6223,6232,6234,6235,29736])building(g,w.buildings[i],detail)
    let triangles=0
    for(const b of g.batches.values()){
      assert.ok(b.pos.every(n=>Number.isFinite(n))&&b.tex.every(n=>Number.isFinite(n)))
      assert.ok(b.idx.every(k=>k>=0&&3*k<b.pos.length))
      triangles+=b.idx.length/3
    }
    assert.ok(triangles<(detail?46000:15500))
    if(detail)for(const name of ['ЛУДО','ПРОСТАЯ','МЫ ОТКРЫТЫ','ЛЁД И ПЛАМЕНЬ','ИНТЕРИО','GRAND CHÂTEAU'])
      assert.ok(g.signs.some(s=>s[0]===name),name)
  }
})

test('У центра туризма один исходный маркер, наружный вход, две ступени и три скамьи',()=>{
  const d=w.doors[7573],t=d.tenants[0]
  assert.equal(d.b.id,30198)
  assert.equal(t.type,'information')
  assert.equal(t,w.pois[3155])
  assert.equal(d.stairs.count,2)
  assert.equal(w.floor(d.x+1.74*d.nx,d.z+1.74*d.nz),d.stairs.height)
  assert.ok(approachPath(w,d))
  const f=new Fixtures(w)
  f.refresh(d)
  const seats=[...f.objects.values()].filter(o=>o.kind==='bench'&&Math.hypot(o.x-d.x,o.z-d.z)<11)
  assert.ok(seats.length>=3)
  for(const near of [false,true]){
    const g=new District(w)
    building(g,d.b,near)
    assert.ok(g.signs.some(s=>s[0]==='ТУРИСТСКО-ИНФОРМАЦИОННЫЙ ЦЕНТР'))
    for(const b of g.batches.values())assert.ok(b.pos.every(n=>Number.isFinite(n))&&b.tex.every(n=>Number.isFinite(n)))
  }
})
