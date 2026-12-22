import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {approachPath,clearPath} from '../src/geo/walk.js'
import {directory,search,targetFor} from '../src/geo/places.js'
import {cranes,pondPath,victory} from '../src/geo/ruem.js'
import {forestTile} from '../src/geo/wood.js'
import {District,building} from '../src/render/buildings.js'
import {makeRoom} from '../src/indoors/index.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
const listings=[...w.salons,...w.village,...w.dairy]
const numbered=t=>w.buildings[t.building].doors.find(d=>d.tenants.includes(t))

test('Directory additions preserve each numbered entrance when the same map is reopened',()=>{
  const keys=[7480,7481,7482,1451,7483,7484,7485,7486,7487,7488,7489,7891,7891,1451,7490,7491,7492,7493,
    2129,7494,7495,7496,7497,2359,1318,7498,2444,1734,2048,2162,2452,1595,1167,7499]
  const again=new World(data)
  assert.deepEqual(listings.map(t=>numbered(t).id),keys)
  for(const [j,t] of listings.entries()){
    const d=w.doors[keys[j]],a=again.doors[d.id]
    const slot=d.tenants.indexOf(t)
    assert.equal(a.id,d.id)
    assert.equal(a.b.id,d.b.id)
    assert.equal(a.tenants[slot].name,t.name)
    assert.equal(a.tenants[slot].addr,t.addr)
    assert.ok(a!==d&&a.b!==d.b&&t!==a.tenants[slot])
    assert.equal(a.x,d.x)
    assert.equal(a.z,d.z)
  }
  assert.equal(w.dairy.length,21)
  assert.equal(new Set(w.dairy.map(t=>t.addr)).size,21)
  assert.equal(w.dairy.filter(t=>numbered(t).id<7490).length,11)
  assert.equal(w.doors[1845].tenants[0].name,'Сырная лавка')
  assert.equal(w.doors[2309].tenants[0].name,'Сернурский сырзавод')
})

test('Salon, education, research and cheese listings resolve to unobstructed approaches and working rooms',()=>{
  const rows=directory(w)
  for(const t of listings){
    const d=numbered(t)
    assert.ok(contains(t.x,t.z,d.b)&&t.estimated)
    const result=search(rows,t.name,d,64).find(a=>a.door===d)
    assert.ok(result,t.name+' '+t.addr)
    const target=targetFor(w,result,d)
    assert.ok(dist(target,d)<2.78)
    assert.ok(!w.blocked(target.x,target.z,.515))
    const {path}=approachPath(w,d)
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.369)))
    const room=makeRoom(d,t)
    if(t.source==='sernur')assert.equal(room.shop.category,'dairy')
    assert.ok(!room.blocked(room.start.x,room.start.z,.36))
    assert.ok(!room.blocked(room.exit.x,room.exit.z,.36))
    room.dispose()
  }
})

test('Pobedy street has separate church entries and eleven walkable sets of steps',()=>{
  assert.equal(w.doors[1855].b.id,10401)
  assert.equal(w.doors[1856].b.id,20426)
  assert.equal(w.doors[1855].tenants[0].building,10401)
  assert.equal(w.doors[1292].b,w.doors[7487].b)
  assert.ok(dist(w.doors[1292],{x:-8031,z:98})<.45)
  assert.ok(dist(w.doors[1057],{x:-8138,z:92})<.45)
  assert.equal(w.doors[7488].b,w.sites.ruemSchool70.wing)
  const stairs=w.doors.filter(d=>(d.b.ruem||d.b.school70)&&d.stairs)
  assert.equal(stairs.length,11)
  assert.deepEqual(stairs.filter(d=>d.b.id===23209).map(d=>d.suburb41.villageUnit),['ozon11','bulko'])
  for(const d of stairs){
    const s=d.stairs
    assert.ok(w.near(d.x,d.z,.7,'doors').includes(d))
    const path=approachPath(w,d).path
    assert.ok(path.every((q,i)=>!i||clearPath(w,path[i-1],q,.391)))
    let h=0
    for(let depth=s.depth+.236;depth>.61;depth-=.084){
      const {x,z}=s.at(0,depth),y=w.floor(x,z)
      assert.ok(y>=h&&y-h<.15)
      assert.ok(!w.blocked(x,z,.55))
      h=y
    }
    assert.equal(h,s.height)
    const p=s.at(0,1.74)
    assert.equal(w.floor(p.x,p.z),s.height)
    assert.ok(w.blocked(p.x,p.z,.61,0,true))
    assert.ok(!w.solid(p.x,1.919,p.z))
  }
})

test('The pond walk stays above the bank and the avenue passes below the elevated crossing',()=>{
  for(let i=1;i<pondPath.length;i++){
    const [x,z]=pondPath[i-1],[u,v]=pondPath[i]
    for(let j=0;j<=126;j++){
      const a=x+(u-x)*j/126,b=z+(v-z)*j/126
      assert.equal(w.floor(a,b),0)
      assert.ok(!w.blocked(a,b,.72))
    }
  }
  for(let u=2.178;u<207;u+=.273){
    const p=victory.at(u,15.78)
    assert.ok(!w.blocked(p.x,p.z,.74))
  }
  const p=victory.at(201.62,15.78)
  assert.equal(w.clearance(p.x,p.z,0),4.91)
  assert.ok(w.solid(p.x,5.04,p.z)&&!w.solid(p.x,3.8,p.z))
  assert.ok(w.structural(cranes.x,cranes.z,.496))
  const {lamps,trees,seats}=w.sites.ruem
  assert.ok(lamps.every(t=>w.sites.civicLamps.includes(t)&&w.blocked(t.x,t.z,.212)))
  assert.ok(seats.every(t=>w.blocked(t.x,t.z,.219)))
  for(const t of trees){
    assert.ok(!w.structural(t.x,t.z,.349))
    assert.ok(!w.retailWalk(t.x,t.z,.18))
    const tile=forestTile(w,Math.floor(t.x/128),Math.floor(t.z/128))
    assert.ok(tile.plants.includes(t))
    assert.equal(w.floor(t.x,t.z),0)
  }
})

test('Both levels of suburban geometry are finite and fit the local triangle budget',()=>{
  const group=w.buildings.filter(b=>b.ruem)
  assert.equal(group.length,13)
  for(const detail of [false,true]){
    let count=0
    const names=[]
    for(const b of group){
      const g=new District(w)
      building(g,b,detail)
      let n=0
      for(const batch of g.batches.values()){
        const geometry=batch.geometry()
        assert.ok(geometry.attributes.position.array.every(Number.isFinite))
        n+=geometry.index.count/3
        geometry.dispose()
      }
      assert.ok(n>90&&n<9050,b.ruem+' '+n)
      count+=n
      for(const a of g.signs)names.push(a[0])
    }
    assert.ok(count<(detail?51000:17000))
    if(detail)for(const label of ['Сернурский сырзавод','ПОЧТА РОССИИ','МАРИЙСКИЙ НИИСХ','СЕЛЬСКАЯ БИБЛИОТЕКА'])
      assert.equal(names.filter(n=>n===label).length,1)
  }
})

test('Two vehicles can meet on the unmarked link from Vasilieva to Nekrasova',()=>{
  const a=w.segments[59831],b=w.segments[59832]
  assert.equal(a.r,b.r)
  assert.equal(a.r.name,'улица Медведево')
  assert.equal(a.r.lanes,1)
  assert.ok(!a.r.oneway)
  for(const s of [a,b])for(let u=0;u<s.len;u+=.296){
    for(const lane of [-1.579,1.579]){
      const x=s.a.x+u*s.dx-lane*s.dz,z=s.a.z+u*s.dz+lane*s.dx
      assert.ok(Math.abs(lane)+1.29<s.r.width*.5)
      assert.ok(!w.structural(x,z,1.29,0,true))
    }
  }
})
