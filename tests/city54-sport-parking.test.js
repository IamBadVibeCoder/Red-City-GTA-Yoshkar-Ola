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

const {first,count,areas}=w.sites.boulevardParking
const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=cars.slice(first,first+count)

test('В дворах бульвара 70-летия Победы и Петрова, 21 фургон выезжает с каждого места при занятых соседних рядах',async()=>{
  await walkers()
  assert.equal(first,9746)
  assert.equal(count,58)
  assert.equal(areas.length,12)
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
  assert.equal(turns,112)
})

test('Возле домов на бульваре 70-летия Победы и Петрова, 21 проезжают встречные машины и пешеходы доходят до дверей',async()=>{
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


test('4Б. Из четырёх мест вдоль подъездов легковая и фургон выезжают при занятых соседних местах',async()=>{
  await walkers()
  const {kerb}=w.sites.boulevardParking
  assert.equal(kerb.first,first+count)
  assert.equal(kerb.count,4)
  const list=cars.slice(kerb.first,kerb.first+kerb.count)
  for(const bay of list){
    assert.ok(bay.parallel)
    assert.equal(w.courtSurface(bay.x,bay.z),'tar')
    const hit=aisleAt(w,bay)
    assert.equal(hit.s.id,48185)
    const path=parkingPath(bay,hit,-1)
    assert.ok(path)
    const near=cars.filter(c=>c!==bay&&dist(c,bay)<20)
    const n=Math.ceil(path.length/.1)
    stream(bay)
    for(const variant of [0,2])for(let i=0;i<=n;i++)
      assert.ok(lotClear(life,{...bay,variant},samplePath(path.path,i*path.length/n),near),[hit.t,variant,i])
    for(const d of w.buildings[23138].doors){
      const points=approachPath(w,d).path
      for(let i=1;i<points.length;i++){
        const a=points[i-1],z=points[i],n=Math.ceil(dist(a,z)/.12)
        for(let j=0;j<=n;j++)
          assert.ok(!insideCar({x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n},bay,.83),d.id)
      }
    }
  }
})
