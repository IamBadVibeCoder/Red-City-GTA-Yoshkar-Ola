import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist,along} from '../tools/city41/access-core.mjs'
import {forestTile} from '../src/geo/wood.js'
import {approachPath} from '../src/geo/walk.js'
import {styleFor} from '../src/render/district.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {insideCar} from '../src/life/math.js'
import {collision} from '../src/life/road-space.js'
import {laneAt,lotClear} from '../src/life/parking-path.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {linesAt} from '../src/life/departures.js'
import {publicLines} from '../src/life/transit.js'
import data from '../src/render/walls56.json' with {type:'json'}

function render(b,detail){
  const g=new District(w)
  gradedBuilding(g,b,detail)
  for(const a of g.batches.values()){
    assert.ok(a.pos.every(Number.isFinite)&&a.tex.every(Number.isFinite),b.id)
    assert.equal(a.pos.length*2,a.tex.length*3)
  }
  return g
}
test('Паспорта стен учитываются адресно. Индивидуальные фасады сохраняют отделку',()=>{
  let checked=0
  const homes=new Set()
  for(const [id,address,kind] of data){
    const b=w.buildings[id],p=styleFor(b)
    assert.equal(b.addr,address)
    homes.add(address)
    if(p.med||b.boulevard)continue
    checked++
    if(kind==='brick')assert.ok(p.masonry&&!p.panel,address)
    if(kind==='panel')assert.ok(p.panel,address)
    if(kind==='concrete')assert.ok(!p.panel&&p.tile===6,address)
    if(kind==='wood')assert.ok(p.timber&&p.tile===4,address)
    for(const detail of [true,false])assert.ok(render(b,detail).batches.size)
  }
  assert.equal(homes.size,196)
  assert.ok(checked>=180)
})
test('Дом быта. Пять объёмов, светлый фасад и правильные вывески с обеих улиц',()=>{
  const b=w.buildings[29900]
  assert.equal(b.h,Math.max(...b.parts.map(p=>p.h)))
  assert.deepEqual(b.parts.map(p=>p.h),[18.25,4.35,4.35,8.48,9.43])
  for(const detail of [false,true]){
    const g=render(b,detail)
    const labels=g.signs.map(s=>s[0])
    for(const title of ['Дом Быта','Галамарт','ПРОСТАЯ ЕДА','MOBIROUND.ru','ЭМГУДО  АПТЕКА  ВИТА'])assert.ok(labels.includes(title))
    for(const title of ['ДНС','RAFA','Банкротное бюро','Эдем'])assert.ok(!labels.includes(title))
    const east=g.signs.find(([s])=>s==='Дом Быта')
    assert.ok(east[4]>.93&&east[5]>.34)
    const food=g.signs.find(([s])=>s==='ПРОСТАЯ ЕДА')
    assert.ok(food[4]>.34&&food[5]<-.93)
    const tri=[...g.batches.values()].reduce((s,t)=>s+t.idx.length/3,0)
    assert.ok(tri<(detail?9300:2450),tri)
    // For the two lobbies a centre ray crosses the original wall plane
    // and reaches the inset glass. A whole backing wall would hide it.
    for(const id of [7435,7436,2214]){
      const {x,z,nx,nz}=w.doors[id].retailEntry?.p||w.doors[id]
      const distances=[]
      for(const [key,a] of g.batches){
        if(key==='paving')continue
        for(let i=0;i<a.idx.length;i+=3){
          const coords=[0,1,2].map(j=>{
            const k=a.idx[i+j]*3,dx=a.pos[k]-x,dz=a.pos[k+2]-z
            return [dx*nz-dz*nx,a.pos[k+1],dx*nx+dz*nz]
          })
          const u=coords.map(c=>c[0]),y=coords.map(c=>c[1]),d=coords.map(c=>c[2])
          if(Math.min(...u)>.006||Math.max(...u)<-.006||Math.min(...y)>1.53||Math.max(...y)<1.53)continue
          if(Math.max(...d)>-3&&Math.min(...d)<1.32)distances.push(Math.max(...d))
        }
      }
      assert.ok(Math.max(...distances)<-1,id+' '+distances)
      if(detail)assert.ok(Math.max(...distances)>-1.6,id)
    }
  }
})
test('У дома быта можно пройти при полной парковке, на дорогах свободна полоса для фургона',async()=>{
  await walkers()
  const {first,count}=w.sites.houseSquare
  assert.equal(count,14)
  const cars=w.parking.slice(first,first+count).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const tile=forestTile(w,2,-6)
  assert.equal(tile.plants.filter(p=>p.id===29900).length,10)
  assert.equal(tile.gardens.filter(p=>p.id===29900).length,21)
  assert.ok(linesAt(publicLines,w.stops[20]).length)
  assert.equal(w.courtSurface(226,-762),'stone')
  for(const c of cars){
    stream(c)
    assert.ok(c.parallel)
    const road=w.nearest(c.x,c.z,10)
    assert.ok(road&&road.d>road.s.r.width*.5+1.59)
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    assert.ok(lotClear(life,c,c,cars.filter(q=>q!==c)),JSON.stringify(c))
  }
  for(const id of [8205,8206,11763,71974,51192,51191,51292,86711,86712]){
    const s=w.segments[id]
    for(let u=0;u<s.len;u+=.18){
      if(s.r.drive)for(const dir of [-1,1]){
        const v=laneAt(s,u,dir)
        assert.ok(!cars.some(c=>collision({variant:2},v,v.yaw,c,.24)),id+' '+u)
      }
      else assert.ok(!cars.some(c=>insideCar(along(s,u),c,.82)),id+' '+u)
    }
  }
  for(const d of w.buildings[29900].doors){
    const path=approachPath(w,d).path
    for(let i=1;i<path.length;i++){
      const a=path[i-1],b=path[i],n=Math.ceil(dist(a,b)/.1)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(b.x-a.x)*j/n,z:a.z+(b.z-a.z)*j/n},h=w.floor(p.x,p.z)
        stream(p)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82&&!cars.some(c=>insideCar(p,c,.82)),d.id)
      }
    }
  }
})
