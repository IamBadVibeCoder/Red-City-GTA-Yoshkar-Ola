import {kursantovParking} from '../src/geo/kursantov45.js'
import {pavlenkoParking} from '../src/geo/pavlenko44.js'
import {liebknechtParking} from '../src/geo/liebknecht100.js'
import {petrova12Parking} from '../src/geo/petrova12.js'
import {petrovaParking} from '../src/geo/petrova-courts44.js'
import {nurseryParking} from '../src/geo/yasnaya-access44.js'
import {yasnayaParking} from '../src/geo/yasnaya43.js'
import {semParking} from '../src/geo/sem-lots43.js'
import {polevayaParking,polevayaWest} from '../src/geo/polevaya43.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,along,dist,tiled} from '../tools/city41/access-core.mjs'
import {sredinaParking} from '../src/geo/sredina43.js'
import {medvedevoParking} from '../src/geo/medvedevo-parking43.js'
import {suburbParking} from '../src/geo/suburb-parking41.js'
import {approachPath} from '../src/geo/walk.js'
import {slotKey,Parking} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {exitPoint} from '../src/life/alarm.js'
import {localModel} from '../src/life/index.js'
import {District} from '../src/render/buildings.js'
import {parking} from '../src/render/parking.js'
import {courtAprons} from '../src/render/court-aprons.js'
import {contains} from '../src/geo/index.js'

const groups=[
  [suburbParking(w),8146,127,25,3450155351],
  [sredinaParking(w),8273,97,11,4087573593],
  [medvedevoParking(w),8370,185,34,2994159290],
  [polevayaParking(w),8555,27,6,3598006116],
  [semParking(w),8582,203,40,2817151230],
  [polevayaWest(w),8785,4,2,3656783422],
  [yasnayaParking(w),8789,214,32,1208568809],
  [nurseryParking(w),9013,21,4,4269390008],
  [petrovaParking(w),9034,86,18,2406228991],
  [petrova12Parking(w),9120,20,5,1327010028],
  [liebknechtParking(w),9140,31,6,2037828626],
  [pavlenkoParking(w),9171,41,9,3018961575],
  [kursantovParking(w),9223,9,2,1869758620],
]
const rows=groups.flatMap(([group])=>group)
const bays=groups.flatMap(([,offset,total])=>w.parking.slice(offset,offset+total))
const cars=bays.map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const margin=(p,near)=>near.every(c=>!insideCar(p,c,.81))

test('Руэм, Знаменский и Медведево · места дописаны после старых, ключ сохранения привязан к координатам',()=>{
  for(const [group,offset,total,size,lastKey] of groups){
    assert.equal(group.length,size)
    assert.equal(group.reduce((n,r)=>n+r[4],0),total)
    assert.equal(slotKey(w.parking[offset-1]),lastKey)
  }
  assert.ok(w.parking.slice(9003,9013).every(p=>p.parallel))
  const keys=new Set(w.parking.slice(0,groups[0][1]).map(slotKey))
  let i=0
  for(const [,x,z,yaw,n] of rows){
    const row=w.near(x,z,.1,'parkingRows').find(r=>r.x===x&&r.z===z)
    assert.equal(row?.count,n)
    for(let j=0;j<n;j++){
      const p=bays[i++],key=slotKey(p)
      assert.equal(p.yaw,yaw)
      const parked={...p,variant:2}
      for(const q of w.near(p.x,p.z,6,'parking')){
        if(q!==p)assert.ok(!collision(parked,p,p.yaw,{...q,variant:2}),[w.parking.indexOf(p),w.parking.indexOf(q)].join(' / '))
      }
      assert.ok(!keys.has(key)&&w.parkingLane(p.x,p.z))
      assert.ok(w.near(p.x,p.z,.23,'parking').includes(p))
      keys.add(key)
    }
  }
  for(const quality of [0,2])for(const [x,z] of [[5320,-923],[-8460,634],[-5710,-355],[-5700,-635]]){
    const p={x,z},state={world:w,cars:[],people:[],quality}
    const lot=new Parking()
    lot.update(state,p,localModel)
    assert.ok(lot.items.size>5)
    const car=[...lot.items.values()][0],key=car.slot
    lot.release(car)
    const saved=new Parking([...lot.absent])
    saved.update({...state,cars:[]},p,localModel)
    assert.ok(!saved.items.has(key)&&saved.items.size===lot.items.size)
  }
})

test('Заполненные дворы · из каждого места возможен выезд фургона с поворотом на проезд',()=>{
  const roads=new Set()
  for(const c of cars){
    const label='место '+slotKey(c),hit=aisleAt(w,c)
    assert.ok(hit,label)
    roads.add(hit.s)
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    for(let i=0;i<=36;i++){
      const p={x:c.x+i*.16*Math.sin(c.yaw),z:c.z-i*.16*Math.cos(c.yaw),yaw:c.yaw}
      assert.ok(lotClear(life,c,p,near),label)
    }
    let ways=0
    for(const dir of [1,-1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      ways++
      const n=Math.ceil(route.length/.17)
      for(let j=0;j<=n;j++)assert.ok(lotClear(life,c,samplePath(route.path,j/n*route.length),near),label)
    }
    assert.ok(ways,label)
  }
  for(const s of roads){
    const near=cars.filter(c=>dist(c,s.a)<s.len+7)
    for(const dir of [-1,1])for(let t=0;t<=s.len;t+=.25){
      const p=laneAt(s,t,dir)
      assert.ok(near.every(q=>!collision({variant:2},p,p.yaw,q,.24)),String(s.id))
    }
  }
})

test('Подходы и выход из домов при занятых местах проверены до оси проезда в обе стороны',async()=>{
  await walkers()
  const doors=w.doors.filter(d=>rows.some(([,x,z])=>Math.abs(x-d.x)<62&&Math.abs(z-d.z)<62)).sort(tiled)
  assert.ok(doors.length>180)
  for(const d of doors){
    const label=d.b.addr+' · '+d.id
    stream(d)
    const exit=exitPoint(life,w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz),d)
    assert.ok(dist(d,exit)<4.8&&margin(exit,cars),label)
    const q=approachPath(w,d)
    assert.ok(q,label)
    const a=q.path.at(-1),s=q.road,t=Math.max(0,Math.min(s.len,(a.x-s.a.x)*s.dx+(a.z-s.a.z)*s.dz))
    const path=[...q.path,along(s,t)]
    for(let dir=0;dir<2;dir++,path.reverse()){
      let y=w.floor(path[0].x,path[0].z)
      for(let i=1;i<path.length;i++){
        const a=path[i-1],b=path[i],n=Math.max(1,Math.ceil(dist(a,b)/.16))
        const near=cars.filter(c=>dist(c,a)<dist(a,b)+5)
        for(let j=0;j<=n;j++){
          const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
          stream(p)
          assert.ok(open(p,y)&&margin(p,near)&&headroom(p,y)>1.85,label)
          y=w.floor(p.x,p.z,y)
        }
      }
    }
  }
})

test('Бетонные бордюры и покрытие есть в обеих детализациях, разметка только на выбранных карманах',()=>{
  for(const [,x,z,,,,finish] of rows)for(const detail of [true,false]){
    const g=new District(w)
    parking(g,x,z,(a,b)=>a===x&&b===z,detail)
    const row=w.near(x,z,.1,'parkingRows').find(r=>r.x===x&&r.z===z)
    if(finish==='gravel'){
      const pad=w.near(x,z,12,'courtAprons').find(p=>p.material==='grit'&&contains(x,z,p))
      assert.ok(pad)
      courtAprons(g,x,z,(a,b)=>a===pad.x&&b===pad.z,detail)
      assert.ok(g.batches.get('soil').pos.length)
      assert.equal(g.batches.get('stripes').pos.length,0)
      continue
    }
    if(row.roadside){
      const pad=w.near(x,z,3,'courtAprons').find(p=>p.material==='tar'&&contains(x,z,p))
      assert.ok(pad)
      courtAprons(g,x,z,(a,b)=>a===pad.x&&b===pad.z,detail)
    }
    for(const id of ['plain','tar']){
      const pos=g.batches.get(id)?.pos
      assert.ok(pos?.length&&pos.every(Number.isFinite))
    }
    assert.equal(g.batches.get('stripes').pos.length>0,finish==='concrete')
  }
})
