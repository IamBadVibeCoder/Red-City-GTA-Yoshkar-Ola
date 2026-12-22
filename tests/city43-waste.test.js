import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,open,stream,walkers} from '../tools/city41/access-core.mjs'
const {Fixtures}=await import('../src/destruction.js')
const {approachPath}=await import('../src/geo/walk.js')
const {vehicleWidth,vehicleLength}=await import('../src/life/math.js')
await walkers()
const station=w.sites.waste[0],{at}=station
const near=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)

test('Полевая, 3 и 5. Открытый фасад площадки, сплошной цоколь и навес с просветом',()=>{
  const {x,z}=station
  stream(station)
  assert.equal(w.courtSurface(x,z),'tar')
  assert.equal(w.clearance(x,z,0,.33),station.base)
  assert.ok(w.solid(x,station.h-.03,z))
  assert.ok(!w.solid(x,station.base-.12,z))
  for(let u=-3.6;u<3.6;u+=.13){
    let p=at(u,-1.2)
    assert.ok(w.blocked(p.x,p.z,.33))
    p=at(u,2.1)
    assert.ok(open(p,0))
    assert.equal(w.courtSurface(p.x,p.z),'tar')
  }
  for(const s of [-1,1]){
    const p=at(s*3.89,.1)
    assert.ok(w.blocked(p.x,p.z,.33))
  }
  const bins=[...fixtures.objects.values()].filter(o=>near(o,station)<4.2)
  assert.deepEqual(bins.map(o=>o.kind),['dumpster','domed','dumpster','dumpster','recycle'])
  for(const q of bins){
    assert.equal(fixtures.at(q.x,q.z),q)
    const origin={x:q.x-2*q.sin,y:1,z:q.z+2*q.cos}
    const hit=fixtures.trace(origin,{x:q.sin,y:0,z:-q.cos},3.5)
    assert.equal(hit?.o.id,q.id)
    assert.ok(hit.d>1.3&&hit.d<1.6)
  }
})
test('Каждый бак можно сбить независимо, состояние остальных сохраняется при возврате',()=>{
  const f=new Fixtures(w)
  f.refresh(station)
  const p=at(.163,.718),o=f.at(p.x,p.z)
  const car={variant:0,speed:14},yaw=o.angle
  // Heading opposite local +v. Place the front bumper just inside the cart.
  const length=vehicleLength(car)*.5-vehicleWidth(car)*.485*.801+.23
  const x=p.x-Math.sin(yaw)*length,z=p.z+Math.cos(yaw)*length
  assert.equal(f.vehicle(car,x,z,yaw,0),true)
  f.vehicle(car,x,z,yaw,car.speed)
  assert.equal(o.hp,0)
  assert.ok(!f.at(p.x,p.z))
  const other=new Fixtures(w)
  other.restore(f.snapshot())
  other.refresh(station)
  assert.equal(other.objects.get(o.id)?.hp,0)
  assert.equal([...other.objects.values()].filter(q=>near(q,station)<4.2&&q.hp>0).length,4)
})
test('Полевая, 19А. Две урны у магазинов не перекрывают подходы к аптекам и торговым залам',()=>{
  const doors=w.buildings[23165].doors
  stream(doors[0])
  assert.equal([...fixtures.objects.values()].filter(o=>o.kind==='bin'&&near(o,w.doors[8059])<4.2).length,2)
  for(const d of doors){
    const path=approachPath(w,d).path
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],gap=near(a,b)
      if(!gap)continue
      const nx=(a.z-b.z)/gap,nz=(b.x-a.x)/gap
      for(let j=0;j<=Math.ceil(gap*8);j++){
        const t=j/Math.ceil(gap*8)
        for(const shift of [0,.35,-.35]){
          const p={x:a.x+(b.x-a.x)*t+nx*shift,z:a.z+(b.z-a.z)*t+nz*shift}
          assert.ok(open(p,w.floor(p.x,p.z)),String(d.id))
        }
      }
    }
  }
})
test('На Полевой, 19А параллельная парковка не заходит на тротуар, входы или соседнюю полосу',()=>{
  const vans=w.parking.slice(9003,9013).filter(p=>p.parallel).map(p=>({...p,variant:2})),s=w.segments[59964]
  assert.equal(vans.length,10)
  for(const [i,p] of vans.entries()){
    stream(p)
    assert.equal(w.courtSurface(p.x,p.z),'tar')
    assert.ok(Math.abs(Math.cos(p.yaw)*s.dx+Math.sin(p.yaw)*s.dz)<1e-5)
    if(i>0)assert.ok(near(p,vans[i-1])>vehicleLength(p)+1.2)
    const length=vehicleLength(p)*.5,width=vehicleWidth(p)*.5
    for(const dir of [-1,1])for(let u=-length;u<length+.01;u+=.12){
      const x=p.x+u*s.dx-dir*s.dz*width,z=p.z+u*s.dz+dir*s.dx*width
      assert.equal(w.courtSurface(x,z),'tar')
      assert.ok(!w.blocked(x,z,.25,0,true)&&!fixtures.at(x,z,.25))
      assert.ok((z-s.a.z)*s.dx-(x-s.a.x)*s.dz>s.r.width*.5+.32)
    }
  }
  for(const d of w.buildings[23165].doors)if(d.nz<-.9){
    const x=d.x+2.6*d.nx,z=d.z+2.6*d.nz
    assert.equal(w.courtSurface(x,z),'stone')
  }
})
