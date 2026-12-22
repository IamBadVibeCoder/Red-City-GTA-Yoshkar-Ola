import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,dist} from '../tools/city41/access-core.mjs'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {slotKey} from '../src/life/bays.js'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {stepLevel} from '../src/geo/shop-steps.js'
import {edge} from '../src/geo/blocks.js'
import {contains} from '../src/geo/index.js'
import {directory,search} from '../src/geo/places.js'
import {makeRoom} from '../src/indoors/index.js'
import {localGoods} from '../src/indoors/goods.js'
import {District,building} from '../src/render/buildings.js'
import {warmRooms} from '../src/venue-loader.js'

await warmRooms()
await walkers()
const {gates,doors}=w.sites.arcade71
const parking=w.sites.arcadeBays71,life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(parking.first,parking.first+parking.count)
const full=w.parking.filter(b=>slots.some(p=>dist(p,b)<21))
  .map(q=>({...q,variant:2,parked:true,uncrewed:true,speed:0}))

test('У торгового ряда и почты сохранены адрес, подъезды, этажность и все отдельные входы',()=>{
  const units=directory(w)
  assert.equal(doors.length,6)
  assert.equal(w.arcade71.length,13)
  assert.equal(w.buildings[13190].porches.length,4)
  assert.equal(w.buildings[5901].porches.length,6)
  assert.equal(w.buildings[20026].levels,2)
  assert.equal(w.buildings[20026].addr,'улица Орая, 68')
  assert.equal(w.buildings[19132].addr,'улица Петрова, 25А')
  assert.equal(gates.arcade.tenants.length,6)
  assert.equal(gates.barber.arcade71.i,17)
  assert.equal(gates.plus.stairs.at,gates.planet.stairs.at)
  assert.notEqual(gates.plus.stairs.approach,gates.planet.stairs.approach)
  for(const d of doors){
    const e=edge(d.b.p,d.arcade71.i)
    assert.ok(dist(d,e.point(d.arcade71.u))<.001)
    for(const t of d.tenants){
      assert.ok(contains(t.x,t.z,d.b))
      assert.ok(search(units,t.name,d).some(entry=>entry.door===d),t.name)
      const r=makeRoom(d,t)
      if(d===gates.mail){
        assert.equal(r.profile.code,'424036')
        assert.equal(r.profile.postCounter,true)
      }
      if(t.name==='Головные уборы'){
        assert.equal(r.profile.code,'hats71')
        assert.deepEqual(localGoods(t).map(q=>q.id),['hat','scarf','mittens','kid-scarf'])
      }
      if(t.name==='Время бритья')assert.equal(r.profile.code,'barber71')
      for(let j=0;j<=96;j++){
        const z=r.exit.z+(r.counter.z-r.exit.z)*j/96
        assert.ok(!r.blocked(0,z,.41),t.name+' '+z)
      }
      r.dispose()
    }
  }
  for(const id of [19132,13190,20026,5901,6369])for(const detail of [true,false]){
    const g=new District(w)
    building(g,w.buildings[id],detail)
    for(const batch of g.batches.values())if(batch.pos)assert.ok(batch.pos.every(Number.isFinite))
  }
})

test('Высоты лестниц, пандус отделения № 36 и зазоры у проезжей части',()=>{
  assert.equal(gates.arcade.stairs.side,true)
  const {rows}=streetEdges(w)
  for(const d of doors){
    const row=rows.find(([id])=>id===d.id)
    if(row)assert.ok(row[2]>.4)
    for(const s of [d.stairs,d.stairs.ramp].filter(Boolean)){
      const u=s.edge!=null?(s.edge-s.half)/2:s.approach??0
      let level=s.height
      for(let k=1;k<144;k++){
        const p=s.at(u,k*s.depth/144)
        const step=w.steps(p.x,p.z)
        assert.equal(step?.count,s.count,String(d.id))
        const h=stepLevel(step,p.x,p.z)
        assert.ok(h<=level+.0001&&h>=level-.04)
        stream(p)
        // Sample the full height field up to the wall. The player's centre must
        // keep its normal collision radius away from the closed door.
        const v=(p.x-d.x)*d.nx+(p.z-d.z)*d.nz
        if(v>=.39)assert.ok(open(p,h),[d.id,k])
        level=h
      }
      assert.ok(level<.223)
    }
  }
  for(const u of [-3.308,3.291]){
    const p=gates.plus.stairs.at(u,3.721)
    assert.ok(w.blocked(p.x,p.z,.12))
  }
})

test('Дворовые стоянки у 25А и 68. Отъезд фургона и сквозной проезд в обе стороны',t=>{
  assert.equal(slots.length,21)
  const keys=new Set(w.parking.slice(0,parking.first).map(slotKey))
  let turns=0,probes=0
  for(const slot of slots){
    const key=slotKey(slot),car=full.find(c=>dist(slot,c)<.01)
    assert.ok(car&&!keys.has(key))
    keys.add(key)
    assert.equal(tyreSurface(w,car.x,car.z),'paved')
    assert.equal(shoeSurface(life,{ground:0},car.x,car.z),'tar')
    const hit=aisleAt(w,car)
    assert.ok(hit)
    const near=full.filter(p=>p!==car&&dist(car,p)<20)
    stream(car)
    for(const dir of [-1,1]){
      const route=parkingPath(car,hit,dir)
      assert.ok(route)
      for(let i=0;i<=120;i++){
        assert.ok(lotClear(life,car,samplePath(route.path,route.length*i/120),near),[key,i])
        probes++
      }
      turns++
    }
  }
  for(const id of [49509,49510,49511,25073,25074,1432])for(const dir of [-1,1]){
    const s=w.segments[id]
    for(let i=0;i<=Math.ceil(s.len/.13);i++){
      const p=laneAt(s,Math.min(s.len,i*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,full),[id,i,dir])
      probes++
    }
  }
  assert.equal(turns,42)
  t.diagnostic('Выездов '+turns+', положений '+probes)
})

test('Угловой пандус аптек позволяет заехать с торца и попасть к обеим дверям',()=>{
  const s=gates.plus.stairs
  const path=[[6.01,4.52],[6.01,3.8],[6.01,-4.93],[4.473,-4.93],[4.473,2.638],[3.102,2.638],[3.102,1.016],[1.18,1.016],[-1.18,1.016]]
  let last=0
  for(let n=1;n<path.length;n++){
    const [x,z]=path[n-1],[u,v]=path[n]
    const len=Math.ceil(Math.hypot(x-u,z-v)/.052)
    for(let k=0;k<=len;k++){
      const p=s.at(x+(u-x)*k/len,z+(v-z)*k/len)
      const step=w.steps(p.x,p.z)
      const height=step?stepLevel(step,p.x,p.z):0
      assert.ok(Math.abs(last-height)<.016,[n,k,last,height])
      last=height
      stream(p)
      assert.ok(open(p,height),[n,k,p.x,p.z])
    }
  }
  assert.ok(Math.abs(last-s.height)<.001)
})

test('Орая, 70. Северная лестница выходит к свободному месту между посадками',()=>{
  const b=w.sites.orayaWood71,d=b.doors[0],p=d.porch
  assert.equal(b.levels,2)
  assert.equal(b.material,'wood')
  assert.equal(b.year,1983)
  assert.equal(b.addr,'улица Орая, 70')
  assert.equal(p.i,1)
  assert.equal(p.stairNo,1)
  const e=edge(b.p,1)
  stream(d)
  for(const side of [-.32,0,.32])for(let t=.713;t<10;t+=.081){
    const q=e.point(p.u+side,t)
    assert.ok(open(q,w.floor(q.x,q.z)),[t,side])
    for(const slot of slots)assert.ok(dist(q,slot)>1.59)
  }
})
