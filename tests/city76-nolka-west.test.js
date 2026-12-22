import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,dist,open,headroom} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import garden from '../src/geo/nolka-west-gardens76.json' with {type:'json'}

// Load the road model after access-core has installed the test junction chooser.
const {tyreSurface}=await import('../src/geo/tyre-surface.js')
const {lotClear,laneAt,aisleAt,parkingPath,samplePath}=await import('../src/life/parking-path.js')
const {approachPath}=await import('../src/geo/walk.js')
const {venueHours}=await import('../src/geo/opening-hours.js')
const {edge}=await import('../src/geo/blocks.js')
const {roofAt}=await import('../src/geo/climb-geometry.js')
const {Run}=await import('../src/run.js')
const {warmRooms}=await import('../src/venue-loader.js')
const {forestTile}=await import('../src/geo/wood.js')
const {styleFor}=await import('../src/render/district.js')
const {District}=await import('../src/render/buildings.js')
const {gradedBuilding}=await import('../src/render/grade-buildings.js')

await walkers()
await warmRooms()

const site=w.sites.nolkaWest76
const full=w.parking.filter(c=>c.x>0&&c.x<369&&c.z>4120&&c.z<4640)
  .map(c=>({...c,variant:2,parked:true,uncrewed:true,speed:0}))
const life={world:w,cars:full,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}

test('В западной Нольке исправлены назначения и крыши без переноса жилых адресов',()=>{
  const keys=[
    [19235,'1',1,'industrial'],[5569,'1 к1',1,'warehouse'],[5591,'1А',1,'house'],
    [5610,'4',1,'industrial'],[5603,'4А',1,'garages'],[5611,'6',2,'industrial'],
    [5593,'6 к1',1,'warehouse'],[5594,'25А',1,'house']
  ]
  for(const [id,no,levels,type]of keys){
    const b=w.buildings[id],p=styleFor(b)
    assert.equal(b.addr,'улица Нолька, '+no)
    assert.equal(b.type,type)
    assert.equal(b.levels,levels)
    assert.equal(p.home,type==='house')
    assert.equal(p.factory,type!=='house')
    assert.equal(p.peak,b.cottageRise??b.roofHeight)
  }
  assert.equal(w.buildings[5591].plot.edge,2)
  assert.equal(w.buildings[5594].plot.edge,3)
  assert.deepEqual(w.buildings[5600].doors.map(d=>d.porch.stairNo),[1,2])
  const shed=site.shed
  assert.equal(w.buildings[shed.id],shed)
  assert.equal(shed.type,'hangar')
  for(const s of [.1,.5,.9]){
    const e=edge(shed.p,1),p=e.point(s*e.length,-4.43)
    assert.ok(w.blocked(p.x,p.z,.12))
    assert.ok(w.near(p.x,p.z,1,'buildings').includes(shed))
  }
})

test('У ворот двух домов и завода сохраняется свободный пешеходный проход',()=>{
  assert.equal(site.walls.length,37)
  for(const p of site.walls){
    stream(p)
    assert.equal(fixtures.at(p.x,p.z,.067)?.kind,'picket',[p.x,p.z])
    assert.ok(!w.structural(p.x,p.z,.15))
    const r=w.nearest(p.x,p.z,12,s=>s.r.drive)
    if(r)assert.ok(r.d>r.s.r.width*.5+1.67)
  }
  for(const [id,i,u,depth] of [[5591,2,6.222,4.139],[5594,3,7.701,8.294],[5611,7,12.373,21.11]]){
    const e=edge(w.buildings[id].p,i)
    stream(e.point(u,depth))
    for(let d=1.49;d<=depth+1.12;d+=.124)assert.ok(open(e.point(u,d)),[id,d])
  }
})

test('ПВЗ на Нольке, 47 сохраняет номер двери и работает ежедневно с 8 до 20',()=>{
  const d=w.doors[1725]
  assert.equal(d.b.id,18997)
  assert.equal(d.tenants[0].name,'Ozon')
  assert.ok(approachPath(w,d)?.path.length>=2)
  for(let day=1;day<=7;day++){
    for(const [minutes,expected]of [[479,false],[480,true],[1199,true],[1200,false]]){
      const t=venueHours(d.tenants[0],{day,minutes})
      assert.ok(t.listed)
      assert.equal(t.open,expected)
    }
  }
})

test('У пилорамы и бетонного цеха проходят обе полосы движения фургона',t=>{
  for(const [node,ids]of [[77704,[89382,89383]],[77705,[89383,89384]],
    [45207,[47676,47677]],[45208,[47677,47678]]]){
    assert.deepEqual(w.nodes[node].links.map(s=>s.id),ids)
  }
  let checked=0
  for(const id of [11629,11630,11643,11648,89382,89383,89384,89385,47675,47676,47677,47678]){
    const s=w.segments[id],near=full.filter(c=>dist(c,s.a)<s.len+9)
    for(const dir of [-1,1])for(let n=0;n<=Math.ceil(s.len/.13);n++){
      const p=laneAt(s,Math.min(s.len,n*.13),dir)
      stream(p)
      assert.ok(lotClear(life,{variant:2},p,near),[id,n,dir])
      checked++
    }
  }
  for(const dir of [-1,1])assert.ok(headroom(laneAt(w.segments[11630],5.52,dir))>5.1)
  t.diagnostic(JSON.stringify({checked}))
})

test('Фургон и легковая проезжают повороты в обоих направлениях по одному и в колонне',()=>{
  let count=0
  for(const a of [89382,89383,89384,47675,47676,47677]){
    for(const dir of [1,-1]){
      const [id,to]=dir>0?[a,a+1]:[a+1,a],s=w.segments[id],p=dir>0?s.b:s.a
      for(const type of ['van','sedan'])for(const queue of [true,false]){
        const q=replay([id,dir,to,p.x,p.z,'yard',type],type,queue)
        assert.ok(q.ok,[id,dir,to,type,queue,q.stall])
        count++
      }
    }
  }
  assert.equal(count,48)
})

test('Все три места на щебне позволяют повернуть к цеху и к улице при полной стоянке',t=>{
  const slots=w.parking.slice(site.first,site.first+3)
  assert.deepEqual(site.groups,[{id:47676,n:3}])
  const all=full.filter(c=>slots.some(slot=>dist(slot,c)<.01))
  assert.equal(all.length,3)
  let poses=0
  for(const c of all){
    const hit=aisleAt(w,c)
    assert.equal(hit?.s.id,47676)
    assert.equal(tyreSurface(w,c.x,c.z),'gravel')
    assert.equal(w.courtSurface(c.x,c.z),'grit')
    const near=full.filter(q=>q!==c&&dist(c,q)<19)
    stream(c)
    for(const dir of [-1,1]){
      const route=parkingPath(c,hit,dir)
      assert.ok(route)
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++){
        const point=samplePath(route.path,j/n*route.length)
        assert.ok(lotClear(life,c,point,near),[hit.s.id,dir,j])
        poses++
      }
    }
  }
  assert.ok(poses>570)
  t.diagnostic(JSON.stringify({poses}))
})

test('Цеха и дома на обоих уровнях детализации имеют конечные координаты и крыши',()=>{
  for(const id of [19235,5569,5610,5603,19233,5611,5593,5601,5609,5591,5594,site.shed.id])
    for(const detail of [true,false]){
      const b=w.buildings[id],g=new District(w)
      gradedBuilding(g,b,detail)
      let triangles=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
        triangles+=batch.idx.length/3
      }
      assert.ok(triangles>38&&triangles<30000,[id,detail,triangles])
      assert.ok(!g.batches.get('workshop')?.count)
    }
})

test('Ранее сохранённое положение на высокой крыше не оставляет персонажа в воздухе',()=>{
  for(const [id,i]of [[19235,8],[5611,7],[5594,3],[5610,3]]){
    const b=w.buildings[id],e=edge(b.p,i),u=e.length*.5
    const location={...e.point(u,-1.842),ground:9.908},below={...e.point(u,2.053),ground:0}
    assert.ok(w.blocked(location.x,location.z,.1))
    if(b.roofHeight||b.cottageRise)assert.equal(roofAt(life,location.x,location.z),null)
    const g=new Run({world:w,mobile:false,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{explore:{location,high:{id:'roof_'+id,below}}})
    const p=g.player
    assert.ok(!p.support&&p.ground<.4,id)
    assert.ok(!w.blocked(p.x,p.z,.37,p.ground),id)
    const safe=w.safe(location.x,location.z,.39)
    assert.ok(dist(p,safe)<.01&&dist(p,below)<2.1,id)
    stream(p)
    assert.ok(open(p),id)
  }
})

test('Берёзы, липы и кусты в палисадниках обходят проезд и ворота',()=>{
  assert.equal(garden.tall.length,28)
  for(const [id,x,z,h,kind] of garden.tall){
    const tile=forestTile(w,Math.floor(x/128),Math.floor(z/128))
    const p=(h>0?tile.plants:tile.gardens).find(q=>q.x===x&&q.z===z&&q.site==='planted')
    assert.equal(p?.kind,kind,[id,x,z])
    assert.equal(w.courtSurface(x,z,.64),null,[id,x,z])
  }
})
