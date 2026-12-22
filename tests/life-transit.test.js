import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Life } from '../src/life/index.js'
import { transitLines, publicLines, transitAisle, wireAnchor, stepTransit } from '../src/life/transit.js'
import { World } from '../src/geo/index.js'
import { collision } from '../src/life/traffic.js'
import { gap, insideCar } from '../src/life/math.js'
import { drives, testDrive } from '../tools/vehicles-drive.mjs'

const world = new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const station = { x:1177.4, z:-414.5, speed:0, yaw:0, car:null, passenger:null }

test('Машины двух петель 1К разъезжаются на изгибе у Анциферова и не загораживают друг друга',()=>{
  const life=new Life(world)
  const player=life.player={x:-1590,z:-1415,hidden:true}
  life.minutes=414
  life.day=0
  life.time=15
  const start=[2926.9,10841.2]
  for(let i=0;i<2;i++){
    const line=publicLines[16+i],at=start[i]
    assert.equal(line.ref,'1К')
    life.cars.push({...wireAnchor(world,line,at),line,at,next:line.stops.find(q=>q.at>=at),
      speed:6,offset:1.73,targetOffset:1.73,hp:100,doorsOpen:false,hold:0,riders:[],
      nextLook:0,routeNumber:line.ref,transit:true,variant:4,bus:true})
  }
  const [a,b]=life.cars
  let nearest=Infinity,outside=0
  for(let i=0;i<30*23;i++){
    life.time+=1/30
    for(const c of life.cars){
      const last={x:c.x,z:c.z}
      stepTransit(life,c,player,1/30)
      assert.ok(gap(last,c)<.55)
    }
    nearest=Math.min(nearest,gap(a,b))
    outside=Math.max(outside,Math.min(a.offset,b.offset))
    assert.ok(!collision(a,a,a.yaw,b))
  }
  assert.ok(nearest<9&&outside>2)
  assert.ok(a.at>start[0]+63&&b.at>start[1]+63)
})

test('Узкий проезд троллейбуса остаётся без случайных парковок и до появления рейса',()=>{
  assert.equal(transitAisle(world.segments[7264]),true)
  assert.equal(transitAisle(world.segments[18941]),false)
})

test('Ten connected trolleybus lines serve named platforms and keep their cumulative ordering', () => {
  assert.deepEqual(transitLines.map(l=>l.ref).sort(),['1','10','6','7','9','М11','М12','М2','М5','М8'])
  assert.ok(transitLines.reduce((n,l)=>n+l.stops.length,0)>=200)
  for (const l of transitLines) {
    assert.ok(l.stops.length>14 && l.length>9500)
    for (let i=0;i<l.stops.length;i++) {
      const stop=l.stops[i]
      assert.ok(stop.name && stop.at>=0 && stop.at<l.length)
      if (i) assert.ok(stop.at>l.stops[i-1].at)
    }
    const a=l.sections.at(-1), b=l.sections[0]
    assert.ok(Math.hypot(a.x+a.len*a.u-b.x,a.z+a.len*a.v-b.z)<.1)
  }
})

test('At 60 Hz a passenger boards at Патриаршая площадь, moves past the streaming radius and gets off safely', () => {
  const notes=[]
  const life=new Life(world,{quality:0,notify:v=>notes.push(v)})
  const p={...station}
  for(let i=0;i<60*34&&!life.nearTransit(p);i++)life.update(1/60,p)
  const bus=life.nearTransit(p)
  assert.ok(bus?.transit && bus.doorsOpen && bus.speed===0)
  assert.equal(bus.stopName,'Патриаршая площадь')
  assert.equal(life.board({...p,car:{}}),null)
  assert.equal(life.board({...p,hidden:true}),null)
  assert.equal(life.board({...p,x:p.x+28}),null)
  const next=bus.next.name
  p.passenger=life.board(p)
  assert.equal(p.passenger,bus)
  assert.equal(life.nearTransit(p),null)
  let moving=false, stopped=false
  for(let i=0;i<60*104;i++){
    life.update(1/60,p)
    assert.ok(life.cars.includes(bus))
    Object.assign(p,{x:bus.x,z:bus.z,speed:bus.speed,yaw:bus.yaw})
    if (i%15===0) {
      assert.ok(!world.blocked(p.x,p.z,.8))
      assert.ok(!life.cars.some(q=>q!==bus && collision(bus,bus,bus.yaw,q)))
    }
    if (bus.speed>.6) {
      moving=true
      assert.equal(life.disembark(bus),null)
    }
    if(moving&&bus.doorsOpen){stopped=true;break}
  }
  assert.ok(moving&&stopped)
  assert.ok(gap(station,p)>280)
  assert.equal(bus.stopName,next)
  const exit=life.disembark(bus)
  assert.ok(exit&&!world.blocked(exit.x,exit.z,.34))
  assert.ok(life.cars.every(c=>!insideCar(exit,c,.32)))
  assert.ok(notes.at(-1).includes(next))
})

test('A damaged trolley opens its doors and the passenger can get out', () => {
  const life=new Life(world,{quality:0})
  const p={...station}
  life.update(1/30,p)
  const bus=life.cars.find(c=>c.transit)
  assert.ok(bus&&bus.speed>0)
  assert.equal(life.disembark(bus),null)
  bus.hp=0
  p.passenger=bus
  life.update(1/30,p)
  assert.ok(bus.doorsOpen && !bus.speed)
  assert.ok(life.disembark(bus))
  p.passenger=null
  assert.equal(life.nearTransit({...p,x:bus.x,z:bus.z}),null)
})

test('GPS, swept vehicle and fixtures agree on campaign turns and a wet delivery route', () => {
  const trips=drives(world)
  assert.ok(trips.length>=30)
  assert.ok(trips.every(t=>t.path.length>=2))
  for (const end of ['bridge','toll','ceremony','coffee','local-1-1','local-2-2']) {
    const trip = trips.find(t=>t.b.id===end)
    assert.ok(trip)
    const result=testDrive(world,trip,{variant:end==='bridge'?0:2,rain:1,fixtures:true})
    assert.ok(result.ok,trip.name+' '+JSON.stringify(result))
    assert.ok(result.left<trip.b.radius)
    assert.ok(result.hp>=95)
  }
})

test('Contact wires use the existing material and appear on the route near the square', async () => {
  const {trolleyWires}=await import('../src/vehicles/wires.js')
  const {Batch}=await import('../src/render/mesh.js')
  const b=new Batch()
  const g={world,use(name){assert.equal(name,'plain');return b}}
  for (const s of world.near(station.x,station.z,95,'segments')) {
    if (s.r.drive&&gap(s.a,station)<95)trolleyWires(g,s)
  }
  assert.ok(b.idx.length>24 && b.idx.length/3<500)
  assert.ok(b.pos.every((v,i)=>Number.isFinite(v)&&(i%3!==1||(v>5.3&&v<5.5))))
})

test('На набережной Брюгге пара идёт бок о бок, переглядывается и реагирует на опасность',()=>{
  const life = new Life(world)
  const p={ x:1228.05, z:-46.8, yaw:.351, speed:0 }
  life.cameraYaw=.20
  life.update(1/30,p)
  const a=life.people.find(n=>n.friend && gap(n,p)<24 && n.z<p.z)
  assert.ok(a && a.strolling)
  const b=a.friend
  const origin={x:a.x,z:a.z}
  assert.ok(gap(a,b)>1 && gap(a,b)<2.2)
  let glance=false
  for(let i=0;i<30*9;i++){
    life.update(1/30,p)
    if(Math.abs(a.glance)>.28 && gap(a,b)<1.9)glance=true
    assert.ok(!world.blocked(a.x,a.z,.31) && !world.blocked(b.x,b.z,.31))
  }
  assert.ok(glance)
  assert.ok(gap(origin,a)>6)
  life.report('shot',a)
  life.update(.1,p)
  assert.ok(!a.friend && !b.friend)
  assert.ok([a,b].some(n=>n.gesture==='flee'))
})

test('Station pedestrians climb the covered overpass both ways and do not collide with vehicles below',async()=>{
  const {makePerson}=await import('../src/life/people.js')
  const {sees}=await import('../src/life/police.js')
  const {stationAim}=await import('../src/life/overpass.js')
  const {line,high}=world.sites.overpass
  for(const start of [line[0],line.at(-1)]){
    const goal=start===line[0]?line.at(-1):line[0]
    const life=new Life(world)
    life.refreshAt=Infinity
    const road=world.nearest(start.x,start.z,1,s=>s.r.walkbridge)
    const dir=road.t<1?1:-1
    const n=makePerson(life,road.s,road.t+.45*dir,dir,2)
    life.people.push(n)
    const player={x:-590,z:1325,yaw:.5,speed:0}
    let peak=0,crossed=false
    for(let i=0;i<30*253;i++){
      const before=n.ground
      life.update(1/30,player)
      peak=Math.max(peak,n.ground)
      assert.ok(Math.abs(before-n.ground)<.45)
      if(n.ground>6.9){
        const lower={x:n.x,z:n.z,variant:0,hp:100,police:true,yaw:n.yaw}
        assert.ok(!insideCar(n,lower,.38))
        assert.ok(!sees(life,lower,n))
      }
      if(peak===high&&n.ground<.4&&gap(n,goal)<1){crossed=true;break}
    }
    assert.ok(crossed)
    const above={...line[5],ground:high}
    assert.notEqual(stationAim(world,start,above),above)
  }
})

test('Station plates list the local directions, using each route only once',async()=>{
  const {stopDetails}=await import('../src/vehicles/stops.js')
  const list=stopDetails(station)
  assert.deepEqual(list.map(r=>r.number),['4-П','10','17К','21К','22К','24-П','30К','40К','М11'])
  assert.ok(list.every(r=>r.next&&r.distance<1))
  assert.equal(stopDetails({x:0,z:10000}).length,0)
})

test('All 344 scheduled trolleybus platforms have a right-side accessible boarding point',async()=>{
  const {boardingPoint}=await import('../tools/vehicles-transit.mjs')
  const {wireAnchor}=await import('../src/life/transit.js')
  let count=0
  for(const l of transitLines)for(const stop of l.stops){
    const bus=wireAnchor(world,l,stop.at)
    const right=(stop.x-bus.x)*Math.cos(bus.yaw)+(stop.z-bus.z)*Math.sin(bus.yaw)
    assert.ok(right>.3,l.ref+' '+stop.name)
    const seat=boardingPoint(world,l,stop)
    assert.ok(seat&&gap(seat,bus)<9.6,l.ref+' '+stop.name)
    count++
  }
  assert.equal(count,344)
})

test('При стрельбе перед автобусом водитель замедляется, позади продолжает ехать',async()=>{
  const {dangerGap}=await import('../src/life/traffic.js')
  const life=new Life(world)
  const c={variant:4,transit:true,x:0,z:30,yaw:0,speed:7}
  life.gunfire({x:1,z:0})
  assert.ok(dangerGap(life,c,0,-1)<4)
  assert.equal(dangerGap(life,c,0,1),Infinity)
  assert.equal(dangerGap(life,{...c,police:true},0,-1),Infinity)
  life.time+=5.5
  assert.equal(dangerGap(life,c,0,-1),Infinity)
})

test('Мясокомбинат и Звёздный — посадка, поворот в потоке и высадка без аварийной остановки',async()=>{
  const {ride}=await import('../tools/vehicles-transit.mjs')
  for(const [ref,name,options] of [
    ['7','Мясокомбинат',{assigned:true,rain:1,quality:0}],
    ['М2','Звёздный',{quality:2}]
  ]){
    const line=transitLines.find(q=>q.ref===ref)
    const stop=line.stops.find(q=>q.name===name)
    const q=ride(world,line,stop,{audit:true,...options})
    assert.equal(q.result,'arrived',JSON.stringify(q))
    assert.ok(q.distance>230&&q.metrics.peakStep<.55)
    assert.equal(q.collisions+q.metrics.walkers+q.metrics.motor,0)
    if(options.assigned)assert.equal(q.line,ref)
  }
})
