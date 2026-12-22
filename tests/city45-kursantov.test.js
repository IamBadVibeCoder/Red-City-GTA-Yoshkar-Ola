import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,stream,along,dist} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {lotClear,laneAt} from '../src/life/parking-path.js'
import {slotKey,Parking} from '../src/life/bays.js'
import {localModel} from '../src/life/index.js'
import {publicLines} from '../src/life/transit.js'
import {insideCar,vehicleWidth} from '../src/life/math.js'
import {specs} from '../src/vehicles/handling.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import garden from '../src/geo/kursantov-gardens45.json' with {type:'json'}
import courts from '../src/geo/kursantov-courts45.json' with {type:'json'}

const cars=w.parking.slice(9223,9243).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const {bend,lane}=w.sites.kursantovDrive
const clear=(c,p)=>{
  stream(p)
  assert.ok(lotClear(life,c,p),[slotKey(c),p.x,p.z].join(' '))
}

test('Подольских Курсантов, 6. У изгиба сохранились оба выезда к 4А и ответвление у 4-го подъезда',()=>{
  const path=[11921,11922,11923,bend.id,lane.id,11924].map(id=>w.segments[id])
  assert.equal(w.segments[25610].a,path[2].a)
  assert.equal(w.segments[20831].b,lane.b)
  assert.equal(path[2].a.x,-1154.38)
  for(const [i,s]of path.entries()){
    if(i)assert.equal(path[i-1].b,s.a)
    for(const node of [s.a,s.b])assert.equal(node.links.filter(p=>p===s).length,1)
    for(const dir of [-1,1])for(let t=0;t<s.len;t+=.28){
      const p=laneAt(s,t,dir)
      assert.ok(w.layers.segments.at(p.x,p.z).includes(s))
      clear({variant:2},p)
    }
  }
  // Kerbs are visual geometry. A test of rigid walls alone wouldn't
  // detect a raised border across the wheels at the turn toward 4A.
  const borders=[]
  for(const {p,kerbs} of w.near(-1154,-2013,17,'courtAprons')){
    for(const run of kerbs||[]){
      const [edge,from=0,to=Infinity]=Array.isArray(run)?run:[run]
      const i=2*edge,j=(i+2)%p.length,x=p[i],z=p[i+1]
      const u=p[j]-x,v=p[j+1]-z,len=Math.hypot(u,v)
      borders.push({x,z,dx:u/len,dz:v/len,from,to:Math.min(len,to)})
    }
  }
  assert.ok(borders.length>=3)
  function onRoad(env,car){
    if(Math.hypot(car.x+1154,car.z+2013)>16)return
    const c=Math.cos(car.yaw),s=Math.sin(car.yaw)
    const w=vehicleWidth(car)*.413,h=specs[car.variant].span*.5
    for(const a of [-w,w])for(const b of [-h,h])for(const o of borders){
      const x=car.x+s*b+c*a-o.x,z=car.z-c*b+s*a-o.z
      const t=Math.max(o.from,Math.min(o.to,x*o.dx+z*o.dz))
      assert.ok((x-t*o.dx)**2+(z-t*o.dz)**2>.166**2)
    }
  }
  for(const [i,j]of [[11919,11924],[11921,20828],[20829,11921],[20831,25610],[25610,20829]]){
    const from=w.segments[i],to=w.segments[j]
    const a=along(from,from.len*.36),b={...along(to,to.len*.73),radius:4.15}
    const path=w.path(a,b),tag=i+'–'+j
    assert.ok(path.length>1,tag)
    const result=testDrive(w,{a,b,path},{variant:2,rain:1,fixtures:true,parking:true,onRoad})
    assert.ok(result.ok&&!result.peak&&!result.shifts,tag)
  }
})

test('Подольских Курсантов, 6 и 8А. Тротуар с тыла стоянки, скамья и ограждение цветников',()=>{
  const d=w.doors[8362],q=approachPath(w,d)
  assert.equal(d.porch.stairNo,7)
  assert.equal(q.road.id,11921)
  assert.ok(q.path.some(p=>p.x<-1164&&p.z<-2015))
  for(let i=1;i<q.path.length;i++){
    const a=q.path[i-1],b=q.path[i],n=Math.ceil(dist(a,b)/.09)
    for(let k=0;k<=n;k++){
      const p={x:a.x+(b.x-a.x)*k/n,z:a.z+(b.z-a.z)*k/n}
      stream(p)
      assert.ok(!fixtures.at(p.x,p.z,.47))
      assert.ok(cars.every(c=>!insideCar(p,c,.81)))
    }
  }
  const [x,z,theta]=courts.benches[0]
  assert.ok(w.benches.some(p=>p.x===x&&p.z===z&&p.court))
  assert.ok(Math.sin(theta)>.99)
  assert.equal(courts.rails.length,8)
  assert.equal(courts.beds.length,4)
  assert.equal(garden.tall.filter(p=>p[3]>0).length,9)
})

test('Подольских Курсантов, 6. Параллельная парковка с занятыми соседними местами допускает выезд фургона',()=>{
  assert.equal(cars.length,20)
  const keys=new Set(w.parking.slice(0,9223).map(slotKey))
  for(const c of cars){
    assert.ok(!keys.has(slotKey(c)))
    keys.add(slotKey(c))
    clear(c,c)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
  }
  assert.equal(cars.filter(c=>c.parallel).length,11)
  for(const c of cars.filter(c=>c.parallel)){
    const {s,t}=w.nearest(c.x,c.z,5,s=>s.id===11921||s.id===11924)
    // Reverse by 1.45 m. Two equal arcs then align with the driving lane.
    for(let i=0;i<=15;i++)clear(c,{...along(s,t+1.45*i/15,-4.02),yaw:c.yaw})
    const r=3.75,limit=Math.acos(1-(4.02-s.r.width*.25)/(2*r))
    for(const part of [0,1])for(let i=0;i<=51;i++){
      const a=limit*(part?1-i/51:i/51),e=part?2*Math.sin(limit)-Math.sin(a):Math.sin(a)
      const d=part?2*(1-Math.cos(limit))-(1-Math.cos(a)):1-Math.cos(a)
      const p=along(s,t+1.45-r*e,-4.02+r*d)
      clear(c,{...p,yaw:c.yaw-a})
    }
  }
})

test('Подольских Курсантов. Повышенная занятость касается только этих рядов, места в сохранении пустуют',()=>{
  const keys=cars.map(slotKey),p={x:-1154,z:-2011}
  assert.ok(w.parking.slice(0,9223).every(c=>c.occupancy==null))
  for(const quality of [0,2]){
    const lots=new Parking([slotKey(w.parking[9222])])
    const state=()=>({world:w,people:[],cars:[],quality})
    lots.update(state(),p,localModel)
    const filled=keys.filter(k=>lots.items.has(k))
    assert.equal(filled.length,15)
    const key=filled.at(-1),first=lots.items.get(filled[0])
    lots.release(lots.items.get(key))
    const restored=new Parking(JSON.parse(JSON.stringify([...lots.absent])))
    restored.update(state(),p,localModel)
    assert.ok(restored.absent.has(slotKey(w.parking[9222])))
    assert.ok(restored.absent.has(key)&&!restored.items.has(key))
    assert.equal(keys.filter(k=>restored.items.has(k)).length,14)
    assert.equal(restored.items.get(filled[0]).variant,first.variant)
    assert.equal(restored.items.get(filled[0]).model,first.model)
  }
})

test('Участки и стоянки у 4А и 6 не занимают полосы рейсового транспорта',()=>{
  const points=[...cars,w.segments[11922].a,bend.a,bend.b,lane.b]
  for(const route of publicLines)for(const edge of route.sections){
    for(const p of points){
      const x=p.x-edge.x,z=p.z-edge.z
      const t=Math.max(0,Math.min(edge.len,x*edge.u+z*edge.v))
      assert.ok((x-t*edge.u)**2+(z-t*edge.v)**2>13**2,route.ref)
    }
  }
})
