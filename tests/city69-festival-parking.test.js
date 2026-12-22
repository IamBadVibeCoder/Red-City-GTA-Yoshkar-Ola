import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {approachPath} from '../src/geo/walk.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {insideCar} from '../src/life/math.js'
import {slotKey} from '../src/life/bays.js'
import {collision} from '../src/life/road-space.js'
import {aisleAt,lotClear,laneAt} from '../src/life/parking-path.js'

const {first,count,areas}=w.sites.festivalBays69
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=cars.slice(first,first+count)

test('На Фестивальной проезжают встречные машины и пешеходы доходят до дверей',async()=>{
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
  assert.ok(doors.length>=5)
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
test('В карманах у Фестивальной, 66 стоят машины, из каждого места можно выехать на Фестивальную',async()=>{
  await walkers()
  assert.equal(count,12)
  assert.equal(areas.length,3)
  const bays=slots
  const s=w.segments[35996]
  const keys=new Set(bays.map(slotKey))
  assert.equal(keys.size,bays.length)
  for(const quality of [0,2]){
    const ambient={world:w,cars:[],quality,people:[]}
    new Parking().update(ambient,along(s,21),()=>{})
    const n=ambient.cars.filter(c=>keys.has(c.slot)).length
    assert.ok(n>6&&n<=count,'spawn '+n)
  }
  for(const p of bays){
    const key=slotKey(p)
    assert.equal(aisleAt(w,p),null)
    stream(p)
    const near=cars.filter(c=>c!==p&&dist(c,p)<23)
    assert.equal(w.courtSurface(p.x,p.z),'tar')
    assert.equal(tyreSurface(w,p.x,p.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},p.x,p.z),'tar')
    const nearRoad=w.nearest(p.x,p.z,10)
    assert.ok(nearRoad?.d>nearRoad?.s.r.width*.5+2.42,key)
    for(const variant of [0,1,2])for(const dir of [-1,1]){
      const car={x:p.x,z:p.z,yaw:p.yaw+(dir===1?0:Math.PI),variant,hp:100,speed:0,driven:true}
      const drive={cars:[car,...near],people:[]}
      for(let j=0;j<148&&dist(p,car)<7.16;j++){
        const impact=driveCar(car,{gas:dir},1/30,w,drive)
        assert.ok(!impact&&lotClear(life,car,car,near),[key,p.x,p.z,variant,dir,j,impact].join('/'))
      }
      assert.ok(dist(p,car)>7.15,key)
      assert.equal(car.hp,100)
    }
  }
})

test('Фестивальная, 66. При полной загрузке карманов на ПК и телефоне можно повернуть на улицу',async()=>{
  const {Run}=await import('../src/run.js')
  const bays=w.parking.slice(first,first+count)
  for(const mobile of [false,true]){
    const g=new Run({world:w,mobile,settings:{quality:mobile?0:1,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{})
    g.travel(bays[6])
    g.stage()
    assert.ok(bays.filter(p=>g.parking.items.has(slotKey(p))).length>=6)
    for(const bay of bays)for(const variant of [0,1,2])for(const dir of [-1,1]){
      const car={variant,hp:100,driven:true,x:bay.x,z:bay.z,yaw:bay.yaw,speed:0}
      const near=bays.filter(p=>p!==bay&&dist(p,bay)<20)
      g.life.cars=[car,...near.map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))]
      g.life.people=[]
      Object.assign(g.player,{car,x:car.x,z:car.z,ground:0})
      g.fixtures.refresh(car)
      const dt=1/(mobile?30:60)
      for(let t=0;t<6;t+=dt){
        const turn=dist(bay,car)>3.96
        g.t+=dt
        g.go(dt,{gas:car.speed<(turn?4.7:5.7)?1:0,steer:turn?dir:0})
        if(Math.cos(car.yaw-bay.yaw)<.151)break
      }
      const hit=w.nearest(car.x,car.z,8,s=>s.id===35995||s.id===35996)
      const msg=[bays.indexOf(bay),dir,mobile,variant,car.hp,hit?.d,Math.cos(car.yaw-bay.yaw)].join(' ')
      assert.equal(car.hp,100,msg)
      assert.ok(hit&&hit.d<3.12,msg)
      assert.ok(Math.abs(Math.cos(car.yaw-bay.yaw))<.173,msg)
    }
  }
})
