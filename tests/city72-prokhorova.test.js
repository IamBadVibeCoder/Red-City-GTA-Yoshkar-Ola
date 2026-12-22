import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,stream} from '../tools/city41/access-core.mjs'
import {aisleAt,lotClear,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'
import {gated,closedArm} from '../src/life/junction.js'
import {slotKey} from '../src/life/bays.js'
import {styleFor} from '../src/render/district.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {forestTile} from '../src/geo/wood.js'
import plants from '../src/geo/prokhorova-gardens72.json' with {type:'json'}

const {first,count}=w.sites.prokhorovaParking72
const cars=w.parking.slice(first,first+count).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))
const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

test('Прохорова, 31Б и 41. При занятых соседних местах фургоны покидают оба кармана в обе стороны',t=>{
  assert.equal(count,4)
  assert.equal(cars.length,count)
  assert.deepEqual(cars.map(c=>aisleAt(w,c)?.s.id),[92222,78472,78472,78472])
  assert.deepEqual(cars.map(c=>w.courtSurface(c.x,c.z)),['tar','grit','grit','grit'])
  assert.deepEqual(cars.map(c=>slotKey(c)),[3866488,3918531591,4152668018,2525946459])
  let probes=0
  for(const c of cars){
    assert.ok((slotKey(c)&511)<c.occupancy*512)
    stream(c)
    const near=w.near(c.x,c.z,21,'parking').filter(p=>dist(p,c)>.04)
      .map(p=>({...p,variant:2,hp:100,speed:0,parked:true}))
    for(const dir of [-1,1]){
      const out=parkingPath(c,aisleAt(w,c),dir)
      assert.ok(out)
      for(let i=0;i<=200;i++){
        const p=samplePath(out.path,out.length*i/200)
        assert.ok(lotClear(life,c,p,near),[slotKey(c),dir,i])
        probes++
      }
    }
  }
  assert.equal(probes,1608)
  t.diagnostic('Положений фургона '+probes)
})

test('У ворот подъёмный шлагбаум срабатывает на подъезд фургона с обеих сторон',()=>{
  const q=w.sites.liftGates.find(g=>g.osm===14191268890)
  assert.ok(q)
  stream(q)
  const o=fixtures.lifts.find(g=>g.osm===q.osm)
  const road=w.segments[92219]
  assert.ok(road.liftGates.includes(q))
  for(const dir of [1,-1]){
    const car={variant:2,driven:true,hp:100,speed:3.74,yaw:q.angle+(dir<0?Math.PI:0),
      x:q.x-dir*6.5*Math.sin(q.angle),z:q.z+dir*6.5*Math.cos(q.angle)}
    const run={...life,cars:[car]}
    assert.ok(gated(run,road))
    for(let i=0;i<36;i++)fixtures.senseLifts(1/30,run)
    assert.equal(o.lift,1)
    assert.ok(!gated(run,road)&&!closedArm(run,car,q,car.yaw))
    for(let i=0;i<180;i++)fixtures.senseLifts(1/30,{...run,cars:[]})
    assert.equal(o.lift,0)
  }
})

test('Двери открываются при полной стоянке, ряды растений и садик остаются вне подходов',()=>{
  for(const d of w.sites.prokhorova72.doors){
    const {path}=approachPath(w,d)
    for(let j=1;j<path.length;j++){
      const a=path[j-1],z=path[j]
      for(let i=0;i<=100;i++){
        const p={x:a.x+(z.x-a.x)*i/100,z:a.z+(z.z-a.z)*i/100}
        assert.ok(!cars.some(c=>insideCar(p,c,.96)),d.id)
      }
    }
  }
  let trees=0
  for(const [id,x,z,h,kind] of plants.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const p=(h>0?tile.plants:tile.gardens).find(q=>q.site==='planted'&&q.id===id&&x===q.x&&z===q.z)
    assert.ok(p&&p.kind===kind&&p.h===Math.abs(h),[x,z])
    assert.equal(w.courtSurface(x,z,.825),null)
    if(h>0)trees++
  }
  assert.equal(trees,6)
  assert.equal(plants.tall.length,19)
})

test('Профиль кровли пристроек согласован с основным кирпичным корпусом и железными воротами',()=>{
  for(const [id,peak]of [[11778,1.963],[19667,0],[10585,.866],[19555,0],[1151,0],[19552,0],[19554,0]]){
    const b=w.buildings[id]
    assert.equal(styleFor(b).peak,peak,id)
    for(const detail of [false,true]){
      const g=new District(w)
      gradedBuilding(g,b,detail)
      assert.ok(g.batches.get('district')?.pos.length>0,id)
      for(const row of g.batches.values())
        assert.ok(row.pos.every(Number.isFinite)&&row.rgb.every(Number.isFinite)&&row.tex.every(Number.isFinite),id)
    }
  }
})
