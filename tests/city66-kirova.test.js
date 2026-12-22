import test from 'node:test'
import assert from 'node:assert/strict'
import {w,walkers,stream,open,headroom,dist} from '../tools/city41/access-core.mjs'
const {edge}=await import('../src/geo/blocks.js')
const {approachPath}=await import('../src/geo/walk.js')
const {insideCar}=await import('../src/life/math.js')
const {businessHours}=await import('../src/geo/opening-hours.js')
const {updatedEntrance}=await import('../src/room-snapshot.js')
const {District,building}=await import('../src/render/buildings.js')

function walk(a,b){
  const n=Math.max(1,Math.ceil(dist(a,b)/.062))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    stream(p)
    const h=w.floor(p.x,p.z)
    assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82,[p.x,p.z].join(' '))
    for(const c of w.near(p.x,p.z,9,'parking'))
      assert.ok(!insideCar(p,{...c,variant:2},.42),[p.x,p.z].join(' '))
  }
}

test('Цветы 24 на Кирова, 14/1. Тот же арендатор и касса, отдельный действующий вход',async()=>{
  await walkers()
  const {door:d}=w.sites.kirova66,t=d.tenants[0]
  assert.equal(d.b.id,30551)
  assert.equal(t.addr,'улица Кирова, 14/1')
  assert.equal(t.name,'Цветы 24')
  assert.equal(t.type,'florist')
  assert.equal(t.savedTill,'2600.1|-9.4|Цветы 24')
  assert.equal(businessHours(t).rule,'24/7')
  assert.ok(w.pois.includes(t)&&w.near(t.x,t.z,1,'pois').includes(t))
  const old={id:877,x:2595.686,z:-16.923,name:t.name,type:t.type}
  const saved={location:{x:2594.7,z:-17.3},interior:old}
  const restored=updatedEntrance(w,saved)
  assert.equal(restored.interior.id,d.id)
  assert.ok(dist(d,restored.location)<1.17)
  const repair={...saved,interior:{...old,name:'Gigi',type:'electronics_repair'}}
  assert.equal(updatedEntrance(w,repair).interior.id,877)
  assert.ok(w.doors[877].tenants.some(q=>q.name==='Gigi'))
  const stale={...saved,interior:{...old,z:-11}}
  assert.equal(updatedEntrance(w,stale),stale)
  const path=approachPath(w,d)
  assert.ok(path?.road)
  const threshold=edge(d.b.p,2).point(9.02,.52)
  walk(threshold,restored.location)
  walk(restored.location,threshold)
})

test('Остановка «Микрорайон Восточный». Площадка, боковая стенка, скамья и открытый вход с тротуара',async()=>{
  await walkers()
  const {door:d,stop}=w.sites.kirova66
  assert.equal(w.stops[26],stop)
  assert.deepEqual([stop.x,stop.z],[2551.8,-22.9])
  const p=edge(d.b.p,2).point
  const path=[p(15.27,-1.62),p(15.27,1.12),p(9.02,1.12),p(9.02,.52)]
  for(let i=1;i<path.length;i++){
    walk(path[i-1],path[i]);walk(path[i],path[i-1])
  }
  assert.equal(w.clearance(path[0].x,path[0].z),2.576)
  for(const [u,z] of [[15.27,-2.716],[15.27,-3.22],[12.88,-1.2]]){
    const q=p(u,z)
    assert.ok(w.blocked(q.x,q.z,.16))
  }
  for(const detail of [true,false]){
    const g=new District(w)
    building(g,d.b,detail)
    assert.ok(g.signs.some(s=>s[0]==='ЦВЕТЫ'))
    assert.ok(g.signs.some(s=>s[0]==='24 часа'))
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})

test('Воинов-Интернационалистов, 20. Магнит с двумя входами и отдельный северный пункт выдачи',async()=>{
  const {directory}=await import('../src/geo/places.js')
  const {south,west,pickup}=w.sites.kirova66.hall
  assert.deepEqual([south.id,west.id,pickup.id],[876,877,878])
  assert.equal(west.alternate,south.id)
  assert.deepEqual(w.family66.map(t=>t.name),['Магнит Аптека','Отдел сухофруктов'])
  assert.equal(businessHours(w.family66[0]).rule,'09:00-21:00')
  assert.equal(businessHours(south.tenants[0]).rule,'08:00-23:00')
  assert.equal(west.tenants.length,4)
  for(const t of south.tenants)assert.ok(west.tenants.includes(t))
  const list=directory(w).filter(r=>r.b===south.b&&r.door)
  for(const t of [...south.tenants,...pickup.tenants]){
    const matches=list.filter(r=>r.label===t.name)
    assert.equal(matches.length,1,t.name)
    assert.equal(matches[0].door,pickup.tenants.includes(t)?pickup:south)
  }
  assert.equal(pickup.tenants[0].savedTill,'2638.8|17.7|Ozon')
  assert.ok(dist(pickup,edge(pickup.b.p,3).point(61.66))<.002)
  for(const d of [south,west,pickup])assert.ok(approachPath(w,d)?.road)
  for(const detail of [true,false]){
    const g=new District(w)
    building(g,south.b,detail)
    assert.ok(g.signs.some(s=>s[0]==='М  СЕМЕЙНЫЙ'))
    assert.ok(g.signs.some(s=>s[0]==='МАГНИТ АПТЕКА'))
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite))
  }
})

test('Оба пандуса и три лестницы. Безопасный подъём и спуск при занятых соседних местах',async()=>{
  await walkers()
  const {south,pickup,outgoing}=w.sites.kirova66.hall
  function both(p){
    for(let i=1;i<p.length;i++){
      walk(p[i-1],p[i])
      walk(p[i],p[i-1])
    }
  }
  for(const p of [south.stairs,pickup.stairs,outgoing]){
    both([p.at(0,p.depth+.85),p.at(0,.52)])
    assert.ok(p.count===2||p.count===3)
    const high=p.at(0,.6)
    assert.ok(Math.abs(w.floor(high.x,high.z)-p.height)<.01)
  }
  for(const d of [south,pickup]){
    const p=d.stairs,r=d.family66.ramp
    assert.equal(r.count,0)
    both([r.at(0,r.depth+.51),r.at(0,0),p.at(0,p.start*.5)])
    const mid=r.at(0,r.depth*.5)
    assert.ok(Math.abs(w.floor(mid.x,mid.z)-p.height*.5)<.01)
  }
})

test('Сохранения из Gigi, цветочного и Ozon открывают правильные кассы и выходы',async()=>{
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  const {World}=await import('../src/geo/index.js')
  const {readFileSync}=await import('node:fs')
  await warmRooms()
  const game=world=>new Run({world,mobile:false,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null})
  for(const [id,name,target]of [[877,'Gigi',877],[877,'Цветы 24',w.sites.kirova66.door.id],[878,'Ozon',878]]){
    const d=old.doors[id],g=game(old)
    g.load(true,{})
    g.minutes=872
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz})
    g.enter(d,d.tenants.find(t=>t.name===name))
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs)),now=game(w)
    now.load(true,saved)
    assert.equal(now.tenant?.name,name)
    assert.equal(now.door?.id,target)
    assert.equal(now.till,g.till)
    now.leave()
    assert.ok(dist(w.doors[target],now.player)<3.54)
    assert.equal(w.blocked(now.player.x,now.player.z,.36),false)
  }
})
