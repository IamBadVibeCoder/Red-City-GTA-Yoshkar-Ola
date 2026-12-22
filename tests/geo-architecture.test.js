import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {District,building} from '../src/render/buildings.js'
import {styleFor} from '../src/render/district.js'
import {tileUV} from '../src/render/district-textures.js'

const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))

test('Rural, industrial, panel and brick profiles generate separate material and roof types',()=>{
  const ids=[11551,11566,18024,25344,11317,781,30091,4902,4854,4846,780,1301]
  const sample=ids.map(i=>w.buildings[i])
  for(const type of ['garage','industrial','apartments','school','warehouse','house'])
    sample.push(w.buildings.find(b=>b.type===type))
  sample.push(w.buildings.find(b=>b.holes?.length))
  sample.push(w.buildings.find(b=>b.spans?.length&&!b.boulevard))
  sample.push(w.buildings.find(b=>b.structure==='panel'))
  const styles=sample.map(styleFor)
  assert.ok(styles.filter(p=>p.peak>1.2).length>=4)
  assert.ok(styles.some(p=>p.panel))
  assert.ok(styles.some(p=>p.garage))
  assert.ok(styles.some(p=>p.home))
  assert.ok(new Set(styles.map(p=>p.tint)).size>6)
  assert.ok(new Set(styles.map(p=>p.tile)).size>4)
  for(let i=0;i<100;i++)assert.ok(tileUV(i).every(a=>a>0&&a<1))
  const totals=[]
  for(const detail of [false,true]){
    const g=new District(w)
    for(const b of sample)building(g,b,detail)
    let triangles=0
    for(const batch of g.batches.values()){
      for(const field of ['pos','tex','rgb'])assert.ok(batch[field].every(Number.isFinite))
      assert.ok(batch.idx.every(i=>i>=0&&i*3<batch.pos.length))
      triangles+=batch.idx.length/3
    }
    assert.ok(g.batches.get('district').pos.length)
    totals.push(triangles)
  }
  assert.ok(totals[1]>totals[0]*2)
})

test('All entrances have a clear approach from a path, sidewalk or driveway',async()=>{
  const {approachPath,clearPath}=await import('../src/geo/walk.js')
  let turns=0
  for(const d of w.doors){
    const q=approachPath(w,d)
    assert.ok(q?.road,'No path to door '+d.id)
    const p=q.path[0]
    assert.equal(w.blocked(p.x,p.z,.369),false,'Blocked landing '+d.id)
    for(let i=1;i<q.path.length;i++)
      assert.ok(clearPath(w,q.path[i-1],q.path[i],.369),'Blocked approach to door '+d.id)
    const t=q.path.at(-1),s=q.road
    const dist=Math.max(0,Math.min(s.len,(t.x-s.a.x)*s.dx+(t.z-s.a.z)*s.dz))
    assert.ok(Math.hypot(s.a.x+dist*s.dx-t.x,s.a.z+dist*s.dz-t.z)<s.r.width*.5+1.1,'Path ends short of street for '+d.id)
    if(q.path.length>2)turns++
  }
  assert.ok(turns>100)
  assert.ok(w.doors.length>=7428)
  const estimated=w.doors.filter(d=>d.porch?.estimated)
  assert.ok(new Set(estimated.map(d=>d.b)).size>1900)
  assert.ok(estimated.every(d=>!d.porch.ref))
})

test('Parking rows allow each van to manoeuvre without overlapping adjacent bays',async()=>{
  const {canFit,collision}=await import('../src/life/traffic.js')
  const {parking}=await import('../src/render/parking.js')
  assert.ok(w.parking.length>7700)
  assert.ok(w.near(2378,532,125,'parking').length>=150)
  for(const p of w.parking){
    const c={...p,variant:2}
    for(const q of w.near(p.x,p.z,6,'parking')){
      if(q!==p)assert.ok(!collision(c,p,p.yaw,{...q,variant:2}))
    }
    const road=w.nearest(p.x,p.z,10)
    if(road)assert.ok(road.d>road.s.r.width*.5+1.59)
    for(let d=0;d<5.7;d+=.56){
      const pos={x:p.x+d*Math.sin(p.yaw),z:p.z-d*Math.cos(p.yaw)}
      assert.ok(canFit(w,c,pos,p.yaw))
    }
  }
  const g=new District(w)
  parking(g,2378,532,()=>true,true)
  const lines=g.batches.get('stripes')
  assert.ok(lines.pos.length>200)
  assert.ok(lines.pos.every(Number.isFinite))
  assert.ok(w.sites.parkingLights.length>=20)
  assert.ok(g.batches.get('plain').pos.every(Number.isFinite))
})

test('Custom retail frontages use mapped walls, floor heights and canonical tenant links',()=>{
  const centers=w.buildings.filter(b=>b.retailCentre)
  assert.equal(centers.length,8)
  const aliases=w.doors.filter(d=>d.retailEntry&&d.b.retailCentre)
  assert.equal(aliases.length,11)
  assert.equal(aliases.filter(d=>d.retailEntry.p.estimated).length,3)
  for(const d of aliases){
    const {tenant,door,p}=d.retailEntry
    assert.equal(d.theme,'mall')
    assert.ok(d.extra&&d.label)
    assert.equal(d.tenants.length,0)
    assert.ok(door.tenants.includes(tenant))
    assert.equal(d.b,door.b)
    assert.ok(Math.hypot(d.x-p.x,d.z-p.z)<1)
  }
  for(const b of centers){
    assert.ok(b.shopWalks.length>1)
    for(const s of b.shopWalks){
      const x=(s.a.x+s.b.x)/2,z=(s.a.z+s.b.z)/2
      assert.ok(w.retailWalk(x,z))
    }
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.has('retail'))
      assert.ok(g.batches.has('paving'))
      assert.ok(g.batches.has('plain'))
      if(detail)assert.ok(g.signs.length>=1)
      for(const [text,x,y,z,nx,nz,W,H] of g.signs){
        assert.ok(text&&W>0&&H>0&&Number.isFinite(x+y+z+nx+nz))
      }
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.length)
        for(const field of ['pos','tex','rgb'])assert.ok(batch[field].every(Number.isFinite))
        assert.ok(batch.idx.every(i=>i>=0&&i*3<batch.pos.length))
      }
    }
  }
})

test('Tree and shrub centres stay clear of all car bays, aisles and paved shopfronts',async t=>{
  const {vegetation}=await import('../src/render/planting.js')
  const tiles=new Set([...w.layers.carAccess.bins.keys(),...w.layers.frontage.bins.keys()])
  let trees=0,scrub=0
  for(const key of tiles){
    const i=Math.round(key/65536),j=key-i*65536,x=(i+.5)*128,z=(j+.5)*128
    const within=(a,b)=>Math.floor(a/128)===i&&Math.floor(b/128)===j
    const g=new District(w)
    vegetation(g,x,z,within,true,2)
    for(const [n,stride] of [['leaves',36],['shrubs',24]]){
      const p=g.batches.get(n)?.pos
      if(!p)continue
      for(let f=0;f<p.length;f+=stride){
        const x=(p[f]+p[f+3])*.5,z=(p[f+2]+p[f+5])*.5
        assert.ok(!w.parkingLane(x,z)&&!w.retailWalk(x,z),n+' '+x+','+z)
        if(n==='leaves')trees++
        else scrub++
      }
    }
  }
  t.diagnostic(JSON.stringify({tiles:tiles.size,trees,scrub}))
  assert.ok(trees>1000&&scrub>1000)
})

test('Bus terminal uses all ten numbered shelters and the fuel retailer has its own site',()=>{
  const terminal=w.sites.coach
  const stands=w.sites.coachStands
  assert.deepEqual(stands.map(s=>s.ref),[1,2,3,4,5,6,7,8,9,10])
  const ticket=w.doors[2052],forecourt=w.doors[2053],side=w.doors[2054],front=w.doors[7438]
  assert.equal(terminal,ticket.b)
  assert.equal(terminal,side.b)
  assert.equal(terminal,front.b)
  assert.equal(front.retailEntry.door,side)
  assert.ok(front.retailEntry.tenant.type==='bus_station')
  assert.equal(forecourt.tenants[0].name,'Татнефть')
  assert.notEqual(forecourt.b,terminal)
  assert.ok(Math.hypot(forecourt.x-2538,forecourt.z-1075.1)<8)
  assert.ok(w.near(forecourt.x,forecourt.z,4,'doors').includes(forecourt))
  for(const s of stands){
    assert.ok(w.clearance(s.x,s.z,.3)>2)
    assert.ok(w.clearance(s.x,s.z,.3)<2.57)
    assert.ok(!w.blocked(s.x-.51*Math.sin(s.angle),s.z+.51*Math.cos(s.angle),.37))
    assert.ok(w.blocked(s.x+.81*Math.sin(s.angle),s.z-.81*Math.cos(s.angle),.37))
  }
  // Passenger route from the waiting room past every boarding point.
  const a={x:2533.89,z:1002.08},b={x:2593.8,z:1022.95}
  for(let i=0;i<240;i++)
    assert.ok(!w.blocked(a.x+(b.x-a.x)*i/240,a.z+(b.z-a.z)*i/240,.57))
  const gift=w.doors[2390]
  assert.ok(gift.tenants[0].name==='Марийские сувениры')
  assert.ok(Math.hypot(gift.x+562.3,gift.z-1285.15)<.3)
  assert.ok(gift.nx<-.8&&gift.nz>.58)
  for(const detail of [false,true]){
    const g=new District(w)
    for(const b of [terminal,forecourt.b,gift.b])building(g,b,detail)
    for(const batch of g.batches.values()){
      for(const field of ['pos','tex','rgb'])assert.ok(batch[field].every(Number.isFinite))
      assert.ok(batch.idx.every(i=>i>=0&&i*3<batch.pos.length))
    }
    assert.ok(g.batches.get('walkGlass').pos.length)
  }
})

test('Forum uses the curved entrance and its ten units connect to the visible shops',async()=>{
  const {makeRoom}=await import('../src/indoors/index.js')
  const d=w.doors[622]
  assert.equal(d.b.retailCentre,'forum')
  assert.ok(Math.hypot(d.x-401.6,d.z-597.95)<.02)
  assert.ok(d.nx<-.91&&d.nz<-.35)
  const r=makeRoom(d,d.tenants[0])
  try{
    assert.equal(r.profile.family,'forum')
    assert.ok(r.width*r.depth<r.footprint)
    const kiosks=r.portals.filter(p=>!p.tenant),units=r.portals.filter(p=>p.tenant)
    assert.equal(kiosks.length,2)
    assert.equal(units.length,10)
    assert.deepEqual(new Set(units.map(p=>p.tenant)),new Set(d.tenants.slice(1)))
    for(const p of units){
      assert.ok(r.directory.some(q=>q.tenant===p.tenant&&q.door===p.door))
      for(let i=0;i<=12;i++)assert.equal(r.blocked(p.x*i/12,p.z,.426),false)
      assert.ok(Math.abs(p.x)>p.r)
    }
    const a=units.find(p=>p.tenant.name==='МТС'),b=units.find(p=>p.tenant.name==='Slavia')
    assert.ok(a.x<0&&b.x>0&&a.z===b.z)
    assert.equal(a.z,Math.max(...units.map(p=>p.z)))
    let triangles=0
    for(const item of r.scene.children)if(item.isInstancedMesh)
      triangles+=item.count*(item.geometry.index?.count||item.geometry.attributes.position.count)/3
    assert.ok(triangles<40000)
  }finally{r.dispose()}
  assert.equal(r.scene.children.length,0)
})

test('Seventeen mission exteriors retain signs, collision-free doors and both distances',()=>{
  const keys=['bakery','pharmacy','spares','coach','crepe','kiosk','wheels','collect',
    'service','magnit','post','flowers','parcel','bridal','pod','books','garden']
  for(const [i,id] of [2013,1382,676,2052,1764,2390,1876,1209,739,2149,1853,1465,1185,860,969,440,1541].entries()){
    const d=w.doors[id],b=d.b
    assert.equal(b.showcase?.key||b.branch,keys[i])
    assert.equal(b.showcase?.d||d,d)
    assert.ok(!w.blocked(d.x+.892*d.nx,d.z+.892*d.nz,.365))
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,b,detail)
      assert.ok(g.batches.get('plain')?.pos.length>0,keys[i])
      if(detail)assert.ok(g.signs.length,keys[i])
      for(const [text,x,y,z,nx,nz,W,H] of g.signs){
        assert.ok(text&&W>0&&H>0&&Number.isFinite(x+y+z+nx+nz),keys[i])
      }
      for(const batch of g.batches.values()){
        for(const field of ['pos','tex','rgb'])assert.ok(batch[field].every(Number.isFinite),keys[i])
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length),keys[i])
      }
    }
  }
})

test('Low pharmacy steps carry walkers, keep vehicles out and allow a clear view over the rail',()=>{
  const d=w.doors[1382],step=w.steps(d.x+.45*d.nx,d.z+.45*d.nz)
  assert.equal(step?.porch,d)
  let previous=0
  for(let i=20;i>=5;i--){
    const {x,z}=step.at(0,i*.1),y=w.floor(x,z)
    assert.ok(y>=previous&&y-previous<.11)
    assert.ok(!w.blocked(x,z,.369,y))
    if(y>0)assert.ok(w.blocked(x,z,.369,0,true))
    previous=y
  }
  assert.equal(previous,.394)
  const {x,z}=step.at(-.882,.929)
  assert.ok(w.solid(x,.67,z))
  assert.ok(!w.solid(x,1.31,z))
})

test('Two staircases on Eshkinina and the three updated facades render from the same world data as their doors',()=>{
  for(const id of [7466,7468]){
    const d=w.doors[id]
    assert.equal(d.landing.porch,d)
    assert.equal(d.exitLabel,id===7466?'На улицу Эшкинина':'На набережную')
    let previous=0
    for(let i=23;i>=5;i--){
      const x=d.x+i*.1*d.nx,z=d.z+i*.1*d.nz
      const level=w.floor(x,z)
      assert.ok(level>=previous&&level-previous<.13)
      assert.ok(!w.blocked(x,z,.39,level))
      if(level>0)assert.ok(w.blocked(x,z,.84,0,true))
      previous=level
    }
    assert.equal(previous,.423)
    for(const sign of [-1,1]){
      const {x,z}=d.landing.at(sign*d.landing.half,.903)
      assert.ok(w.solid(x,.81,z))
      assert.ok(!w.solid(x,1.31,z))
    }
  }
  for(const [id,key] of [[455,'library'],[2208,'corner'],[7466,'alpha']]){
    const d=w.doors[id]
    assert.equal(d.b.showcase.key,key)
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,d.b,detail)
      assert.ok(g.signs.some(a=>a[0].includes(d.tenants[0].name)))
      for(const b of g.batches.values()){
        assert.ok(b.pos.every(Number.isFinite)&&b.tex.every(Number.isFinite))
        assert.ok(b.idx.every(i=>i>=0&&i*3<b.pos.length))
      }
    }
  }
})
