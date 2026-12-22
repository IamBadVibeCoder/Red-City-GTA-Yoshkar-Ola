import {wingHeight} from '../src/geo/foundation49.js'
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
import court from '../src/geo/east-court76.json' with {type:'json'}

await walkers()
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}

const bays=w.sites.sovietEast76
const residences=[29685]
const entries=residences.flatMap(id=>w.buildings[id].doors.filter(d=>d.porch))
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=slots.map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Советская 28А. Секции разной высоты на общем контуре',()=>{
  const b=w.buildings[29685]
  assert.equal(b.addr,'Советская улица, 28А')
  assert.deepEqual(b.volumes.map(v=>[v.levels,v.h]),[[7,22.2],[5,16],[5,16]])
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

test('Советская 28А. Манёвры фургонов с соседями во всех 17 местах',t=>{
  assert.equal(slots.length,17)
  assert.equal(bays.groups.length,3)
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

    assert.ok(ways,hit.s.id)
  }
  assert.equal(routes,26)
  assert.ok(poses>2800)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Все подходы и подход к песочной площадке свободны даже при полностью занятом дворе',t=>{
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
  assert.ok(samples>700)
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
  const b=w.buildings[29685]
  for(const v of b.volumes){
    const {frame:f}=styleFor(v)
    for(const delta of [-.3,0,.3]){
      const [x,,z]=f.point((f.x0+f.x1)*.5,v.h,(f.z0+f.z1)*.5+f.span*delta)
      const h=wingHeight(v,x,z)
      assert.ok(Math.abs(h-v.h-v.roofHeight*(1-Math.abs(delta)*f.span/v.pitchedWing.half))<1e-8)
      assert.equal(w.solid(x,h-.043,z),true)
      assert.equal(w.solid(x,h+.043,z),false)
    }
  }
})

test('Номер подъезда, дворовая стена и сохранённый подъезд прежней версии',()=>{
  const listing=directory(w),b=w.buildings[29685]
  const f=bays.firstDoor
  for(const [id,n,i,u] of [[f,1,3,11.129],[f+1,2,3,27.522],[6962,3,4,9.064],[6963,4,4,28.426],[f+2,5,5,3.407],[f+3,6,5,19.364]]){
    const d=w.doors[id]
    assert.equal(d.b,b)
    assert.equal(d.porch.stairNo,n)
    assert.equal(d.porch.i,i)
    assert.equal(d.porch.u,u)
    assert.ok([0,0,0,-d.nz,d.nx,d.nz][i]>.96)
    assert.equal(search(listing,b.addr+' подъезд '+n,d)[0]?.door?.id,d.id)
    if(id!==6962&&id!==6963)continue
    const old=d.previousPorch
    assert.ok(old)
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
    if(dist(d,old)>2)assert.equal(restored.interior.x,d.x)
    const loaded=game(false,saved)
    assert.equal(loaded.door?.id,d.id)
    assert.equal(loaded.money,47127)
    loaded.leave()
    assert.ok(dist(loaded.player,d)<3.2)
  }
  assert.equal(b.doors.length,9)
  for(const id of [7523,9258]){
    const d=w.doors[id]
    assert.equal(d.b,b)
    assert.ok(b.volumes[id===7523?2:0].doors.includes(d))
  }
})

test('Пушкина, 20 и 22. Пристрои высотой в этаж и прежние шесть входов',()=>{
  for(const [house,front] of [[13155,21052],[13156,21051]]){
    const b=w.buildings[front],home=w.buildings[house]
    assert.equal(b.pushkinFront76,house)
    assert.equal(b.levels,1)
    assert.ok(b.h>=3&&b.h<5)
    assert.equal(b.roofShape,'flat')
    assert.equal(styleFor(b).peak,0)
    assert.deepEqual(home.volumes.map(v=>v.levels),[8,5])
    assert.deepEqual(home.doors.map(d=>d.porch.stairNo).sort(),[1,2,3])
    assert.equal(w.solid(b.x,b.h-.08,b.z),true)
    assert.equal(w.solid(b.x,b.h+.08,b.z),false)
    for(const d of home.doors){
      stream(d)
      assert.ok(open(d,w.floor(d.x,d.z)),d.id)
      assert.ok(approachPath(w,d)||lay(w,d,true),d.id)
    }
  }
})

test('Оборудование, скамьи и песок находятся внутри кольца дворового проезда',()=>{
  const north=w.segments[65346],south=w.segments[65352]
  for(const [x,z,a,L,D] of [
    ...court.rows.map(([,x,z,a,L,D])=>[x,z,a,L,D]),
    ...court.benches.filter(([x])=>x>-5400).map(([x,z,a])=>[x,z,a,2.079,.65]),...court.surfaces]){
    const c=Math.cos(a),r=Math.sin(a)
    for(const u of [-L*.5,L*.5])for(const d of [-D*.5,D*.5]){
      const X=x+u*c-d*r,Z=z+u*r+d*c
      for(const s of [north,south]){
        const v=(Z-s.a.z)*s.dx-(X-s.a.x)*s.dz
        assert.ok(-v>s.r.width*.5+.7,[X,Z,v,s.id])
      }
      const hit=w.nearest(X,Z,12)
      assert.ok(hit&&hit.d>hit.s.r.width*.5+.6,[X,Z,hit?.d,hit?.s?.id])
    }
  }
})

test('Синие скамьи встречаются только на двух площадках Пушкина',()=>{
  const blue=w.sites.courts42.benches.filter(p=>p.blueSlats)
  assert.equal(blue.length,4)
  for(const p of blue){
    assert.ok(p.x<-5400&&p.x>-5500)
    stream(p)
    const f=fixtures.at(p.x,p.z,.05)
    assert.equal(f.kind,'bench')
    assert.ok(f.blueSlats&&!f.greenSlats)
  }
  const green=w.sites.courts42.benches.filter(p=>p.greenSlats)
  assert.ok(green.length&&green.every(p=>!p.blueSlats))
})
