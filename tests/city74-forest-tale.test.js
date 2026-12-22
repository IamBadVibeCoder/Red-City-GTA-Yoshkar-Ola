import {directory,search} from '../src/geo/places.js'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open} from '../tools/city41/access-core.mjs'
import {tyreSurface} from '../src/geo/tyre-surface.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {lotClear,laneAt,aisleAt,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {approachPath,lay} from '../src/geo/walk.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {forestTile} from '../src/geo/wood.js'
import garden from '../src/geo/forest-tale-gardens74.json' with {type:'json'}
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



const bays=w.sites.forestTale74
const residences=[8945,8944,10456,13268,13265,13266,13267]
const entries=residences.flatMap(id=>w.buildings[id].doors.filter(d=>d.porch))
const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
const slots=w.parking.slice(bays.first,bays.first+bays.count)
const full=w.parking.filter(c=>c.x<-7950&&c.x>-8241&&c.z>415&&c.z<660)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))

test('Шумелёва, 26–32. Поиск подъездов с сохранением прежних номеров',()=>{
  const keys=[
    [5842,7822,5843,5844,7823,5845],[5838,7820,5839,5840,7821,5841],
    [5887,5888,5889],[7826,6252,6253,7827],[6243,6244,6245],
    [6246,6247,7824,6248],[6249,6250,7825,6251]
  ]
  const block=directory(w)
  for(const [j,id] of residences.entries()){
    const b=w.buildings[id]
    assert.equal(b.addr,'улица Шумелёва, '+(j+26))
    assert.equal(b.porches.length,keys[j].length)
    assert.equal(b.levels,5)
    assert.ok(b.forestTale74)
    for(const [k,index]of keys[j].entries()){
      const d=w.doors[index]
      assert.equal(d.b.id,b.id)
      assert.equal(d.porch.stairNo,k+1)
      assert.equal(d.porch.i,[1,2,3,k===0?5:0,2,2,2][j])
      assert.equal(search(block,b.addr+' подъезд '+(k+1),d)[0]?.door?.id,index)
    }
  }
})

test('У Йола-маркета выезд проходит с востока, пешеходный подход к двери с запада',()=>{
  const shop=w.buildings[10395],d=w.doors[1291],s=w.segments[23732]
  assert.equal(d.b.id,shop.id)
  assert.ok(d.nx<-.99)
  assert.ok(s.a.x>shop.right&&s.b.x>shop.right)
  const a=lay(w,d)
  assert.equal(a.road.id,68931)
  assert.equal(a.path.length,2)
  const [start,end]=a.path
  assert.ok(start.x<shop.left&&end.x<shop.left)
  stream(start)
  for(let i=0;i<=200;i++){
    const p={x:start.x+(end.x-start.x)*i/200,z:start.z+(end.z-start.z)*i/200}
    assert.ok(open(p,0),i)
  }
  assert.equal(w.segments[23733].b,w.segments[23734].a)
  assert.equal(w.segments[23733].a,s.b)
  assert.equal(s.a,w.segments[68931].b)
  assert.equal(s.a,w.segments[68932].a)
})

test('Обе полосы проверены фургоном при полной стоянке на 37 участках',t=>{
  let checked=0
  for(const id of [23732,23733,23734,36982,36983,36984,36985,36986,36987,36988,36994,
    39985,42405,42406,42407,42408,42409,42410,42411,42412,42413,42435,42436,42437,42438,
    42439,42440,68926,68927,68928,68929,68930,68931,68932,84383,84384,84385]){
    const s=w.segments[id],near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,n,dir])
      checked++
    }
  }

  assert.equal(checked,27042)
  t.diagnostic('Обе полосы при полной стоянке, проверок '+checked)
})

test('По обеим сторонам улицы используется лишь измеренный интервал примыкания',()=>{
  const byStreet=slots.filter(c=>c.streetBay)
  assert.equal(byStreet.length,13)
  assert.deepEqual(new Set(byStreet.map(c=>c.streetBay.id)),new Set([68926,42439]))
  for(const c of byStreet){
    const access=c.streetBay
    assert.ok(aisleAt(w,c))
    assert.equal(aisleAt(w,{...c,streetBay:null}),null)
    assert.equal(aisleAt(w,{...c,streetBay:{...access,d:-access.d}}),null)
    assert.equal(aisleAt(w,{...c,streetBay:{...access,from:access.to}}),null)
    assert.equal(aisleAt(w,{...c,yaw:c.yaw+.37}),null)
  }
})

test('Из 93 новых и 11 прежних мест можно выехать при полной стоянке',t=>{
  assert.equal(slots.length,93)
  assert.equal(full.length,104)
  assert.equal(bays.groups.length,20)
  assert.equal(bays.pads.length,109)
  const all=full
  let k=0,poses=0,routes=0
  for(const row of bays.groups)for(let j=0;j<row.n;j++){
    const c=slots[k++],hit=aisleAt(w,c)
    assert.equal(hit?.s.id,row.id)
    assert.ok(!c.parallel)
  }
  for(const c of all){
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

    assert.equal(ways,hit.s.id===42439?1:2,hit.s.id)
  }
  assert.equal(routes,200)
  assert.ok(poses>18800)
  t.diagnostic(JSON.stringify({routes,poses}))
})

test('Перед жилыми входами свободны все линии подхода',()=>{
  assert.equal(entries.length,30)
  for(const d of entries.concat([1291,1596,1855,1856,7798,7799,7800,9331].map(id=>w.doors[id]))){
    const a=approachPath(w,d)
    assert.ok(a?.path?.length>=2,d.id)
    for(let i=1;i<a.path.length;i++){
      const p=a.path[i-1],q=a.path[i],n=Math.ceil(dist(p,q)/.1)
      for(let j=0;j<=n;j++){
        const t=j/Math.max(1,n),point={x:p.x+t*(q.x-p.x),z:p.z+t*(q.z-p.z)}
        for(const c of full)assert.ok(!insideCar(point,c,.394),[d.id,j])
      }
    }
  }
})

test('Из двора в 30 подъездов и обратно без застреваний',t=>{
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
  assert.equal(n,60)
  t.diagnostic(JSON.stringify({n,frames}))
})


test('Оба режима детализации оставляют все номера подъездов при приближении',()=>{
  for(const id of residences)for(const detail of [true,false]){
    const b=w.buildings[id],g=new District(w)
    gradedBuilding(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>90&&triangles<30000,[id,detail,triangles])
    if(detail&&b.forestTale74)for(const d of b.doors.filter(d=>d.porch))
      assert.ok(g.signs.some(a=>a[0]==='ПОДЪЕЗД '+d.porch.stairNo),[id,d.id])
  }
})


test('Все 87 растения остались за бордюрами проходов и асфальтовой стоянки',()=>{
  assert.equal(garden.tall.length,87)
  const patches=new Map()
  for(const [id,x,z,h,kind] of garden.tall){
    const tx=Math.floor(x/128),tz=Math.floor(z/128),k=tx+','+tz
    if(!patches.has(k))patches.set(k,forestTile(w,tx,tz))
    const tile=patches.get(k)
    const p=(h>0?tile.plants:tile.gardens).find(q=>q.x===x&&q.z===z&&q.site==='planted')
    assert.equal(p?.kind,kind,[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
  }
})


test('Тренажёр расположен за трубами, скамья и ограда оставляют проход ко второму входу',()=>{
  const f=bays.trainer
  assert.ok(f)
  for(const sign of [-1,1]){
    const p=f.at(1.127*sign,0)
    assert.ok(w.blocked(p.x,p.z,.12))
    for(let i=-21;i<=21;i++)assert.ok(open(f.at(i*.1,sign*1.263),0),[sign,i])
  }
  const d=w.doors[6244]
  stream(d)
  const objects=Array.from(fixtures.objects.values()).filter(o=>dist(o,d)<17.71)
  assert.equal(objects.filter(o=>o.pipeEdge).length,7)
  assert.equal(objects.filter(o=>o.greenSlats).length,1)
  for(let i=-88;i<=64;i++){
    const p=w.steps(d.x,d.z).at(i*.1,4.217)
    assert.ok(open(p,0),[i,p.x,p.z])
  }
})
test('Угловая галерея у дома 29. Старая высокая отметка не удерживает игрока в воздухе',()=>{
  const b=w.buildings[20425]
  assert.equal(b.levels,1)
  assert.equal(b.roofShape,'flat')
  assert.equal(b.h,3.754)
  assert.equal(b.doors.length,4)
  for(const id of [1596,7798,7799,7800]){
    const d=w.doors[id]
    assert.equal(d.b.id,b.id)
    const x=d.x-d.nx*2.166,z=d.z-d.nz*2.166
    assert.ok(w.blocked(x,z,.01))
    const g=game(false,{location:{x,z,ground:6.8},high:{id:'roof_20425',below:{x:d.x+d.nx*2,z:d.z+d.nz*2,ground:0}}})
    const p=g.player
    assert.ok(!p.support&&p.ground<.4,id)
    assert.ok(!w.blocked(p.x,p.z,.37,p.ground),id)
    assert.ok(dist(p,d)<8,id)
  }
  for(const detail of [true,false]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})
