import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,headroom,dist} from '../tools/city41/access-core.mjs'
import {aisleAt,lotClear,laneAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {directory,search} from '../src/geo/places.js'

test('Запад города — проходы у арок и прежние двери пятиэтажной секции',async()=>{
  await walkers()
  assert.equal(w.sites.westArches61.first,9217)
  const places=directory(w)
  for(const [ids,name,n]of [[[14,15,16,17],'Дружбы 77',7],[[20,21],'Яна Крастыня 4',8]]){
    const buildings=ids.map(id=>w.buildings[id])
    const doors=buildings.flatMap(b=>b.doors.filter(d=>d.porch))
    assert.deepEqual([...new Set(doors.map(d=>d.porch.stairNo))].sort(),Array.from({length:n},(_,i)=>i+1))
    for(const d of doors){
      const p=d.porch
      assert.equal(search(places,name+' подъезд '+p.stairNo,{x:0,z:0})[0].door.porch.stairNo,p.stairNo)
      stream(d)
      assert.ok(open(d,w.floor(d.x,d.z)))
      assert.equal(w.steps(d.x,d.z)?.porch,p)
      if(!p.estimated)assert.ok(!d.previousPorch)
    }
    for(const b of buildings){
      assert.equal(b.structure,'brick')
      for(const detail of [false,true]){
        const g=new District(w)
        gradedBuilding(g,b,detail)
        let n=0
        for(const {pos} of g.batches.values()){
          assert.ok(pos.every(Number.isFinite))
          n+=pos.length
        }
        assert.ok(n>240&&n<850000,[b.id,n])
        if(detail)for(const p of b.porches)
          assert.equal(g.signs.filter(a=>a[0]==='ПОДЪЕЗД '+p.stairNo).length,b.porches.filter(q=>q.stairNo===p.stairNo).length,b.id+' '+p.stairNo)
      }
      for(const span of b.spans||[]){
        stream(span)
        assert.ok(open(span,0))
        assert.equal(headroom(span),3.8)
      }
    }
  }
  for(const id of [85914,44783,44782,44784,73652]){
    const s=w.segments[id]
    for(let i=0;i<101;i++){
      const p={x:s.a.x+s.dx*s.len*i/100,z:s.a.z+s.dz*s.len*i/100}
      stream(p)
      const y=w.floor(p.x,p.z)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,[id,i])
    }
  }
  assert.equal(w.doors[9225].opposite,w.doors[2525])
  assert.equal(w.doors[2525].opposite,w.doors[9225])
  assert.deepEqual([2521,2522,2523,2524,2525,2526].map(i=>w.doors[i].lobbyFloors),[7,9,7,5,5,6])
  const d=w.doors[2876],prior=d.previousPorch
  const keep={location:{...prior},money:8247}
  assert.equal(updatedEntrance(w,keep),keep)
  const save={...keep,interior:{type:'residential',name:'Подъезд',id:2876,...prior}}
  const q=updatedEntrance(w,save)
  assert.ok(dist(q.interior,d)<.01)
  assert.equal(q.money,keep.money)
})

test('Дружбы и Яна Крастыня — 49 мест у проездов, фургон и все варианты выезда',async a=>{
  await walkers()
  const cars=w.parking.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const {first,count}=w.sites.westBays61
  assert.equal(count,49)
  let exits=0,steps=0
  for(const c of cars.slice(first,first+count)){
    const h=aisleAt(w,c),near=cars.filter(o=>c!==o&&dist(o,c)<21)
    assert.ok(h)
    stream(c)
    assert.ok(lotClear(life,c,c,near),[c.x,c.z])
    let valid=0
    for(const dir of [-1,1]){
      const path=parkingPath(c,h,dir)
      if(!path)continue
      const n=Math.ceil(path.length/.1)
      for(let i=0;i<=n;i++){
        assert.ok(lotClear(life,c,samplePath(path.path,path.length*i/n),near),[c.x,c.z,dir,i])
        steps++
      }
      valid++
    }
    assert.ok(valid,[c.x,c.z])
    exits+=valid
  }
  for(const id of [20814,20815,20816,20817,20818,20819,23551,23552,23553]){
    const s=w.segments[id],near=cars.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let j=0;j<=Math.ceil(s.len/.08);j++){
      const p=laneAt(s,Math.min(s.len,j*.08),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,dir,j])
      steps++
    }
  }
  a.diagnostic(JSON.stringify({exits,steps}))
})

import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'

test('Дружбы, 77 и Яна Крастыня, 4 — входы с телефона и ПК, прежний этаж, возврат через проходной подъезд',async()=>{
  await warmRooms()
  const game=(mobile,saved={})=>{
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,saved)
    return g
  }
  for(const id of [14,15,16,20,21])for(const d of w.buildings[id].doors.filter(q=>q.porch)){
    for(const mobile of [false,true]){
      const g=game(mobile),x=d.x+d.nx*.82,z=d.z+d.nz*.82
      Object.assign(g.player,{x,z,ground:w.floor(x,z),car:null,speed:0})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      const levels=d.lobbyFloors||d.b.levels
      assert.equal(g.room.home.levels,levels)
      g.money=8247
      g.changeFloor(levels)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      const q=saved.explore.interior
      if(d.id<9217)q.floor=9
      if(d.previousPorch){
        Object.assign(q,d.previousPorch)
        Object.assign(saved.explore.location,d.previousPorch)
      }
      const r=game(mobile,saved)
      assert.equal(r.door?.id,d.id)
      assert.equal(r.money,g.money)
      assert.equal(r.tenant.floor,Math.min(q.floor,levels))
      r.changeFloor(1)
      const exit=d.opposite||d
      r.leave(true,false,exit)
      assert.ok(dist(r.player,exit)<3,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,exit.id,'выход '+exit.id)
      g.leave()
    }
  }
})
