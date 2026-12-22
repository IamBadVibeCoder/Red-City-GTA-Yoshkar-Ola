import court69 from '../src/geo/stroiteley-court69.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {stroiteleyEntries69} from '../src/geo/stroiteley69.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {aisleAt,lotClear,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const homes=stroiteleyEntries69.map(([id])=>w.buildings[id])
const doors=homes.flatMap(b=>b.doors.filter(d=>d.porch?.suburb==='stroiteley69'))

test('Строителей, 17–23А и 48. У 23 входов сохранены старые номера дверей и адресные стороны',()=>{
  const {first,count}=w.sites.stroiteley69
  assert.equal(doors.length,23)
  assert.equal(count,6)
  const expected=[
    [1115,1,53,[4656,first,4657,4658,first+1,4659]],
    [1123,1,53,[4672,first+2,4673,4674,first+3,4675]],
    [1088,1,52,[4590,first+4,4591,4592]],
    [1095,2,322,[4608,first+5,4609,4610]],
    [1078,3,233,[4562,4563,4564]]
  ]
  for(const [id,i,azimuth,keys]of expected){
    const b=w.buildings[id]
    assert.equal(b.porches.length,keys.length)
    let last=0
    for(const [j,key]of keys.entries()){
      const d=w.doors[key],p=d.porch,end=id===1078&&!j
      assert.equal(d.b,b)
      assert.equal(p.i,end?2:i)
      assert.equal(p.stairNo,j+1)
      assert.ok(p.u>last+4)
      last=p.u
      const rad=(end?323:azimuth)*Math.PI/180
      assert.ok(d.nx*Math.sin(rad)-d.nz*Math.cos(rad)>.999)
      const e=edge(b.p,p.i)
      assert.ok(dist(p,e.point(p.u))<.003)
      assert.ok(dist(d,e.point(p.u,.956))<.003)
      const flight=w.sites.courtyardSteps.find(s=>s.porch===p)
      assert.ok(flight)
      for(const side of [-1,0,1]){
        const end=flight.at(side*flight.half,flight.depth)
        const r=w.nearest(end.x,end.z,4,s=>s.r.drive&&!s.r.bridge)
        assert.ok(!r||r.d>=r.s.r.width*.5+.38,[key,side].join(' '))
      }
    }
  }
})

test('Детальные и дальние фасады пяти домов. Одна табличка каждого подъезда',()=>{
  for(const b of homes)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos,idx} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),b.id)
      assert.ok(idx.every(i=>i>=0&&i*3<pos.length))
      size+=pos.length
    }
    assert.ok(size>1000&&size<520000,[b.id,detail,size])
    if(detail&&b.id===1095)assert.equal(g.signs.filter(s=>s[0]==='СТРОИТЕЛЕЙ').length,1)
    if(detail&&b.id===1123)assert.ok(g.signs.some(s=>s[0]==='17А'&&s[7]===.336))
    if(detail)for(const d of doors.filter(d=>d.b===b))
      assert.equal(g.signs.filter(s=>s[0]==='ПОДЪЕЗД '+d.porch.stairNo).length,1,d.id)
  }
})

test('Проезд под теплосетью у дома 17А и низкие участки вдоль газона',()=>{
  const [line]=w.buildings[1123].suburbPipe
  assert.ok(line.radius>.17&&line.radius<.19)
  assert.equal(line.spans.length,3)
  let crossing=0
  for(const [a,b,y] of line.spans){
    for(let t=a;t<b;t+=.1){
      const p=line.f.at(t,0)
      const n=w.nearest(p.x,p.z,5,s=>s.r.drive&&!s.r.bridge)
      if(!n||n.d>n.s.r.width*.5+.7)continue
      crossing++
      assert.equal(n.s.id,20656)
      assert.ok(y-line.radius>5)
      assert.ok(w.clearance(p.x,p.z,.23,0)>5)
    }
  }
  assert.ok(crossing>=45)
  for(const p of line.posts)assert.ok(w.structural(p.x,p.z,.042))
})

test('Стоянки у 17, 17А и 48. Выезд фургона с занятыми соседними местами',()=>{
  const {first,count}=w.sites.stroiteleyBays69
  assert.equal(count,18)
  assert.equal(w.sites.stroiteleyBays69.parallel,first+14)
  const van=p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100})
  const cars=w.parking.slice(first,first+count).map(van)
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  assert.equal(cars.length,count)
  for(const c of cars){
    stream(c)
    const lane=aisleAt(w,c)
    assert.ok(lane)
    assert.equal(tyreSurface(w,c.x,c.z),lane.s.id===74585?'paved':'gravel')
    const near=w.near(c.x,c.z,21,'parking').filter(p=>dist(p,c)>.04).map(van)
    assert.ok(near.length)
    assert.equal(!!c.parallel,lane.s.id===74585)
    let possible=0
    for(const dir of [-1,1]){
      const move=parkingPath(c,lane,dir)
      if(c.parallel&&!move)continue
      assert.ok(move)
      possible++
      for(let i=0;i<=200;i++){
        const p=samplePath(move.path,move.length*i/200)
        assert.ok(lotClear(life,c,p,near),[c.x,c.z,dir,i].join(' '))
      }
    }
    assert.equal(possible,c.parallel?1:2)
  }
})

test('Ограда перед домами 17 и 48 не попадает на тротуар и оставляет открытым съезд',()=>{
  const strips=w.sites.courts42.rails.filter(r=>r.ironEdge&&court69.rails.some(
    ([a,b,c,d])=>r.x===(a+c)*.5&&r.z===(b+d)*.5))
  assert.equal(strips.length,49)
  for(const p of strips){
    assert.ok(p.width<2.46)
    stream(p)
    assert.ok(fixtures.at(p.x,p.z,.042))
    for(const k of [-.5,0,.5]){
      const x=p.x+p.width*k*Math.cos(p.angle),z=p.z+p.width*k*Math.sin(p.angle)
      const n=w.nearest(x,z,4)
      assert.ok(!n||n.d>n.s.r.width*.5+.68)
    }
  }
})

test('Из каждого подъезда можно выйти к проезду. Прежняя квартира восстанавливается на телефоне и ПК',async()=>{
  await walkers()
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null}),places=directory(w)
  const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  for(const d of doors){
    const cars=w.parking.filter(c=>dist(c,d)<80).map(c=>({...c,variant:2}))
    const {path,road}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.125)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        assert.ok(!cars.some(c=>insideCar(p,c,.86)),d.id)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
      }
    }
    assert.ok(places.some(p=>p.door===d),d.id)
    const legacy=d.id<w.sites.stroiteley69.first
    if(legacy)assert.equal(old.doors[d.id].b.id,d.b.id)
    for(const mobile of [false,true]){
      const world=legacy?old:w,src=world.doors[d.id],g=game(world,mobile)
      g.load(true,{})
      g.money=17214
      const x=src.x+.82*src.nx,z=src.z+.82*src.nz
      Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      assert.equal(updatedEntrance(w,saved.explore).interior.id,d.id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,d.id)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,d.id,'повторный вход '+d.id)
    }
  }
})
