import assert from 'node:assert/strict'
import {test} from 'node:test'
import {w,fixtures,walkers,stream,dist} from '../tools/city41/access-core.mjs'
import {gamePoint,recreationClearance} from '../src/geo/recreation.js'
import {schoolPoint as P,schoolOval} from '../src/geo/school70.js'
import {contains} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {shoeSurface} from '../src/geo/shoe-surface.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {zone} from '../src/render/coast.js'
import {laneAt,lotClear} from '../src/life/parking-path.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'

const site=w.sites.ruemSchool70
const {wing,school,front}=site
const pitch=w.areas[1790]
await walkers()

test('Новый корпус Руэмской школы оставляет проходы к прежней двери и проезд у спортзала',t=>{
  assert.equal(wing.type,'school')
  assert.equal(wing.levels,3)
  assert.equal(wing.schoolCampus,8934)
  assert.equal(school.addr,'улица Шумелёва, 14')
  assert.equal(front,w.doors[7488])
  assert.equal(front.b,wing)
  assert.equal(school.doors.length,0)
  assert.equal(wing.doors[0],front)
  assert.equal(front.tenants[0].building,wing.id)
  assert.equal(school.addr,wing.addr)
  assert.ok(contains(front.tenants[0].x,front.tenants[0].z,wing))
  assert.ok(front.nx>.99&&Math.abs(front.nz)<.09)
  assert.ok(dist(front,{x:-8312.26,z:325.97})<5.2)
  assert.equal(front.tenants[0].name,'Руэмская средняя общеобразовательная школа')
  assert.ok(approachPath(w,front).path.length>=3)
  assert.deepEqual(w.nodes[38279].links.map(s=>s.id),[39983,39984])
  assert.deepEqual(w.nodes[38280].links.map(s=>s.id),[39984])
  assert.ok(w.segments[39984].r.drive)
  for(const [u,v]of [[39,6],[51,29],[59,54],[101,97],[137,76]]){
    const p=P(u,v)
    assert.ok(contains(p.x,p.z,wing))
    assert.ok(!contains(p.x,p.z,school))
    assert.ok(w.near(p.x,p.z,1,'buildings').includes(wing))
    assert.ok(w.blocked(p.x,p.z,.37))
    const q=w.safe(p.x,p.z,.39)
    assert.ok(dist(p,q)<17&&!w.blocked(q.x,q.z,.39))
  }
  let steps=0
  for(const [a,d,c,l]of [[71.02,0,71.02,80],[70,76,121,76],[117,65.89,154.84,65.89],
    [155.48,1,155.48,110],[36,109,155,109],[24,-.16,69,-.16],[46,112,86,112]]){
    const length=Math.hypot(a-c,d-l)
    for(let i=0;i<length;i+=.17){
      const p=P(a+(c-a)*i/length,d+(l-d)*i/length)
      stream(p)
      assert.ok(!w.blocked(p.x,p.z,.49)&&!fixtures.at(p.x,p.z,.48),[p.x,p.z])
      steps++
    }
  }
  assert.ok(steps>2800)
  const life={world:w,cars:[],people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const cars=w.parking.filter(c=>dist(c,wing)<146).map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
  let drives=0
  for(const id of [39983,39984])for(const dir of [-1,1]){
    const s=w.segments[id]
    for(let i=0;i<s.len;i+=.123){
      const p=laneAt(s,i,dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,cars),[id,i,dir])
      drives++
    }
  }
  assert.ok(drives>3100)
  t.diagnostic(JSON.stringify({steps,drives}))
})

test('У нового корпуса старое сохранение на земле получает ближайший свободный выход',async()=>{
  await warmRooms()
  for(const mobile of [false,true])for(const [u,v]of [[51,9],[139,83],[71,66]]){
    const p=P(u,v)
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{location:{...p,yaw:.33,ground:0}}})
    assert.ok(dist(p,g.player)<17)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground))
    if(u===71)assert.ok(dist(p,g.player)<.03)
  }
})

test('Шумелёва, 14. В обеих детализациях проверяются число треугольников, габариты, подписи и сетка поля',()=>{
  for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,wing,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      assert.ok(batch.pos.every(Number.isFinite))
      assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(triangles>1800&&triangles<(detail?9000:3000),triangles)
    const old=new District(w)
    gradedBuilding(old,school,detail)
    assert.ok(!old.signs.some(a=>a[0]==='РУЭМСКАЯ СРЕДНЯЯ'))
    if(detail)assert.ok(g.signs.some(a=>a[0]==='РУЭМСКАЯ СРЕДНЯЯ'))
  }
  const g=new District(w)
  zone(g,pitch,['lawn',0x76c095,-.041,5])
  const surface=g.use('schoolFloor')
  assert.equal(surface.idx.length,31*12*6)
  assert.ok(!g.batches.has('lawn'))
  assert.ok(surface.tex.every(n=>n>-.002&&n<1.002))
  for(let i=0;i<surface.idx.length;i+=3){
    for(let j=0;j<3;j++){
      const a=surface.idx[i+j]*3,b=surface.idx[i+(j+1)%3]*3
      assert.ok(Math.hypot(surface.pos[a]-surface.pos[b],surface.pos[a+2]-surface.pos[b+2])<5.4)
    }
  }
  // With recreation disabled the old land polygon should still be drawn.
  const scene=new District({sites:{}})
  zone(scene,pitch,['lawn',0x76c095,-.041,5])
  assert.ok(scene.use('lawn').idx.length&&!scene.batches.has('schoolFloor'))
})

test('Щиты в северном секторе, футбольные ворота и дорожки повторяют границы стадиона',()=>{
  const court=w.sites.recreation[44]
  const field=w.sites.recreation.find(p=>p.ruemTrack)
  assert.ok(court.schoolBasket&&court.kind==='court'&&court.area===1790)
  assert.ok(field.kind==='field'&&field.court&&field.area===1790)
  assert.ok(dist(court,field)>43&&court.z<field.z)
  const floor=p=>shoeSurface({world:w},{ground:0},p.x,p.z)
  assert.equal(floor(field),'grass')
  assert.equal(floor(court),'tar')
  const base={...field,x:schoolOval.x,z:schoolOval.z}
  for(const [u,d]of [[0,-20],[0,20],[-57,0],[57,0],[-37,20],[37,-20]]){
    const q=gamePoint(base,u,d)
    assert.equal(floor(q),'tar')
    assert.ok(recreationClearance(w,q.x,q.z))
  }
  for(const p of [court,field])for(const k of [-1,1])for(const j of [-1,1]){
    const q=gamePoint(p,k*p.width/2,j*p.depth/2)
    assert.ok(contains(q.x,q.z,pitch)&&!contains(q.x,q.z,wing))
  }
})

test('Лесная, 8А. Под двумя навесами открыты проходы, опоры и кровля непрозрачны для камеры',async()=>{
  const {recreation}=await import('../src/render/recreation.js')
  const cover=w.sites.recreation.filter(p=>p.house===8941&&p.kind==='veranda')
  assert.equal(cover.length,2)
  for(const p of cover){
    const Y=p.depth*.5
    for(const k of [-1,1]){
      const pole=gamePoint(p,k*1.117,-Y+.091)
      assert.ok(w.blocked(pole.x,pole.z,.09))
      const side=gamePoint(p,k*(p.width*.5-.073),0)
      assert.ok(w.blocked(side.x,side.z,.12))
    }
    for(let i=0;i<11;i++)for(let j=0;j<9;j++){
      const u=(i/10-.5)*(p.width+.28),d=(j/8-.5)*(p.depth+.27)
      const q=gamePoint(p,u,d),y=2.61-d*.079
      assert.ok(w.solid(q.x,y,q.z),[p.id,u,d])
      assert.ok(!w.solid(q.x,y+.193,q.z))
    }
    const bench=gamePoint(p,0,Y-.46)
    assert.ok(w.blocked(bench.x,bench.z,.28))
    for(let d=-31;d<1.16;d+=.14){
      const q=gamePoint(p,0,d)
      stream(q)
      assert.ok(!w.blocked(q.x,q.z,.423)&&!fixtures.at(q.x,q.z,.41),[p.id,d,q.x,q.z])
      assert.ok(w.clearance(q.x,q.z,.37)>1.91)
    }
    for(const detail of [false,true]){
      const g=new District(w)
      recreation(g,p.x,p.z,(x,z)=>p.x===x&&p.z===z,detail)
      const {idx,pos}=g.use('plain')
      assert.ok(idx.length>400&&pos.every(Number.isFinite))
      assert.ok(idx.every(i=>i>=0&&i*3+2<pos.length))
    }
  }
})

test('Вдоль кромки стадиона стоят деревья, не перекрывающие дорожки',async()=>{
  const {forestTile}=await import('../src/geo/wood.js')
  const {default:row}=await import('../src/geo/lesnaya-gardens70.json',{with:{type:'json'}})
  const tiles=new Map()
  assert.equal(row.tall.filter(([id])=>id===8934).length,10)
  for(const [id,x,z,h,kind]of row.tall){
    const u=Math.floor(x/128),v=Math.floor(z/128),key=u+':'+v
    if(!tiles.has(key))tiles.set(key,forestTile(w,u,v))
    const {plants,gardens}=tiles.get(key)
    assert.ok((h>0?plants:gardens).some(p=>p.x===x&&p.z===z&&p.kind===kind&&p.site==='planted'),[id,x,z])
    assert.ok(!recreationClearance(w,x,z,.64),[id,x,z])
    const road=w.nearest(x,z,24,s=>s.r.drive)
    if(road)assert.ok(road.d>road.s.r.width*.5+1.6,[id,x,z])
  }
})

test('Сохранение прежнего адреса восстанавливает школу у нового входа и сохраняет старую уличную позицию',async()=>{
  await warmRooms()
  const {updatedEntrance}=await import('../src/room-snapshot.js')
  const former={x:-8259.44476416,z:319.15034598}
  const exterior={location:{x:former.x-.124,z:former.z+1.82,yaw:-.107,ground:0}}
  const saved={...exterior,interior:{...former,id:7488,type:'school',name:'Руэмская средняя общеобразовательная школа'}}
  assert.equal(updatedEntrance(w,exterior),exterior)
  const moved=updatedEntrance(w,saved)
  assert.equal(moved.interior.id,7488)
  assert.ok(dist(moved.interior,front)<.002)
  assert.ok(dist(moved.location,front)<4)
  for(const mobile of [false,true]){
    const load=data=>{
      const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
      g.load(true,{explore:data})
      return g
    }
    const before=load(exterior)
    assert.equal(before.room,null)
    assert.ok(dist(before.player,exterior.location)<.04)
    const game=load(saved)
    assert.equal(game.door?.id,7488)
    assert.ok(game.room)
    game.save()
    const again=load(JSON.parse(JSON.stringify(game.runs.explore)))
    assert.equal(again.door?.id,7488)
    again.leave()
    assert.equal(again.room,null)
    assert.ok(dist(again.player,front)<4)
    assert.ok(!w.blocked(again.player.x,again.player.z,.362,again.player.ground))
  }
})

test('Кабинет Руэмской школы использует прежнюю планировку, проходы и экран лекции',async()=>{
  await warmRooms()
  const {makeRoom}=await import('../src/indoors/index.js')
  const {campusPlan}=await import('../src/indoors/campus-plan.js')
  const t=front.tenants[0]
  const before=campusPlan({...front,b:school},t)
  const r=makeRoom(front,t)
  try{
    assert.equal(r.profile.ruem70,true)
    assert.equal(r.profile.evidence,'part')
    assert.equal(r.profile.checker,'linoleum')
    assert.equal(r.profile.accent,0x459e84)
    assert.equal(before.ruem70,undefined)
    assert.equal(before.code,'school')
    for(const k of ['mode','code','w','d','h'])assert.equal(r.profile[k],before[k])
    const presenter=r.visitors.find(a=>a.job==='presenter')
    assert.ok(presenter&&!r.blocked(presenter.x,presenter.z,.374))
    const [lecture]=r.objects,screen=r.scene.getObjectByName('Экран открытой лекции')
    for(let j=1;j<=4;j++){
      lecture.read()
      assert.equal(screen.userData.current,j%4)
    }
    for(const [a,b]of [[r.exit,r.counter],[{x:0,z:lecture.z},lecture]]){
      const count=Math.ceil(dist(a,b)/.053)
      for(let j=0;j<=count;j++)assert.ok(!r.blocked(a.x+(b.x-a.x)*j/count,a.z+(b.z-a.z)*j/count,.42))
    }
  }finally{r.dispose()}
})

test('Напротив главного портала есть скамейка и урна с проходом по краю площадки',()=>{
  const bench=w.sites.courts42.benches.find(q=>dist(q,P(110.93,9.79))<.003)
  assert.ok(bench)
  for(const [p,kind] of [[bench,'bench'],[site.bin,'bin']]){
    stream(p)
    assert.equal(fixtures.at(p.x,p.z,.17)?.kind,kind)
    assert.equal(shoeSurface({world:w},{ground:0},p.x,p.z),'tar')
  }
  for(const u of [108.81,112.61])for(let n=0;n<104;n++){
    const p=P(u,3.8+n*.1)
    stream(p)
    assert.equal(w.blocked(p.x,p.z,.48),false)
    assert.ok(!fixtures.at(p.x,p.z,.46))
  }
})
