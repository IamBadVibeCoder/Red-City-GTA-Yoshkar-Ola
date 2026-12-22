import {test} from 'node:test'
import assert from 'node:assert/strict'
import data from '../public/data/world.json' with {type:'json'}
import {World,along} from '../src/geo/index.js'
import {railZone,railRiver,yard,overpasses,gradeContact,railPiers,pierOffsets} from '../src/geo/rail-heights.js'
import {spanClearance} from '../src/geo/water.js'
import {throughRoute} from '../src/life/railway-line.js'
import {stationRoute,trainSize,nearest,railPoint,cabPose} from '../src/life/railway.js'
import {trainImpact,touchesTrain} from '../src/life/trains.js'
import {railway} from '../src/render/railway.js'
import {District} from '../src/render/buildings.js'

const w=new World(data)
const route=throughRoute(w),shunt=stationRoute(w)
const gap=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z)
const onTrack=(r,p)=>railPoint(r,nearest(r,p))

test('The through service uses a continuous chain of 19 railways, including siding curves',()=>{
  assert.equal(throughRoute(w),route)
  assert.ok(route.through)
  assert.equal(throughRoute({rails:[]}),null)
  assert.equal(new Set(route.links.map(s=>s.track)).size,19)
  assert.ok(Math.abs(route.length-37387.207)<.01)
  assert.ok(Math.abs(route.west-route.east-33781.505)<.02)
  assert.equal(w.sites.railCurves.count,33)
  assert.ok(w.sites.railCurves.maximum<=1.18)
  let d=0,p=route.links[0]
  for(const s of route.links){
    assert.ok(gap(p,s)<1e-6)
    assert.equal(d,s.start)
    assert.ok(s.len>0)
    d+=s.len
    p={x:s.x+s.dx*s.len,z:s.z+s.dz*s.len}
    const mid=railPoint(route,s.start+.5*s.len)
    assert.ok(w.rail(mid.x,mid.z,.01))
  }
  assert.equal(d,route.length)
  // Two trains may depart simultaneously. Include the two end couplers
  // through the divergence at the west of the station.
  let separation=Infinity
  for(let t=shunt.east-22.66;t<shunt.west+22.67;t+=.28){
    const p=railPoint(shunt,t)
    separation=Math.min(separation,gap(p,onTrack(route,p)))
  }
  assert.ok(separation>trainSize.width+1.23,separation)
})

test('All 28 vestibules face a usable landing on the correct side',()=>{
  assert.deepEqual(route.stations.map(s=>s.name),['92 км','Куяр','Йошкар-Ола','Интеграл','Аксаматово','Нолька','Лесная'])
  assert.deepEqual(route.stations.map(s=>s.side),[1,-1,-1,1,1,1,1])
  for(const s of route.stations){
    assert.equal(s.platforms.length,4)
    assert.equal(s.at,route.stops[s.index])
    assert.ok(gap(s,railPoint(route,s.at))<1e-6)
    assert.ok(!w.blocked(s.approach.x,s.approach.z,.43))
    const extension=s.name==='Интеграл'?2.49:0
    for(const p of s.platforms){
      const axis={},metre=nearest(route,p,axis)
      assert.ok(Math.min(metre-s.start,s.end-metre)+extension>2,s.name)
      assert.equal(Math.sign(axis.side),s.side)
      assert.ok(Math.abs(axis.side)>trainSize.width*.5+.42)
      for(let d=0;d<.82;d+=.094)
        assert.ok(!w.blocked(p.x+p.dx*d,p.z+p.dz*d,.41),s.name)
    }
  }
})

test('Paths, furniture and the edge of both station crossings leave a walking corridor',()=>{
  assert.equal(w.sites.railWalks.length,54)
  assert.equal(w.sites.railFlights.length,52)
  assert.equal(w.sites.stationCrossings.length,2)
  assert.equal(w.sites.footCrossings.length,3)
  assert.equal(w.sites.railLamps.length,37)
  assert.equal(new Set(w.sites.railWalks.map(s=>s.perron)).size,7)
  const approaches=w.segments.filter(s=>s.r.railApproach)
  assert.equal(approaches.length,22)
  for(const s of [...w.sites.railWalks,...approaches]){
    assert.ok(!s.r.drive)
    for(let d=0;d<s.len;d+=.22){
      const p=along(s,d)
      assert.ok(!w.blocked(p.x,p.z,.425),s.id)
    }
  }
  for(const q of w.sites.footCrossings)for(const p of q.posts){
    for(const r of [route,shunt])assert.ok(gap(p,onTrack(r,p))>2.32)
  }
  for(const p of w.sites.railFixtures){
    const hit=w.nearest(p.x,p.z,2.1,s=>s.r.drive)
    assert.ok(!hit||hit.d>1.91,p.type)
  }
})

test('All approaches and stairs remain continuous uphill and downhill',()=>{
  let climbs=0
  for(const s of w.segments){
    if(!railZone(s.a.x,s.a.z)&&!railZone(s.b.x,s.b.z))continue
    for(const dir of [-1,1]){
      const p=dir>0?s.a:s.b
      const upper=s.r.riverWalk||s.r.viaduct||s.r.railFlight
      let h=w.floor(p.x,p.z,upper?8:0),peak=0
      const n=Math.ceil(s.len/.132)
      for(let i=1;i<=n;i++){
        const d=dir*s.len*i/n
        const x=p.x+d*s.dx,z=p.z+d*s.dz,y=w.floor(x,z,h)
        assert.ok(Math.abs(y-h)<.372,s.id+' step '+(y-h))
        if(y>.69)assert.ok(!w.blocked(x,z,.315,y),s.id)
        h=y
        peak=Math.max(peak,h)
      }
      if(peak>4.06)climbs++
    }
  }
  assert.ok(climbs>100,climbs)
})

test('Cars and actors cross the rails on independent levels while the coach is directly overhead or below',()=>{
  for(const [p,upper] of [[yard.at(0,5),true],[railRiver.at(22.7,0),true],[overpasses[0],false],[overpasses[1],false]]){
    const at=nearest(route,p),coach={}
    cabPose(route,coach,at,1)
    const {x,z,ground}=coach
    const life={world:w,trains:[{x,z,route,at,coaches:[coach]}]}
    const high=w.floor(x,z,9),low=w.floor(x,z,0)
    assert.equal(low,0)
    assert.ok(high>5.8)
    assert.ok(Math.abs((upper?high:low)-ground)<.01)
    assert.ok(w.clearance(x,z,.77,0)>5.09)
    assert.equal(w.clearance(x,z,.77,9),Infinity)
    const other=upper?low:high
    assert.ok(!touchesTrain(life,x,z,.36,other))
    assert.ok(touchesTrain(life,x,z,.36,ground))
    for(const variant of [0,2,4]){
      const car={x,z,variant,yaw:coach.yaw+Math.PI*.5,ground:other}
      assert.equal(trainImpact(life,car),null)
      car.ground=ground
      assert.ok(trainImpact(life,car))
    }
  }
})

test('Underpasses and catamarans clear the spans but not supports or edge rails',()=>{
  for(const b of overpasses){
    const p=b.at(0,b.offset(0)),yaw=Math.atan2(b.c,-b.s)
    assert.equal(w.roadDeck(p.x,p.z,0,yaw+Math.PI*.5),null)
    assert.equal(w.roadDeck(p.x,p.z,b.top,yaw),b)
    for(const side of [-1,1]){
      const q=b.at(0,b.offset(0)+side*(b.id===18649?(side<0?b.left(0):b.half):b.roadHalf(0)+.24))
      assert.ok(gradeContact(w,q.x,q.z,.49,b.top,yaw),b.id)
      assert.ok(!gradeContact(w,q.x,q.z,.49,0,yaw+Math.PI*.5),b.id)
    }
  }
  for(const t of railPiers)for(const v of pierOffsets){
    const p=railRiver.at(t,v)
    assert.equal(spanClearance(w,p.x,p.z,.52),0)
    assert.ok(gradeContact(w,p.x,p.z,.38,0))
    assert.ok(w.solid(p.x,1.3,p.z))
  }
  const p=railRiver.at(89,0)
  assert.ok(Math.abs(spanClearance(w,p.x,p.z,.59)-(railRiver.top-.797+3.2))<.001)
  assert.ok(!w.solid(p.x,1.3,p.z))
})

test('Both detail levels of platforms, railway crossings and bridges fit finite tile buffers',()=>{
  for(const p of [...overpasses,railRiver,...route.stations,...w.sites.railCrossings,...w.sites.footCrossings]){
    for(const detail of [false,true]){
      const g=new District(w)
      railway(g,p.x,p.z,(x,z)=>Math.abs(x-p.x)<64&&Math.abs(z-p.z)<64,detail)
      let triangles=0
      for(const b of g.batches.values()){
        assert.ok(b.pos.every(Number.isFinite)&&b.tex.every(Number.isFinite)&&b.rgb.every(Number.isFinite))
        assert.ok(b.idx.every(i=>i>=0&&i*3<b.pos.length))
        triangles+=b.idx.length/3
      }
      assert.ok(triangles>=300&&triangles<(detail?33500:16700),p.id+' '+triangles)
    }
  }
})
