import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar} from '../src/life/math.js'
import {slotKey} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,parkingPath,lotClear,samplePath,laneAt} from '../src/life/parking-path.js'

const {first,count,areas}=w.sites.uraevaParking
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=cars.slice(first,first+count)

test('На бульваре Ураева, 3 и Ураева, 14 фургон выезжает с каждого места при занятых соседних рядах',async()=>{
  await walkers()
  assert.equal(first,9686)
  assert.equal(count,32)
  assert.equal(areas.length,5)
  const keys=new Set(w.parking.slice(0,first).map(slotKey))
  let turns=0
  for(const c of slots){
    const key=slotKey(c),hit=aisleAt(w,c)
    const road=w.nearest(c.x,c.z,10)
    assert.ok(road&&road.d>road.s.r.width*.5+1.84,key)
    assert.ok(!keys.has(key)&&hit,key)
    keys.add(key)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},c.x,c.z),'tar')
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19)
    for(let j=0;j<=36;j++){
      const p={x:c.x+j*.16*Math.sin(c.yaw),z:c.z-j*.16*Math.cos(c.yaw),yaw:c.yaw}
      assert.ok(lotClear(life,c,p,near),key+" "+j)
    }
    let ways=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      ways++
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++)
        assert.ok(lotClear(life,c,samplePath(route.path,j/n*route.length),near),String(key))
    }
    assert.ok(ways>0,key+' '+c.x+' '+c.z+' '+hit.s.id+' '+hit.t)
    turns+=ways
  }
  assert.equal(turns,64)
})

test('Возле домов на Ураева, 3 и 14 проезжают встречные машины и пешеходы доходят до дверей',async()=>{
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
  const doors=w.doors.filter(d=>slots.some(q=>dist(d,q)<54))
  assert.ok(doors.length>=8)
  for(const d of doors){
    const {road,path}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.158)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
        assert.ok(!slots.some(c=>insideCar(p,c,.86)),d.id)
      }
    }
  }
})


import {Parking} from '../src/life/bays.js'
import {driveCar} from '../src/vehicles/index.js'
test('В карманах перед Ураева, 14 стоят машины, из каждого места можно выехать к бульвару',async()=>{
  await walkers()
  const {customers}=w.sites.uraevaParking
  assert.equal(customers.first,first+count)
  assert.equal(customers.count,20)
  const bays=cars.slice(customers.first,customers.first+customers.count)
  const s=w.segments[29659]
  const keys=new Set(bays.map(slotKey))
  assert.equal(keys.size,bays.length)
  for(const quality of [0,2]){
    const ambient={world:w,cars:[],quality,people:[]}
    new Parking().update(ambient,along(s,56),()=>{})
    const n=ambient.cars.filter(c=>keys.has(c.slot)).length
    assert.ok(n>6&&n<20,'spawn '+n)
  }
  for(const p of bays){
    const key=slotKey(p)
    assert.equal(aisleAt(w,p),null)
    stream(p)
    const near=cars.filter(c=>c!==p&&dist(c,p)<23)
    assert.equal(w.courtSurface(p.x,p.z),'tar')
    for(const variant of [0,1,2])for(const dir of [-1,1]){
      const car={x:p.x,z:p.z,yaw:p.yaw+(dir===1?0:Math.PI),variant,hp:100,speed:0,driven:true}
      const drive={cars:[car,...near],people:[]}
      for(let j=0;j<148&&dist(p,car)<11.2;j++){
        const impact=driveCar(car,{gas:dir},1/30,w,drive)
        assert.ok(!impact&&lotClear(life,car,car,near),[key,p.x,p.z,variant,dir,j,impact].join('/'))
      }
      assert.ok(dist(p,car)>11.19,key)
      assert.equal(car.hp,100)
    }
  }
})

test('С бульвара на Ураева, 14 после загрузки на ПК и телефоне можно отъехать со всех мест и повернуть',async()=>{
  const {Run}=await import('../src/run.js')
  const {customers}=w.sites.uraevaParking
  const bays=w.parking.slice(customers.first,customers.first+customers.count)
  const street=w.segments[29659]
  const toRoad=p=>street.dz*(p.x-street.a.x)-street.dx*(p.z-street.a.z)
  for(const mobile of [false,true]){
    const g=new Run({world:w,mobile,settings:{quality:mobile?0:1,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{})
    g.travel(bays[10])
    g.stage()
    assert.ok(bays.filter(p=>g.parking.items.has(slotKey(p))).length>=7)
    for(const bay of bays)for(const variant of [0,1,2]){
      const car={variant,hp:100,driven:true,x:bay.x,z:bay.z,yaw:bay.yaw,speed:0}
      const near=bays.filter(p=>p!==bay&&dist(p,bay)<20)
      g.life.cars=[car,...near.map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))]
      g.life.people=[]
      Object.assign(g.player,{car,x:car.x,z:car.z,ground:0})
      g.fixtures.refresh(car)
      const dt=1/(mobile?30:60)
      for(let t=0;t<6;t+=dt){
        const turn=toRoad(car)<10.3
        g.t+=dt
        g.go(dt,{gas:car.speed<(turn?4.7:5.7)?1:0,steer:turn?1:0})
        if(Math.cos(car.yaw-bay.yaw)<.151||toRoad(car)<.05)break
      }
      assert.equal(car.hp,100)
      assert.ok(toRoad(car)>0&&toRoad(car)<6.65,slotKey(bay))
      assert.ok(Math.abs(Math.cos(car.yaw-bay.yaw))<.173)
    }
  }
})
