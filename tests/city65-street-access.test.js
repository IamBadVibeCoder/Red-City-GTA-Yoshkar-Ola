import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
const {approachPath}=await import('../src/geo/walk.js')
const {lotClear}=await import('../src/life/parking-path.js')
const {insideCar}=await import('../src/life/math.js')
const {District,building}=await import('../src/render/buildings.js')
const {Parking,slotKey}=await import('../src/life/bays.js')

const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
function vans({first,count}){
  return w.parking.slice(first,first+count).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))
}
function walk(a,b,tag,cars){
  const n=Math.max(1,Math.ceil(dist(a,b)/.088))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    stream(p)
    const h=w.floor(p.x,p.z)
    assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82&&
      !cars.some(c=>insideCar(p,c,.435)),[tag,p.x,p.z].join(' '))
  }
}
function approach(d,cars){
  const q=approachPath(w,d)
  assert.ok(q?.road,d.id)
  for(let i=1;i<q.path.length;i++){
    walk(q.path[i-1],q.path[i],d.id,cars)
    walk(q.path[i],q.path[i-1],d.id,cars)
  }
}

test('Либкнехта, 63. Проход к окну фургона между секциями ограды и по тротуару',async()=>{
  await walkers()
  const d=w.sites.shawarma65,e=d.b.front65,cars=vans(w.sites.liebParking65)
  assert.equal(d.id,9303)
  assert.equal(d.tenants[0].name,'Шаурмичная')
  assert.equal(d.tenants[0].building,d.b.id)
  assert.equal(w.sites.foodTruck.id,7560)
  assert.ok(d.b.foodTruck&&d.noGlass&&d.foodTruck)
  for(const id of [1022,1023,1024,9244,d.id])approach(w.doors[id],cars)
  for(const u of [16.4,20.5]){
    const p=e.at(u,9.19-u*.0155)
    assert.ok(w.blocked(p.x,p.z,.12))
  }
  for(const points of [
    [[16.55,15.78],[18.26,9.43],[18.26,7.56],[20.5,4.35]],
    [[24.06,15.11],[19.1,9.41],[18.78,8.48],[20.5,4.35]],
    [[4.94,15.56],[-.56,9],[-.53,7.42],[3,4.88]],
    [[56,5.48],[35.71,5.86],[20.3,6.51],[-2.2,7.2]]
  ])for(let i=1;i<points.length;i++){
    const a=e.at(...points[i-1]),b=e.at(...points[i])
    walk(a,b,'тротуар',cars)
    walk(b,a,'тротуар',cars)
  }
  for(let u=0;u<=57;u+=.34){
    const p=e.at(u,5.2)
    assert.equal(w.courtSurface(p.x,p.z,.01),'tar')
  }
  for(const detail of [true,false]){
    const g=new District(w)
    building(g,d.b,detail)
    assert.ok(g.signs.some(([title])=>title.replaceAll(' ','')==='ШАУРМА'))
    assert.ok(g.signs.some(([title])=>title==='P'))
    assert.ok(g.use('venue').pos.every(Number.isFinite))
  }
})

test('У знака свободно одно место. Из двух карманов на Либкнехта можно выехать между фургонами',()=>{
  const site=w.sites.liebParking65,s=w.segments[1929],cars=vans(site)
  assert.equal(cars.length,4)
  assert.equal(site.pads.length,2)
  const p=w.sites.shawarma65
  const parking=new Parking()
  parking.update({world:w,people:[],cars:[],quality:0},p,()=>{})
  assert.ok(cars.filter(c=>parking.items.has(slotKey(c))).length>=2)
  assert.equal(s.r.oneway,true)
  const free=along(s,56,5.32)
  assert.ok(cars.every(c=>dist(c,free)>8))
  // Unlike a service lane, this road is one way, 6.7 m wide. Sweep the
  // rear axle over two tangent arcs all the way to its centre line.
  const R=4.75,shift=5.32,angle=Math.acos(1-shift/(2*R)),reach=2*R*Math.sin(angle)
  for(const c of cars){
    const near=cars.filter(q=>q!==c)
    const t=(c.x-s.a.x)*s.dx+(c.z-s.a.z)*s.dz
    assert.ok(s.kerbAccess.some(([side,from,to])=>side===1&&t>from&&t<to))
    stream(c)
    for(const variant of [0,1,2]){
      const car={...c,variant}
      for(let i=0;i<=200;i++){
        const a=angle*Math.min(i,200-i)/100,x=R*Math.sin(a),z=R*(1-Math.cos(a))
        const forward=(i<=100?x:reach-x)-1.27*(1-Math.cos(a))
        const left=(i<=100?z:shift-z)+1.27*Math.sin(a)
        const pose={...along(s,t+forward,shift-left),yaw:c.yaw-a}
        assert.ok(lotClear(life,car,pose,near),[slotKey(c),variant,i].join(' '))
      }
    }
  }
})

test('Медицинская, 11. Ограды за пределами поворота, фургоны с очередью проезжают оба стыка',async()=>{
  await walkers()
  const site=w.sites.medicalLane,cars=vans(site)
  for(const d of w.buildings[29860].doors)approach(d,cars)
  for(const s of site.lanes)for(const dir of [-1,1]){
    const offset=laneAt(life,s,dir)
    for(let i=0;i<=Math.ceil(s.len/.16);i++){
      const p=along(s,Math.min(s.len,i*.16),offset)
      stream(p)
      assert.ok(!fixtures.at(p.x,p.z,1.08),s.id)
    }
  }
  for(const [a,b] of [[site.lanes[1],site.lanes[2]],[w.segments[32359],site.lanes[0]],
    [site.lanes.at(-1),w.segments[47326]],[site.lanes.at(-1),site.tail]]){
    const joint=[a.a,a.b].find(p=>p===b.a||p===b.b)
    assert.ok(joint)
    for(const [s,t] of [[a,b],[b,a]]){
      const q=replay([s.id,s.b===joint?1:-1,t.id,joint.x,joint.z,'drive','van'],'van',true)
      assert.ok(q.ok&&q.initialFit&&q.vehicles>=2&&q.stall<4,[s.id,t.id,q.vehicles,q.stall].join(' '))
    }
  }
})
