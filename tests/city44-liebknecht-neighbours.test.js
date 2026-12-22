import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,dist} from '../tools/city41/access-core.mjs'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {directory} from '../src/geo/places.js'
import {playPad} from '../src/geo/courts42.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {slotKey} from '../src/life/bays.js'
import {insideCar,vehicleLength,vehicleWidth} from '../src/life/math.js'
import {District,building} from '../src/render/buildings.js'
import main from '../src/geo/liebknecht44.json' with {type:'json'}
import near from '../src/geo/michurina44.json' with {type:'json'}
import court from '../src/geo/pavlenko51-court44.json' with {type:'json'}

const houses=[...main.profiles,...near.profiles]
const entries=w.doors.filter(d=>d.porch?.suburb==='liebknecht44')
test('37 домов. Одна метка на каждый подъезд, у каждой метки свой вход с правильной стороны',()=>{
  let old=0
  const keys=new Set(),places=new Set(directory(w).map(p=>p.door))
  assert.equal(houses.length,37)
  for(const survey of [main,near]){
    let id=survey.first
    for(const [house,addr,levels,count,doors] of survey.profiles){
      const b=w.buildings[house]
      assert.equal(b.addr,addr)
      assert.equal(b.levels,levels)
      assert.equal(b.suburbHome,'liebknecht44')
      assert.equal(b.porches.length,doors.length)
      for(const [j,[wall,u,key,n=count]] of doors.entries()){
        const d=w.doors[key??id++],p=d.porch
        if(key!=null)old++
        assert.ok(!keys.has(d.id)&&places.has(d),d.id)
        keys.add(d.id)
        assert.equal(d.b,b)
        assert.equal(p.stairNo,j+1)
        assert.ok(dist(d,edge(b.p,wall).point(u,.956))<.001)
        assert.ok(!b.doors.some(q=>d!==q&&dist(d,q)<1.9))
        const s=w.steps(d.x,d.z)
        assert.equal(s?.porch,p)
        assert.equal(s.count,n)
        const q=approachPath(w,d)
        assert.ok(q?.road&&dist(q.path[0],d)<.04,String(d.id))
      }
    }
    assert.equal(id,survey===main?8191:8226)
  }
  assert.equal(entries.length,168)
  assert.equal(keys.size,168)
  assert.equal(old,109)
})

test('168 жилых дверей открываются в игре на ПК и телефоне, персонаж выходит к своему дому',async()=>{
  await warmRooms()
  for(const mobile of [false,true]){
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{})
    for(const d of entries){
      const {x,z}=d
      Object.assign(g.player,{x,z,speed:0,ground:w.floor(x,z)})
      assert.equal(g.interaction?.[2]?.id,d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      assert.ok(g.room?.home)
      g.leave()
      assert.ok(dist(g.player,d)<4,String(d.id))
    }
  }
})

test('Ступени 168 подъездов не нависают над проезжей частью',()=>{
  for(const d of entries){
    const s=w.steps(d.x,d.z)
    for(const v of [0,s.depth*.5,s.depth])for(const u of [-s.half,0,s.half]){
      const p=s.at(u,v),hit=w.nearest(p.x,p.z,10,s=>s.r.drive)
      if(hit)assert.ok(hit.d>hit.s.r.width*.5+.35,[d.id,hit.s.id,p.x,p.z,hit.d].join(' '))
    }
  }
})

test('Оба уровня детализации строят стены на всех адресах, четыре портала Павленко остаются на улице',()=>{
  for(const [id] of houses)for(const detail of [false,true]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    const facade=g.batches.get('district')
    assert.ok(facade?.pos.length>144,id)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),id)
  }
  const b=w.buildings[13189]
  assert.deepEqual(b.porches.map(p=>p.i),[1,1,1,1])
  assert.ok(b.porches.every(p=>p.nz<-.7))
})

const nearCars=w.parking.filter(c=>c.x>2650&&c.x<4250&&c.z>=-1050&&c.z<1150)
  .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
test('Павленко, 51. К обеим площадкам можно пройти от подъездов и между припаркованных машин',async()=>{
  await walkers()
  const e=edge(w.buildings[13189].p,3)
  for(const [kind,x,z] of court.rows){
    assert.ok(w.sites.recreation.some(p=>p.kind===kind&&p.x===x&&p.z===z))
    assert.equal(playPad(w,x,z)?.style,3)
    assert.equal(shoeSurface({world:w},{},x,z),'tar')
    assert.equal(tyreSurface(w,x,z),'paved')
  }
  for(const path of [
    [[56.24,37.38],[58.42,22.64],[53.55,22.64],[53.55,17.74],[51.12,17.74]],
    [[58.42,22.64],[62.86,22.64],[62.86,17.64],[65.13,17.64]],
    [[53.55,17.74],[53.55,11.93],[62.86,11.99],[62.86,17.64]]
  ]){
    let a=e.point(...path[0])
    for(const local of path.slice(1)){
      const b=e.point(...local),n=Math.ceil(dist(a,b)/.16)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n}
        stream(p)
        assert.ok(open(p,w.floor(p.x,p.z)),JSON.stringify(p))
        assert.ok(nearCars.every(c=>!insideCar(p,c,.81)))
        assert.ok(w.courtSurface(p.x,p.z)==='stone'||playPad(w,p.x,p.z)||
          w.nearest(p.x,p.z,3.8,s=>s.id===41977||s.id===85066))
      }
      a=b
    }
  }
})

test('Павленко, 51 и Карла Либкнехта, 69А. Параллельные машины не мешают проезду и тротуару',()=>{
  const keys=new Set(w.parking.slice(0,9212).map(slotKey))
  for(const [from,n,id,side] of [[9212,7,35756,-1],[9219,4,9477,1]]){
    const s=w.segments[id]
    for(const spot of w.parking.slice(from,from+n)){
      const c={...spot,variant:2}
      assert.ok(c.parallel&&!keys.has(slotKey(c)))
      keys.add(slotKey(c))
      stream(c)
      assert.ok(Math.abs(Math.cos(c.yaw)*s.dx+Math.sin(c.yaw)*s.dz)<1e-5)
      const length=vehicleLength(c)*.5,width=vehicleWidth(c)*.5
      for(const dir of [-1,1])for(let u=-length;u<length+.01;u+=.12){
        const x=c.x+u*s.dx-dir*s.dz*width,z=c.z+u*s.dz+dir*s.dx*width
        assert.equal(w.courtSurface(x,z),'tar')
        assert.ok(!w.blocked(x,z,.25,0,true)&&!fixtures.at(x,z,.25))
        assert.ok(side*((z-s.a.z)*s.dx-(x-s.a.x)*s.dz)>s.r.width*.5+.32)
      }
    }
    for(let t=0;t<s.len;t+=.25){
      const p=along(s,t,side*(s.r.width*.5-1.08))
      assert.ok(nearCars.every(c=>!insideCar(p,c,1.34)))
    }
  }
})

test('Павленко, 60 и Мичурина, 40. Проезд оставляет пешеходам место у обоих углов',()=>{
  const s=w.segments[23179]
  assert.deepEqual(s.a.links.map(s=>s.id),[23178,23179,87138,87139])
  assert.equal(s.b,w.segments[23180].a)
  for(let i=0;i<=200;i++){
    const p=along(s,s.len*i/200)
    assert.ok(!w.structural(p.x,p.z,s.r.width*.5+1.24),String(i))
  }
})
