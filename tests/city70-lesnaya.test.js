import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath} from '../src/geo/walk.js'

import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {rodCanopy} from '../src/geo/rodnichok70.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'

await walkers()
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=754
  return g
}
const {entries,first}=w.sites.lesnaya70
const road=w.sites.eastAisle70,bays=w.sites.eastBays70
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>dist(c,road.a)<102).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Лесная, 9 и 10. У тупика съезд от двора, сквозной дороги через школу нет',t=>{
  assert.equal(road.a,w.segments[39970].b)
  assert.equal(road.a,w.segments[39971].a)
  assert.deepEqual(road.a.links.map(s=>s.id),[39970,39971,road.id])
  assert.deepEqual(road.b.links,[road])
  assert.ok(road.len>44&&road.len<46)
  assert.ok(dist(road.b,w.segments[39983].b)>14)
  assert.equal(tyreSurface(w,road.b.x,road.b.z),'gravel')
  assert.equal(shoeSurface({world:w},{ground:0},road.b.x,road.b.z),'grit')
  let checked=0
  for(const s of [road,...w.segments.slice(39969,39975)]){
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,full),[s.id,n,dir])
      checked++
    }
  }
  assert.ok(checked>3550)
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})

test('У восточных фасадов можно разъехаться и выехать с каждой стоянки в обе стороны',t=>{
  assert.equal(slots.length,5)
  assert.deepEqual(bays.groups.map(r=>[r.house,r.id,r.n]),[
    [7410,39972,2],[7410,39972,1],[7399,road.id,2]])
  let k=0,poses=0
  for(const {n,id}of bays.groups)for(let j=0;j<n;j++,k++){
    const slot=slots[k],car=full.find(c=>dist(c,slot)<.01)
    const hit=aisleAt(w,car)
    assert.equal(hit?.s.id,id)
    assert.equal(tyreSurface(w,car.x,car.z),'gravel')
    assert.equal(shoeSurface({world:w},{ground:0},car.x,car.z),'grit')
    const near=full.filter(c=>c!==car)
    stream(car)
    for(const dir of [-1,1]){
      const route=parkingPath(car,hit,dir)
      assert.ok(route,[k,id,dir])
      const steps=Math.ceil(route.length/.11)
      for(let i=0;i<=steps;i++){
        const point=samplePath(route.path,i/steps*route.length)
        assert.ok(lotClear(life,car,point,near),[id,k,dir,i])
        poses++
      }
    }
  }
  let paths=0
  for(const id of entries.map(d=>d.id)){
    const d=w.doors[id],a=approachPath(w,d)
    assert.ok(a?.path?.length>=2,id)
    for(const p of a.path)for(const car of full)assert.ok(!insideCar(p,car,.394),id)
    paths++
  }
  assert.equal(paths,9)
  assert.ok(poses>900)
  t.diagnostic('Пробы въезда и выезда на занятых рядах '+poses)
})

test('Лесная, 8, 9 и 10. У каждого дома три подъезда на восточной стороне',()=>{
  assert.deepEqual(entries.map(d=>d.id),[5643,first,5642,5651,first+1,5652,5631,first+2,5630])
  for(const [id,year]of [[7406,1962],[7410,1964],[7399,1964]]){
    const b=w.buildings[id]
    assert.equal(b.structure,'brick')
    assert.equal(b.year,year)
    assert.equal(b.levels,2)
    assert.deepEqual(b.porches.map(p=>p.stairNo),[1,2,3])
    const doors=entries.filter(d=>d.b===b)
    assert.deepEqual(doors.map(d=>d.porch.stairNo),[1,2,3])
    for(const d of doors){
      assert.ok(d.nx>.99)
      assert.equal(d.porch.suburb,'lesnaya70')
      assert.equal(d.porch.i,0)
      assert.equal(d.theme,'residential')
    }
    assert.ok(doors[0].z>doors[1].z+9&&doors[1].z>doors[2].z+9)
  }
})

test('Старые ключи шести квартирных подъездов дают прежний дом и правильный выход',t=>{
  let restored=0
  for(const d of entries.filter(d=>d.id<first)){
    const here=d.previousPorch,exterior={location:{...here,yaw:.33},view:.33}
    const interior={id:d.id,name:'Подъезд',type:'residential',...here}
    const saved={...exterior,interior}
    const upgraded=updatedEntrance(w,saved)
    assert.equal(updatedEntrance(w,exterior),exterior)
    assert.equal(updatedEntrance(w,upgraded),upgraded)
    assert.equal(upgraded.interior.id,d.id)
    if(dist(d,here)>=2)assert.equal(dist(upgraded.interior,d),0)
    for(const alt of [{...saved,driving:true},{...saved,location:{x:1,z:2}},
      {...saved,interior:{...interior,type:'shop'}},{...saved,interior:{...interior,x:0}}])
      assert.equal(updatedEntrance(w,alt),alt)
    for(const mobile of [false,true]){
      const g=game(mobile,saved)
      assert.equal(g.door?.id,d.id,d.id)
      assert.equal(g.room?.home?.level,1)
      g.save()
      const current=JSON.parse(JSON.stringify(g.runs.explore))
      assert.equal(current.interior.id,d.id)
      const next=game(mobile,current)
      assert.equal(next.door?.id,d.id)
      next.leave()
      assert.equal(next.room,null)
      assert.ok(dist(next.player,d)<3.5)
      assert.ok(!w.blocked(next.player.x,next.player.z,.362,next.player.ground))
      g.leave()
      restored++
    }
  }
  assert.equal(restored,12)
  t.diagnostic(JSON.stringify({restored}))
})

test('Из двора в девять подъездов и обратно без застреваний',t=>{
  let frames=0,n=0
  for(const d of entries)for(const mobile of [false,true]){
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
  assert.equal(n,18)
  t.diagnostic(JSON.stringify({n,frames}))
})

test('Родничок, Лесная 8А. Четыре марша с просветом для головы под изогнутыми кровлями',()=>{
  const b=w.buildings[8941],site=b.rodnichok70
  assert.equal(w.doors[1239].b,b)
  assert.equal(site.pad.material,'tar')
  assert.equal(site.low.length,2)
  assert.equal(site.high.length,2)
  for(const row of [...site.low,...site.high]){
    const s=row.steps
    let floor=0
    for(let d=s.depth+.72;d>.622;d-=.1){
      const p=s.at(0,d),g=w.floor(p.x,p.z)
      stream(p)
      assert.ok(!w.blocked(p.x,p.z,.47,g)&&!fixtures.at(p.x,p.z,.43))
      assert.ok(w.clearance(p.x,p.z,.37,g)>g+1.88)
      assert.ok(Math.abs(g-floor)<.147)
      floor=g
    }
    assert.ok(Math.abs(floor-row.h)<.001)
    for(let j=-4;j<=4;j++){
      const dx=row.half*j/5
      const p=row.sign?s.at(0,.777+row.sign*dx):s.at(dx,.865)
      const y=rodCanopy(row.h,row.half,dx)
      assert.ok(w.solid(p.x,y,p.z),[row.u,dx,y])
      assert.ok(!w.solid(p.x,y+.175,p.z),[row.u,dx,y])
    }
  }
})

test('Оба режима детализации оставляют все три номера парадных и название детского сада вблизи',()=>{
  for(const id of [7406,7410,7399,8941])for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>400&&triangles<(detail?5900:2200),triangles)
    if(detail)for(const label of b.rodnichok70?['РОДНИЧОК']:['ПОДЪЕЗД 1','ПОДЪЕЗД 2','ПОДЪЕЗД 3'])
      assert.ok(g.signs.some(a=>a[0]===label))
  }
})

test('Детсад на Лесной. Подъём на второй этаж по обоим наружным маршам и спуск без прыжков',t=>{
  let frames=0
  for(const row of w.buildings[8941].rodnichok70.high)for(const mobile of [true,false]){
    const s=row.steps,g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const base=s.at(0,s.depth+.8),landing=s.at(0,.847)
    Object.assign(p,base,{ground:0,speed:0})
    for(const goal of [landing,base]){
      for(let j=0;j<320&&dist(p,goal)>.13;j++){
        const before=p.ground
        g.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
        g.step(dt,mobile?{forward:.84,runBlend:.21}:{forward:1})
        frames++
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,[row.u,j,before,p.ground])
      }
      assert.ok(dist(p,goal)<.147,[row.u,goal.x,goal.z,p.x,p.z])
      assert.ok(Math.abs((goal===base?0:3.586)-p.ground)<.001)
    }
  }
  t.diagnostic('Шагов при 30 и 60 кадрах в секунду '+frames)
})

test('Камера остаётся под крышей веранды и выше площадки, когда рядом расположен низкий козырёк',async t=>{
  const {Graphics}=await import('../src/render/graphics.js')
  const {PerspectiveCamera}=await import('three')
  const {gamePoint}=await import('../src/geo/recreation.js')
  const camera=new PerspectiveCamera(55,844/390,.03,1000)
  const gfx=Object.assign(Object.create(Graphics.prototype),{world:w,camera})
  const g=game(true),p=g.player,{low,high}=w.buildings[8941].rodnichok70
  g.life.cars=[]
  g.life.people=[]
  const points=[...high,...low].flatMap(a=>[a.steps.at(0,.81),a.steps.at(0,a.steps.depth+.42)])
  for(const a of w.sites.recreation.filter(q=>q.house===8941&&q.kind==='veranda'))
    for(const v of [-2.36,0,1.1])points.push(gamePoint(a,0,v))
  let frames=0
  for(const q of points){
    gfx.lastCamPlayer=null
    gfx.prevLength=null
    Object.assign(p,q,{ground:w.floor(q.x,q.z),yaw:.01,scooter:null,car:null})
    g.fixtures.refresh(p)
    for(const pitch of [-.25,.01,.22,.46])for(let n=0;n<36;n++){
      g.cameraYaw=n*Math.PI/18
      g.pitch=pitch
      g.t+=1/30
      gfx.lens(g)
      const eye=p.ground+1.543,{x,y,z}=camera.position
      assert.ok(Number.isFinite(x+y+z)&&!w.solid(x,y,z),[q.x,q.z,pitch,n])
      for(let j=1;j<10;j++)
        assert.ok(!w.solid(p.x+(x-p.x)*j/10,eye+(y-eye)*j/10,p.z+(z-p.z)*j/10),[q.x,q.z,pitch,n,j])
      frames++
    }
  }
  assert.equal(frames,2016)
  t.diagnostic('Положений камеры '+frames)
})
