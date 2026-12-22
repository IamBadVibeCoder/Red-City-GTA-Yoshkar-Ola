import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {testDrive} from '../tools/vehicles-drive.mjs'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar} from '../src/life/math.js'
import {slotKey,Parking} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'

const {first,count}=w.sites.volkovaParking60
const cars=w.parking.map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
const slots=cars.slice(first,first+count)
const nearby=(p,r)=>cars.filter(q=>q!==p&&dist(p,q)<r)
const label=c=>[slotKey(c),c.x.toFixed(2),c.z.toFixed(2)].join(' ')
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

function route(c){
  const hit=aisleAt(w,c)
  if(hit)return parkingPath(c,hit,-1)
  // Target the outside lane, 1.65 m inside the curb. The automatic
  // service road planner does not dispatch parked cars on an arterial.
  const side=w.nearest(c.x,c.z,12,s=>s.r.drive)
  const dx=Math.sin(c.yaw),dz=-Math.cos(c.yaw)
  const d=Math.min(3.627,side.d-side.s.r.width*.5+1.65)
  const s={a:{x:c.x+dz*d,z:c.z-dx*d},dx,dz,len:12,r:{oneway:true}}
  return parkingPath(c,{s,t:0},1)
}

test('Выезд с двух карманов на Красноармейской у Олимпа между припаркованными автомобилями',async()=>{
  await walkers()
  assert.equal(count,11)
  assert.equal(new Set(w.parking.map(slotKey)).size,new Set(w.parking.filter((_,i)=>i<first||i>=first+count).map(slotKey)).size+count)
  let automatic=0,runs=0
  for(const c of slots){
    stream(c)
    const road=w.nearest(c.x,c.z,10)
    if(road)assert.ok(road.d>road.s.r.width*.5+1.59,label(c))
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},c.x,c.z),'tar')
    const hit=aisleAt(w,c)
    if(hit)automatic++
    const near=nearby(c,19)
    const {path,length}=route(c),n=Math.ceil(length/.11)
    for(let j=0;j<=n;j++)
      assert.ok(lotClear(life,c,samplePath(path,j/n*length),near),[label(c),j])
    for(const variant of [0,1,2]){
      runs++
      let impacts=0,loaded=false
      const trip={a:path[0],b:{...path.at(-1),radius:1.75},path}
      const result=testDrive(w,trip,{variant,rain:.15,hz:40,fixtures:true,parking:true,onImpact:()=>impacts++,onRoad:(env,car)=>{
        if(!loaded){
          env.cars.push(...near.map(q=>({...q})))
          loaded=true
        }else if(near.some(o=>collision(car,car,car.yaw,o)))impacts++
      }})
      assert.ok(result.ok&&result.hp===100&&!impacts&&!result.shifts,[label(c),variant,result.reason,impacts])
    }
  }
  assert.equal(automatic,0)
  assert.equal(runs,33)
  for(const p of [{x:621,z:-647},{x:571,z:-659}]){
    const lot=new Parking(),worldLife={world:w,cars:[],quality:2,people:[]}
    lot.update(worldLife,p,()=>{})
    assert.ok(slots.some(q=>dist(q,p)<61&&lot.items.has(slotKey(q))))
  }
})
test('Уличные проезды свободны при полной стоянке, тротуары и входы в магазины доступны',async()=>{
  await walkers()
  const roads=new Set(slots.flatMap(c=>w.layers.segments.around(c.x,c.z,15)))
  for(const s of roads){
    const near=slots.filter(c=>dist(c,s.a)<s.len+9)
    if(s.r.drive){
      for(const dir of [-1,1])for(let u=0;u<=s.len;u+=.25){
        const p=laneAt(s,u,dir)
        assert.ok(near.every(q=>!collision({variant:2},p,p.yaw,q,.24)),s.id)
      }
    }else for(let u=0;u<=s.len;u+=.19)
      assert.ok(near.every(q=>!insideCar(along(s,u),q,.82)),s.id)
  }
  for(const id of [51227,51225,51219]){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(let i=0;i<=s.len;i+=.145)for(const d of [-.42,0,.42]){
      const p=along(s,i,d)
      if(!slots.some(q=>dist(p,q)<7))continue
      stream(p)
      assert.ok(open(p,w.floor(p.x,p.z)),[id,i,d])
      assert.ok(slots.every(q=>!insideCar(p,q,.82)),[id,i,d])
    }
  }
  let points=0
  for(const d of w.doors.filter(d=>slots.some(q=>dist(d,q)<54))){
    const {road,path}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    const near=nearby(d,80)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.11)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
        assert.ok(near.every(q=>!insideCar(p,q,.84)),d.id)
        points++
      }
    }
  }
  assert.ok(points>300)
})

test('Деревья между тротуарами на Красноармейской и вдоль Волкова сохраняют обе стороны прохода',async()=>{
  await walkers()
  const {plantingSurveys,stripClearance}=await import('../src/geo/canopy43.js')
  const sources=[29941,10488,10484,10492]
  const ids=new Map(),walks=new Set()
  for(const [id,x,z,h,,,site]of plantingSurveys.flatMap(s=>s.tall)){
    if(site!=='strip'||!sources.includes(id))continue
    assert.ok(h>0)
    ids.set(id,(ids.get(id)||0)+1)
    stream({x,z})
    assert.ok(w.trunks.hit(x,z,.12,0),[id,x,z])
    for(const s of w.layers.segments.at(x,z)){
      const u=Math.min(s.len,Math.max(0,(x-s.a.x)*s.dx+(z-s.a.z)*s.dz))
      const space=dist({x,z},along(s,u))-s.r.width*.5
      const extra=s.r.drive&&s.r.type!=='service'&&s.r.type!=='track'?1.68:0
      assert.ok(space>=stripClearance+extra&&space>=1.18,[s.id,id,x,z,space])
      if(!s.r.drive&&space<2.1)walks.add(s.id)
    }
  }
  assert.deepEqual(sources.map(k=>ids.get(k)),[3,9,7,3])
  for(const id of [20949,20965,20950,20966,29609,29610]){
    assert.ok(walks.has(id),id)
    const s=w.segments[id],count=Math.ceil(s.len/.119)
    for(const d of [-.47,0,.47])for(const direction of [-1,1]){
      const dz=d*direction
      for(let j=0;j<=count;j++){
        const p=along(s,(direction===1?j:count-j)*s.len/count,dz)
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,[id,j,direction,d])
      }
    }
  }
})
