import test from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,along,dist} from '../src/geo/index.js'
import {art} from '../src/geo/venues.js'
import {galleryMonuments,gallerySides,squareArcade} from '../src/geo/civic-square.js'
import {building,District} from '../src/render/buildings.js'
import {DistrictBatch} from '../src/render/district-batch.js'
import {civicSculpture,farSculpture} from '../src/render/nogotkov.js'
import {Run} from '../src/run.js'
import {testDrive} from '../tools/vehicles-drive.mjs'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
test('Civic offices and the establishments on Voskresensky have unique ids and searchable tenants',()=>{
  assert.equal(w.doors[7470].osm,9760989224)
  assert.equal(w.doors[7471].osm,14459222311)
  assert.equal(w.doors[1565].osm,12972185858)
  assert.equal(w.doors[581].b.addr,'улица Суворова, 26Г')
  assert.equal(w.doors[1699].b.addr,'Красноармейская слобода, 44А')
  assert.equal(w.doors[1426].b.addr,'улица Карла Либкнехта, 102к1')
  assert.equal(w.doors[1564].mapped,false)
  assert.deepEqual(w.doors[2166].tenants.map(t=>t.type),['hotel','cinema'])
  assert.equal(w.doors[2166].tenants[1].level,-1)
  assert.deepEqual(w.doors[7473].tenants.map(t=>t.type),['restaurant','bar'])
  assert.equal(w.doors[7472].tenants[0].name,'Клуб 1920')
  assert.deepEqual(w.doors[7474].tenants.map(t=>[t.name,t.level]),[
    ['Мультискилл',1],['Не школа вокала',3],['Акашево · дирекция по персоналу',undefined]
  ])
  for(const t of [...w.offices,...w.hospitality]){
    const b=w.buildings[t.building]
    assert.equal(b.doors.filter(d=>d.tenants.includes(t)).length,1)
    assert.equal(w.near(t.x,t.z,1,'pois').filter(p=>p===t).length,1)
    assert.equal(w.pois.filter(p=>p===t).length,1)
    assert.ok(contains(t.x,t.z,b))
  }
})
test('Approaches are connected, landings stay open to pedestrians and reject motor vehicles',()=>{
  for(const i of [998,1131,1132,1133,1427,1428,1564,1565,1729,2166,2241,7470,7471,7472,7473,7474]){
    const d=w.doors[i]
    assert.equal(w.near(d.x,d.z,.804,'doors').filter(p=>p===d).length,1,i)
    assert.ok(d.b.doors.includes(d))
    for(let v=.829;v<(d.stairs?.depth??2)+.18;v+=.093){
      const x=d.x+v*d.nx,z=d.z+v*d.nz
      assert.equal(w.blocked(x,z,.8),false,i+' at '+v)
      if(!d.stairs||v>d.stairs.depth)continue
      const floor=w.floor(x,z)
      assert.ok(floor>0&&floor<=d.stairs.height)
      assert.equal(w.steps(x,z),d.stairs)
      assert.equal(w.solid(x,floor+1.35,z),false)
      assert.equal(w.blocked(x,z,.58,0,true),true)
    }
  }
  const ramp=w.doors[1565].b.sideRamp
  let prev=ramp.height
  for(let u=-1.569;u<ramp.depth+.12;u+=.095){
    const p=ramp.at(0,u),h=w.floor(p.x,p.z)
    assert.ok(h<=prev+.005&&prev-h<.026)
    assert.equal(w.blocked(p.x,p.z,.47),false)
    if(u<ramp.depth)assert.ok(w.blocked(p.x,p.z,.55,0,true))
    prev=h
  }
  assert.equal(prev,0)
})
test('Actual entrance interaction and exit use the displaced portals, including both Rubiton stair flights',()=>{
  const run=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  run.load(true)
  for(const i of [998,1427,1428,1564,1565,1729,2241,7470,7471,7472]){
    const d=w.doors[i]
    run.life.reset()
    run.player.car=null
    const x=d.x+d.nx*1.094,z=d.z+d.nz*1.094
    Object.assign(run.player,{x,z,speed:0,ground:w.floor(x,z)})
    run.fixtures.refresh(run.player)
    assert.equal(run.interaction?.[1],'door','d'+i)
    run.action()
    assert.equal(run.door,d,'d'+i)
    assert.ok(run.room)
    Object.assign(run.player,run.room.exit)
    run.leave(true,false,d)
    assert.equal(run.room,null)
    assert.ok(dist(run.player,d)<4)
    assert.equal(run.player.ground,w.floor(run.player.x,run.player.z))
    assert.ok(!w.blocked(run.player.x,run.player.z,.34))
  }
})
test('Both new arcades have open ground-floor bays with ceilings and matching pier collisions',()=>{
  for(const s of gallerySides){
    for(let i=0;i<s.count;i++){
      const p=squareArcade(s,i),q=squareArcade(s,i+.5)
      assert.ok(w.blocked(p.x,p.z,.3))
      assert.equal(w.blocked(q.x,q.z,.49),false,s.id+' bay '+i)
      assert.ok(w.clearance(q.x,q.z,.09)>4.4&&w.clearance(q.x,q.z,.09)<5.2)
      assert.ok(w.solid(q.x,5.742,q.z))
    }
  }
  for(const p of [...Object.values(galleryMonuments),w.sites.elk,w.sites.innCat]){
    assert.ok(w.blocked(p.x,p.z,.12))
  }
  const open=art.at(3.19,7.44)
  assert.equal(w.blocked(open.x,open.z,.8),false)
  for(const id of [998,1427,1428,1565,1729,2166,2241]){
    const d=w.doors[id]
    assert.ok(w.clearance(d.x+d.nx,d.z+d.nz)<5)
  }
})
test('Both mesh levels remain finite and the distant district is materially cheaper',()=>{
  for(const b of [w.buildings[5352],w.buildings[5353],w.buildings[8027],w.buildings[6270],
    ...Object.values(w.sites.arrivals),w.sites.coach,null]){
    const levels=[]
    for(const detail of [true,false]){
      const g=new District(w)
      if(b)building(g,b,detail)
      else{
        const batch=new DistrictBatch()
        ;(detail?civicSculpture:farSculpture)(batch)
        g.batches.set('bronze',batch)
      }
      let tris=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.tex.every(Number.isFinite))
        tris+=batch.idx.length/3
      }
      assert.ok(tris>0&&tris<18000,b?.id+' '+tris)
      levels.push(tris)
    }
    assert.ok(levels[1]<levels[0]*.78,b?.id+' '+levels)
  }
})
test('Karl Marx median U-turn stays on the broad section and clears the lamp with a wet-road van',()=>{
  const road=w.segments[6337],inbound=w.segments[8160],outbound=w.segments[18879]
  assert.equal(inbound.b,outbound.a)
  const a=along(w.segments[8159],2),b={...along(w.segments[18881],7),radius:3}
  const path=w.path(a,b),trip={a,b,path}
  assert.ok(path.filter(p=>dist(p,road.b)<18).length>=6)
  for(const p of path){
    const hit=w.nearest(p.x,p.z,10,s=>s.r.drive)
    assert.ok(hit&&hit.d<hit.s.r.width*.5+.1)
  }
  for(const [variant,rain] of [[0,0],[2,1]]){
    const ride=testDrive(w,trip,{variant,rain,fixtures:true})
    assert.equal(ride.ok,true)
    assert.equal(ride.peak,0)
  }
})
