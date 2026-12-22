import test from 'node:test'
import assert from 'node:assert/strict'
import {w,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {World} from '../src/geo/index.js'
import {directory} from '../src/geo/places.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {insideCar} from '../src/life/math.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {readFileSync} from 'node:fs'
import {businessHours,venueHours} from '../src/geo/opening-hours.js'
import {access} from './floor-access.js'
import {retailDrinks} from '../src/indoors/bottles62.js'

const site=w.sites.pivteka63,shops=site.doors
const residents=w.buildings[29655].doors.filter(d=>d.porch)
const doors=[...shops,...residents,...site.porches]
const game=(world,mobile)=>new Run({world,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})

test('У Баумана, 1 восемь подъездов выходят во двор, магазины выходят к улице. Дружбы сохраняет метки OSM',()=>{
  assert.equal(shops.length,15)
  assert.equal(w.pivteka63.length,7)
  assert.equal(residents.length,8)
  const expected=[3,3,4,4,4,5,5,5]
  for(const d of residents){
    const p=d.porch
    assert.ok(p.stairNo>=1&&p.stairNo<=8)
    assert.equal(p.i,expected[p.stairNo-1])
    assert.ok(dist(p,edge(d.b.p,p.i).point(p.u))<.002)
    assert.ok(dist(d,edge(d.b.p,p.i).point(p.u,.956))<.002)
  }
  assert.equal(new Set(residents.map(d=>d.porch.stairNo)).size,8)
  assert.deepEqual(shops.filter(d=>d.b.id===29655).map(d=>d.pivteka63.i),[0,7,0,7,0,0,7])
  assert.deepEqual(site.porches.map(d=>d.id),[2684,2661,2662,2663,2664])
  for(const d of site.porches){
    const p=d.porch
    assert.ok(p.ref===String(p.stairNo)&&!p.estimated)
    const s=w.steps(d.x,d.z)
    assert.equal(s?.count,d.id===2684?5:4)
  }
})

test('Пять точек сети, пивная на Либкнехта и дворовая дверь на Яна Крастыня. Проверка ночных часов и внутренних проходов',async()=>{
  await warmRooms()
  const drinks=shops.filter(d=>d.tenants[0]?.draft62==='tap')
  assert.equal(drinks.length,7)
  assert.equal(drinks.filter(d=>d.tenants[0].name==='Пивтека').length,5)
  for(const d of drinks){
    const t=d.tenants[0]
    assert.equal(t.type,'alcohol')
    assert.equal(retailDrinks(t),'tap')
    assert.ok(businessHours(t).listed,d.id)
    const active=minutes=>venueHours(t,{day:3,minutes}).open
    const late=['Нали вали','На работе'].includes(t.name)
    assert.equal(active(61),late||d.id===1139)
    assert.equal(active(179),late)
    assert.equal(active(900),true)
    assert.equal(active(1321),late||d.id===1139)
    for(const mobile of [false,true]){
      const g=game(w,mobile)
      g.load(true,{})
      g.day=3
      g.minutes=late?170:900
      const x=d.x+d.nx,z=d.z+d.nz
      Object.assign(g.player,{x,z,speed:0,ground:w.floor(x,z)})
      g.fixtures.refresh(g.player)
      assert.equal(g.interaction?.[2]?.id,d.id,'вход '+d.id)
      g.action()
      const r=g.room
      assert.equal(g.door?.id,d.id)
      const reachable=access(r)
      for(const q of [r.start,r.exit,r.counter])assert.ok(reachable(q),d.id)
      g.leave()
      assert.ok(dist(d,g.player)<3.6)
      assert.ok(!w.blocked(g.player.x,g.player.z,.362),d.id)
    }
  }
})

test('Полный проход по обоим направлениям с машинами на парковках и предметами двора',async()=>{
  await walkers()
  const places=directory(w)
  let n=0
  for(const d of doors){
    const cars=w.parking.filter(c=>dist(c,d)<80).map(c=>({...c,variant:2}))
    const way=approachPath(w,d)
    assert.ok(way?.road&&way.path.length>1,d.id)
    const path=[...way.path]
    for(const reverse of [false,true]){
      if(reverse)path.reverse()
      let y=w.floor(path[0].x,path[0].z)
      for(let j=1;j<path.length;j++){
        const a=path[j-1],z=path[j],parts=Math.max(1,Math.ceil(dist(a,z)/.095))
        for(let i=0;i<=parts;i++){
          const p={x:a.x+(z.x-a.x)*i/parts,z:a.z+(z.z-a.z)*i/parts}
          stream(p)
          const msg=[d.id,p.x,p.z].join(' ')
          assert.ok(!cars.some(c=>insideCar(p,c,.86)),msg)
          const h=w.floor(p.x,p.z,y)
          assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,msg)
          assert.ok(Math.abs(h-y)<.235,msg)
          y=h
          n++
        }
      }
    }
    assert.ok(places.some(p=>p.door===(d.id===1026?w.doors[1025]:d)),d.id)
  }
  assert.ok(n>1200)
})

test('Старые жилые и торговые сохранения открываются на прежнем ID с кассой и рабочим выходом',async()=>{
  await warmRooms()
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null})
  assert.equal(site.earlier.length,8)
  for(const d of doors){
    const legacy=d.id<site.first
    if(legacy)assert.equal(old.doors[d.id].b.id,d.b.id)
    for(const mobile of [false,true]){
      const source=legacy?old:w,src=source.doors[d.id],g=game(source,mobile)
      g.load(true,{})
      g.money=17214
      g.minutes=901
      const x=src.x+.82*src.nx,z=src.z+.82*src.nz
      Object.assign(g.player,{x,z,speed:0,ground:source.floor(x,z)})
      if(src.porch)g.action()
      else g.enter(src,src.tenants[0])
      assert.equal(g.door?.id,d.id)
      g.save()
      const saved=JSON.parse(JSON.stringify(g.runs))
      // The former Antoshka on the corner is now the night café.
      const target=d.id===1026?w.doors[9270]:d
      assert.equal(updatedEntrance(w,saved.explore).interior.id,target.id)
      const r=game(w,mobile)
      r.load(true,saved)
      assert.equal(r.door?.id,target.id)
      assert.equal(r.money,g.money)
      if(!d.porch&&d===target)assert.equal(r.till,g.till,d.id)
      if(target!==d)assert.equal(r.door.tenants[0].name,"На работе")
      r.leave()
      assert.ok(dist(r.player,target)<3.2,d.id)
      r.fixtures.refresh(r.player)
      assert.equal(r.interaction?.[2]?.id,target.id,'повторный вход '+d.id)
    }
  }
})


test('Вывески у пяти магазинов и двух баров, номера подъездов и геометрия на двух уровнях детализации',()=>{
  const units=new Set(doors.map(d=>d.b))
  assert.equal(units.size,9)
  const annex=w.buildings[22122]
  assert.deepEqual([annex.levels,annex.h,annex.roofShape],[2,6.36,"flat"])
  for(const b of units)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    let size=0
    for(const {pos} of g.batches.values()){
      assert.ok(pos.every(Number.isFinite),b.id)
      size+=pos.length
    }
    assert.ok(size>150&&size<192000,[b.id,detail,size])
    if(!detail)continue
    for(const d of doors.filter(d=>d.b===b)){
      const p=d.porch
      const t=d.tenants[0]
      if(!p&&!t?.draft62)continue
      const label=p?'ПОДЪЕЗД '+p.stairNo:t.name
      const matches=g.signs.filter(a=>a[0]?.toUpperCase()===label.toUpperCase())
      assert.equal(matches.length,1,label)
      const [,x,y,z,nx,nz,width,height]=matches[0]
      assert.ok([x,y,z,nx,nz,width,height].every(Number.isFinite))
      if(p)continue
      const away=(x-d.x)*d.nx+(z-d.z)*d.nz
      assert.ok(away>.1&&away<1.46&&nx*d.nx+nz*d.nz>.99,d.id)
      assert.ok(width>1&&height>.21&&y>1.3&&y<b.h,d.id)
    }
  }
})

test('Входная площадка и ступени проходимы по центру и у обеих кромок прохода',()=>{
  for(const d of shops.filter(d=>d.stairs)){
    const {count,depth,start,height}=d.stairs
    assert.ok(count>=2&&height/count<.16,d.id)
    for(const side of [-.35,0,.35]){
      let h=0
      for(let j=0;j<=count;j++){
        const along=j===count?start*.77:depth-(depth-start)*(j+.5)/count
        const x=d.x+d.nx*along-side*d.nz,z=d.z+d.nz*along+side*d.nx
        const y=w.floor(x,z,h)
        assert.ok(!w.blocked(x,z,.35,y),[d.id,along,side])
        assert.ok(Math.abs(y-height*Math.min(count,j+1)/count)<.002,[d.id,along,y])
        h=y
      }
    }
  }
  for(const d of shops.filter(d=>d.b.id===29655)){
    const t=d.tenants[0]
    const openAt=minutes=>venueHours(t,{day:3,minutes}).open
    if(t.name==='Вита Экспресс')assert.equal(openAt(1230),true)
    if(t.name==='Светофор')assert.equal(openAt(1230),false)
  }
})
