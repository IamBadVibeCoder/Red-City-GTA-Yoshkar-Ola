import court71 from '../src/geo/vasilyeva-court71.json' with {type:'json'}
import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World,along} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {streetlightOffset,streetlightStations} from '../src/geo/standard.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {styleFor} from '../src/render/district.js'
import {vasilyevaRoof71} from '../src/render/vasilyeva71.js'
import {Batch} from '../src/render/mesh.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {aisleAt,lotClear,parkingPath,samplePath} from '../src/life/parking-path.js'
import {insideCar} from '../src/life/math.js'
import {canFit,collision} from '../src/life/road-space.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'

const site=w.sites.vasilyeva71
const doors=site.home.doors.filter(d=>d.porch?.suburb==='vasilyeva71')
const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('Улица Васильева, 4А. Пять подъездов выходят к одному дворовому проезду',async()=>{
  await walkers()
  assert.equal(doors.length,5)
  const e=edge(site.home.p,0)
  for(const [j,id]of [6088,site.first,6089,6090,6091].entries()){
    const d=w.doors[id]
    assert.equal(d.porch.stairNo,j+1)
    assert.equal(d.b,site.home)
    assert.ok(dist(d,e.point([8.583,22.805,40.997,59.078,76.498][j],.956))<.003,id)
    assert.equal(approachPath(w,d)?.road?.id,17987)
    for(const delta of [0,.38,-.38])for(let t=.57;t<3.19;t+=.057){
      const p=e.point(d.porch.u+delta,t)
      stream(p)
      const y=w.floor(p.x,p.z)
      assert.ok(open(p,y)&&headroom(p,y,.33)>1.82,[id,t,delta].join(' '))
    }
  }
  for(const b of [site.home,site.wing,w.buildings[12788],w.buildings[1155]])for(const detail of [true,false]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    const batches=[...g.batches.values()]
    assert.ok(batches.some(q=>q.pos.length>180),b.id)
    assert.ok(batches.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),b.id)
  }
})
test('Карман за проездом. Выезд фургона с каждого из 11 мест при занятых соседних местах',t=>{
  const {first,count}=w.sites.vasilyevaBays71
  assert.equal(count,11)
  const cars=w.parking.slice(first,first+count).map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  let poses=0
  for(const c of cars){
    const hit=aisleAt(w,c)
    assert.equal(hit?.s.id,17987)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    stream(c)
    const near=w.near(c.x,c.z,21,'parking').filter(p=>dist(p,c)>.04).map(p=>({...p,variant:2,hp:100,speed:0,parked:true}))
    let count=0
    for(const dir of [-1,1]){
      const path=parkingPath(c,hit,dir)
      if(!path)continue
      for(let i=0;i<=200;i++){
        const p=samplePath(path.path,path.length*i/200)
        poses++
        assert.ok(lotClear(life,c,p,near),[c.x,c.z,dir,i].join(' '))
      }
      count++
    }
    assert.equal(count,c.parallel?1:2)
  }
  assert.equal(poses,3618)
  t.diagnostic('Положений фургона '+poses)
})
test('На улице Строителей у дома 23 остаются свободны обе полосы и край кармана',()=>{
  const {first,count}=w.sites.roadside71
  assert.equal(count,6)
  const cars=w.parking.slice(first,first+count).map(c=>({...c,variant:2}))
  for(const c of cars){
    stream(c)
    assert.ok(c.parallel)
    assert.equal(w.courtSurface(c.x,c.z),'tar')
    const {s,d}=w.nearest(c.x,c.z,12)
    assert.ok([59926,59927].includes(s.id)&&d>s.r.width*.5+1.64)
    for(let i=-2.2;i<=2.2;i+=.08){
      const x=c.x+Math.sin(c.yaw)*i,z=c.z-Math.cos(c.yaw)*i
      assert.ok(!fixtures.at(x,z,1.017)&&!w.blocked(x,z,1.017,0,true),[c.x,c.z,i].join(' '))
    }
  }
  const bus={variant:4,transit:true,bus:true,shortBus:false,line:{},speed:9}
  for(const id of [59926,59927]){
    const s=w.segments[id]
    for(const sign of [-1,1])for(let t=0;t<s.len;t+=.15){
      const p=along(s,t,sign*3.73),yaw=Math.atan2(sign*s.dx,-sign*s.dz)
      assert.ok(canFit(w,bus,p,yaw),[id,t,sign].join(' '))
      assert.ok(cars.every(c=>!collision(bus,p,yaw,c,.22)))
    }
  }
})
test('Повреждения перенесённой опоры и соседней сохраняются под исходными ключами',()=>{
  const s=w.segments[59926],f=new Fixtures(w)
  assert.deepEqual([...streetlightStations(s)],[10,41])
  const p=along(s,41,streetlightOffset(s,41))
  assert.ok(dist(p,along(s,41,-9.21))<.001)
  f.refresh(p)
  const first='standard_-32016_-988',last='standard_-31830_-739',contact={x:.4,z:.91}
  assert.ok(dist(f.objects.get(first),along(s,10,-6.31))<.001)
  assert.ok(dist(f.objects.get(last),p)<.001)
  f.damage(f.objects.get(last),110,contact)
  f.damage(f.objects.get(first),41,contact)
  const again=new Fixtures(w)
  again.restore(JSON.parse(JSON.stringify(f.snapshot())))
  again.refresh(p)
  assert.equal(again.objects.get(last).hp,0)
  assert.equal(again.objects.get(first).hp,69)
  assert.ok(!again.at(p.x,p.z,.19))
  assert.ok(dist(again.objects.get(last),p)<.001)
})
test('Прежние квартиры Васильева 4А восстанавливаются по старым номерам на ПК и телефоне',async()=>{
  await walkers()
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null}),places=directory(w)
  for(const d of doors){
    const cars=w.parking.filter(c=>dist(c,d)<80).map(c=>({...c,variant:2}))
    const {path,road}=approachPath(w,d)
    assert.ok(road&&path.length>1,d.id)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],n=Math.ceil(dist(a,z)/.125)
      for(let j=0;j<=n;j++){
        const p={x:a.x+(z.x-a.x)*j/n,z:a.z+(z.z-a.z)*j/n}
        stream(p)
        assert.ok(!cars.some(c=>insideCar(p,c,.86)),d.id)
        const h=w.floor(p.x,p.z)
        assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,d.id)
      }
    }
    assert.ok(places.some(p=>p.door===d),d.id)
    const legacy=d.id<site.first
    if(legacy)assert.equal(old.doors[d.id].b.id,d.b.id)
    for(const mobile of [false,true]){
      const world=legacy?old:w,src=world.doors[d.id],g=game(world,mobile)
      g.load(true,{})
      g.money=17214
      const x=src.x+.82*src.nx,z=src.z+.82*src.nz
      Object.assign(g.player,{x,z,speed:0,ground:world.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      assert.equal(updatedEntrance(w,saved.explore).interior.id,d.id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,d.id)
      assert.equal(r.money,g.money)
      r.leave()
      assert.ok(dist(r.player,d)<3.2,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,d.id,'повторный вход '+d.id)
    }
  }
})

test('Васильева, 4В. Через проход доступен общий вход для пяти организаций',async()=>{
  await walkers()
  await warmRooms()
  const d=site.shop,{path,road}=approachPath(w,d)
  assert.equal(d.id,site.first+1)
  assert.equal(d.b.id,12787)
  assert.equal(road.id,17987)
  assert.deepEqual(d.tenants.map(t=>t.name),['Nail Master','СЖУК-М','Birch','Трансфер-12','ТК Козьмодемьянск'])
  for(let i=1;i<path.length;i++){
    const a=path[i-1],z=path[i]
    for(let j=0;j<=120;j++){
      const p={x:a.x+(z.x-a.x)*j/120,z:a.z+(z.z-a.z)*j/120}
      stream(p)
      const y=w.floor(p.x,p.z)
      assert.ok(open(p,y)&&headroom(p,y,.35)>1.87,i+' '+j)
    }
  }
  for(const mobile of [false,true])for(const tenant of d.tenants){
    const g=game(w,mobile)
    g.load(true,{})
    g.day=3
    g.minutes=14*60
    const x=d.x+d.nx,z=d.z+d.nz
    Object.assign(g.player,{x,z,speed:0,ground:w.floor(x,z)})
    g.fixtures.refresh(g.player)
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.enter(d,tenant)
    assert.ok(g.room&&g.tenant===tenant,tenant.name)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs))
    const r=game(w,mobile)
    r.load(true,saved)
    assert.ok(r.door?.id===d.id&&r.tenant===tenant)
    r.leave()
    assert.ok(dist(r.player,d)<3.15&&!w.blocked(r.player.x,r.player.z,.362,r.player.ground))
  }
})

test('Васильева, 4В. Скаты замыкаются по стенам обоих крыльев и оставляют двор открытым',()=>{
  for(const [b,rise] of [[site.wing,1.36],[w.buildings[12788],1.18]]){
    const skin=new Batch(),p=styleFor(b)
    assert.equal(p.peak,rise)
    vasilyevaRoof71({use:()=>skin},b,p,false)
    const open=new Set()
    function add(a,z){
      const key=[a,z].join('|'),rev=[z,a].join('|')
      if(key===rev)return
      if(!open.delete(rev)){
        assert.ok(!open.has(key),'дубль '+key)
        open.add(key)
      }
    }
    let area=0
    for(let i=0;i<skin.idx.length;i+=3){
      const [a,z,c]=skin.idx.slice(i,i+3).map(n=>skin.pos.slice(3*n,3*n+3))
      add(a,z);add(z,c);add(c,a)
      const span=(z[2]-a[2])*(c[0]-a[0])-(z[0]-a[0])*(c[2]-a[2])
      assert.ok(span>-.000001,'обратная нормаль '+b.id)
      area+=Math.abs(span)*.5
    }
    for(let i=0;i<b.p.length;i+=2){
      const t=(i+2)%b.p.length
      // Split the eaves at the ends of the courtyard gable on wall 5.
      const prev=[b.p[i],b.h,b.p[i+1]],next=[b.p[t],b.h,b.p[t+1]]
      if(i===10&&b.vasilyeva72){
        const e=edge(b.p,5)
        const at=u=>{const p=e.point(u);return [p.x,b.h,p.z]}
        const l=at(25.974),r=at(39.409)
        add(l,prev);add(r,l);add(next,r)
      }else add(next,prev)
    }
    assert.equal(open.size,0)
    assert.ok(Math.abs(area-p.frame.area)<.00001)
  }
})

test('Васильева. Секции у клумб и детских площадок стоят вне дороги и парковки',()=>{
  const strips=w.sites.courts42.rails.filter(r=>r.ironEdge&&court71.rails.some(
    ([a,b,c,d])=>r.x===(a+c)*.5&&r.z===(b+d)*.5))
  assert.equal(strips.length,38)
  for(const p of strips){
    stream(p)
    assert.ok(p.width<2.46)
    assert.ok(fixtures.at(p.x,p.z,.042))
    const parked=w.near(p.x,p.z,10,'parking').map(q=>({...q,variant:2}))
    for(const k of [-.5,-.25,0,.25,.5]){
      const x=p.x+p.width*k*Math.cos(p.angle),z=p.z+p.width*k*Math.sin(p.angle)
      const n=w.nearest(x,z,4)
      assert.ok(!n||n.d>n.s.r.width*.5+.68,[x,z])
      assert.ok(!parked.some(c=>insideCar({x,z},c,.13)),[x,z])
    }
  }
  assert.equal(court71.beds.length,8)
  for(const [x,z]of court71.beds)assert.ok(w.sites.courts42.beds.some(u=>u.x===x&&u.z===z))
})
