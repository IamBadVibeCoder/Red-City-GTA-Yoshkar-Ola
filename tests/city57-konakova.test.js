import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,stream,walkers,open,headroom,fixtures} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {climbGeometry} from '../src/geo/climb-geometry.js'
import {localFrame} from '../src/geo/civic-square.js'
import {insideCar} from '../src/life/math.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import garden from '../src/geo/konakova-gardens56.json' with {type:'json'}
import {forestTile} from '../src/geo/wood.js'

const deck=w.buildings[30341],house=w.buildings[5182]
const road=i=>{
  const s=w.segments[i]
  return localFrame(s.a.x,s.a.z,Math.atan2(s.dz,s.dx))
}

test('Конакова, 62 — ограждённая площадка и выступающий блок вентиляции между жилыми корпусами',()=>{
  const {east,west,vent}=deck.konakovaPodium
  assert.equal(deck.h,1.17)
  const deckPoint=east.at(9,-6.8)
  assert.ok(w.solid(deckPoint.x,1.05,deckPoint.z))
  assert.ok(!w.solid(deckPoint.x,1.64,deckPoint.z))
  for(const f of [east,west]){
    const p=f.at(4,-.095)
    stream(p)
    assert.ok(w.solid(p.x,2.38,p.z))
    assert.ok(!w.solid(p.x,2.94,p.z))
    const near=f.at(4,.3)
    const ledges=climbGeometry({world:w,fixtures},near.x,near.z,1.2)
    assert.ok(!ledges.some(l=>l.building===deck))
  }
  const p=east.at(vent.u,.21)
  assert.ok(w.solid(p.x,3.54,p.z))
  assert.ok(!w.solid(p.x,3.91,p.z))
  const {north,kiosks,lamp}=house.konakovaCourt
  for(const {left:l,right:r,back:b,front:f,h} of kiosks){
    const p=north.at((l+r)*.5,(b+f)*.5),a=north.at(l,(b+f)*.5)
    assert.ok(w.blocked(a.x,a.z,.24))
    assert.ok(w.solid(p.x,h-.09,p.z))
    assert.ok(!w.solid(p.x,h+.39,p.z))
  }
  const pole=north.at(lamp.u,lamp.v)
  assert.ok(w.blocked(pole.x,pole.z,.22))
})

test('Обе степени детализации строят площадку без лишнего этажа над двором',()=>{
  for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,deck,detail)
    const batches=[...g.batches.values()]
    assert.ok(batches.some(q=>q.pos.length>128))
    assert.ok(batches.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)))
    assert.equal(g.batches.has('court'),true)
    assert.equal(g.batches.has('fineNet'),detail)
    assert.equal(g.batches.has('workshop'),false)
  }
})

test('Проход от дороги к служебным пристройкам и между домами 62 и 64 при занятой парковке',async()=>{
  await walkers()
  const {north}=house.konakovaCourt
  const paths=[
    [north,[[35.96,9.12],[13.2,9.12],[-4.7,9.12]]],
    [north,[[8.62,9.12],[8.62,20.72]]],
    [road(12385),[[5.21,-3.15],[5.21,-18.18],[28.3,-18.18]]],
    [road(12385),[[20,-18.18],[20,-10.65]]],
    [road(12386),[[4.21,-5.975],[22.08,-5.975]]],
    [road(12387),[[.08,-5.975],[26.06,-5.975]]],
    [road(12388),[[.08,-5.975],[34.62,-5.975]]]
  ]
  let probes=0
  for(const [f,path]of paths)for(let k=1;k<path.length;k++){
    const [u,v]=path[k-1], [t,z]=path[k],n=Math.ceil(Math.hypot(u-t,v-z)/.1)
    for(let i=0;i<=n;i++){
      const p=f.at(u+(t-u)*i/n,v+(z-v)*i/n)
      stream(p)
      const hit=w.near(p.x,p.z,4.7,'parking').find(q=>insideCar(p,{...q,variant:2},.364))
      assert.ok(open(p)&&!hit&&headroom(p)>1.82,[p.x,p.z])
      probes++
    }
  }
  assert.ok(probes>1700)
  for(const [,x,z,h]of garden.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const found=(h>0?tile.plants:tile.gardens).some(p=>p.x===x&&p.z===z&&p.site==='planted')
    assert.ok(found,[x,z])
    assert.ok(!w.courtSurface(x,z,h>0?1.64:.825))
  }
})

test('Улица Конакова — выезд от всех новых мест и проезд фургона по обеим полосам',async()=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const {first,count}=w.sites.konakovaLots57
  const spaces=cars.slice(first,first+count)
  assert.equal(count,28)
  assert.equal(spaces.filter(c=>c.parallel).length,6)
  let probes=0
  for(const c of spaces){
    stream(c)
    const near=cars.filter(q=>q!==c&&dist(c,q)<19),hit=aisleAt(w,c)
    assert.ok(hit)
    let exits=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      exits++
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const p=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,p,near),[hit.s.id,dir,j])
        probes++
      }
    }
    assert.ok(exits>0,[c.x,c.z])
  }
  assert.ok(probes>3800)
  let samples=0
  for(const id of [12384,12385,12386,12387,12388,12389,41384,41385,83085,83216]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.1);j++){
      const p=laneAt(s,Math.min(s.len,j*.1),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      samples++
    }
  }
  assert.ok(samples>7900)
})
