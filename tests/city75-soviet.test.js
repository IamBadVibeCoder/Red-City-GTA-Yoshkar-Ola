import {wingHeight} from '../src/geo/foundation49.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {publicLines} from '../src/life/transit.js'
import {sweep} from '../tools/city41/access-transit.mjs'
import {directory,search} from '../src/geo/places.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open,along} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath,lay} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {styleFor} from '../src/render/district.js'
import court from '../src/geo/soviet-court75.json' with {type:'json'}

await walkers()
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}

const bays=w.sites.sovietYard75
const residences=[28832,18309,338]
const entries=residences.flatMap(id=>w.buildings[id].doors.filter(d=>d.porch))
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=slots.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Советская 47. Секции разной высоты на общем контуре',()=>{
  const b=w.buildings[28832]
  assert.equal(b.addr,'Советская улица, 47')
  assert.deepEqual(b.volumes.map(v=>[v.levels,v.h]),[[5,16],[7,22.2]])
  assert.equal(b.h,22.2)
  assert.equal(b.wingHeights,16)
  assert.deepEqual(b.volumes.flatMap(v=>v.doors).map(d=>d.id).sort(),b.doors.map(d=>d.id).sort())
  for(const v of b.volumes){
    assert.equal(v.roofHeight,styleFor(v).peak)
    assert.equal(v.roofShape,'gabled')
  }
  for(const id of residences)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>180)
  }
})

test('Полевая 7, 9А и Советская 47. Манёвры фургонов с соседями во всех 33 местах',t=>{
  assert.equal(slots.length,33)
  assert.equal(bays.groups.length,7)
  let k=0,poses=0,routes=0
  for(const row of bays.groups)for(let j=0;j<row.n;j++){
    const c=slots[k++],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    assert.equal(!!c.parallel,!!row.parallel)
  }
  for(const c of full){
    const hit=aisleAt(w,c)
    assert.ok(hit)
    assert.equal(tyreSurface(w,c.x,c.z),'paved')
    assert.equal(shoeSurface({world:w},{ground:0},c.x,c.z),'tar')
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    const near=full.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    let ways=0
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      if(!route)continue
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[hit.s.id,dir,j])
        poses++
      }
      routes++
      ways++
    }

    assert.equal(ways,c.parallel?1:2,hit.s.id)
  }
  assert.equal(routes,64)
  assert.ok(poses>6100)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Все подходы и обе диагонали свободны даже при полностью занятом дворе',t=>{
  let samples=0
  function section(a,b){
    const n=Math.max(1,Math.ceil(dist(a,b)/.114))
    for(let i=0;i<=n;i++){
      const p={x:a.x+i*(b.x-a.x)/n,z:a.z+i*(b.z-a.z)/n}
      stream(p)
      assert.ok(open(p,w.floor(p.x,p.z)),[p.x,p.z])
      for(const car of full)assert.ok(!insideCar(p,car,.396),[p.x,p.z])
      samples++
    }
  }
  for(const d of entries){
    const q=approachPath(w,d)||lay(w,d,true)
    assert.ok(q?.path.length>=2,d.id)
    for(let j=1;j<q.path.length;j++)section(q.path[j-1],q.path[j])
  }
  for(const p of court.paths)for(const k of [.26,.5,.74]){
    const x=(a,b)=>a+(b-a)*k
    section({x:x(p[0],p[6]),z:x(p[1],p[7])},{x:x(p[2],p[4]),z:x(p[3],p[5])})
  }
  const s=w.segments[86902]
  for(const d of [-.35,0,.35]){
    const shift=p=>({x:p.x-d*s.dz,z:p.z+d*s.dx})
    section(shift(s.a),shift(s.b))
  }
  assert.ok(samples>4600)
  t.diagnostic('Шаг проверки до 11,4 см, точек '+samples)
})

test('Из двора в жилые подъезды и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries.filter(d=>d.porch))for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const stair=w.steps(d.x,d.z)
    const at=v=>stair.at(0,v)
    const start=at(3.98),goal=at(1.07)
    Object.assign(p,start,{speed:0,ground:w.floor(start.x,start.z)})
    const go=target=>{
      for(let i=0;i<220&&dist(p,target)>.146;i++){
        const before=p.ground
        g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
      }
      assert.ok(dist(p,target)<.16,d.id+' '+[p.x,p.z,p.ground])
    }
    go(goal)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    assert.equal(g.room.home.level,1)
    g.leave()
    go(start)
    n++
  }
  assert.equal(n,2*entries.length)
  t.diagnostic(JSON.stringify({n,frames}))
})

test('Высота крыши и отсечка камеры различаются по скатам западного и восточного фасадов',()=>{
  const b=w.buildings[28832]
  for(const v of b.volumes){
    const {frame:f}=styleFor(v)
    for(const delta of [-.3,0,.3]){
      const [x,,z]=f.point((f.x0+f.x1)*.5,v.h,(f.z0+f.z1)*.5+f.span*delta)
      const h=wingHeight(v,x,z)
      assert.ok(h>v.h+.92)
      assert.equal(w.solid(x,h-.043,z),true)
      assert.equal(w.solid(x,h+.043,z),false)
    }
  }
})

test('У восточной стены сохранились знак, тротуар и все шесть поездок через остановку',()=>{
  const q=w.stops[281],s=w.segments[86904],f=bays.shelter
  assert.deepEqual([q.x,q.z],[-5368.4,-512.8])
  assert.equal(nearPlatform({world:w},f.at(.4,.627),publicLines),q)
  for(const u of [-1.23,0,1.23]){
    const p=f.at(u,.55)
    assert.ok(w.solid(p.x,2.426,p.z))
    for(let d=.55;d<=4.2;d+=.096){
      const a=f.at(u,d)
      stream(a)
      assert.ok(open(a,w.floor(a.x,a.z)),[u,d])
    }
  }
  for(const d of [-.44,0,.44])for(let u=0;u<s.len;u+=.137){
    const p=along(s,u,d)
    if(dist(p,f)>9.7)continue
    stream(p)
    assert.ok(open(p,w.floor(p.x,p.z)),[u,d])
  }
  const lines=linesAt(publicLines,q)
  assert.equal(lines.length,6)
  for(const {line,stop:p,i} of lines){
    const n=publicLines.indexOf(line)
    const result=sweep(w,[n,line.ref,281,Math.max(42,p.at),Math.min(line.length-24,p.at)],{hz:40})
    assert.ok(result.complete&&result.arrivals.some(([k])=>k===i),line.ref)
    assert.deepEqual(result.hits,[],line.ref)
  }
})

test('Номер подъезда, дворовая стена и сохранённый подъезд прежней версии',()=>{
  const listing=directory(w),b=w.buildings[28832]
  for(const [id,n,i,u] of [[bays.firstDoor,1,8,13.43],[6878,2,1,18.116],[bays.firstDoor+1,3,1,32.542],[6879,4,1,47.516]]){
    const d=w.doors[id]
    assert.equal(d.b,b)
    assert.equal(d.porch.stairNo,n)
    assert.equal(d.porch.i,i)
    assert.equal(d.porch.u,u)
    assert.ok(d.nx<-.96)
    assert.equal(search(listing,b.addr+' подъезд '+n,d)[0]?.door?.id,d.id)
    if(id!==6878&&id!==6879)continue
    const old=d.previousPorch
    assert.ok(old&&dist(d,old)>2)
    const g=game(false)
    g.money=47127
    Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:w.floor(d.x,d.z)})
    g.fixtures.refresh(g.player)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door.id,d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    Object.assign(saved.location,old)
    Object.assign(saved.interior,old,{name:'Подъезд'})
    const restored=updatedEntrance(w,saved)
    assert.equal(restored.interior.id,id)
    assert.equal(restored.interior.x,d.x)
    const loaded=game(false,saved)
    assert.equal(loaded.door?.id,d.id)
    assert.equal(loaded.money,47127)
    loaded.leave()
    assert.ok(dist(loaded.player,d)<3.2)
  }
  assert.equal(b.doors.length,4)
  assert.deepEqual(w.buildings[18309].doors.map(d=>d.id),[6532,6533])
  assert.deepEqual(w.buildings[338].doors.map(d=>d.id),[3347,3348,3349,7659])
})
