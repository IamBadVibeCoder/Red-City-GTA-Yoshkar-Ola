import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import survey from '../src/geo/stadium-blocks45.json' with {type:'json'}

// Load game modules after the traffic probe registers its Node loader.
const {Run}=await import('../src/run.js')
const {warmRooms}=await import('../src/venue-loader.js')
const {edge}=await import('../src/geo/blocks.js')
const {approachPath}=await import('../src/geo/walk.js')
const {directory}=await import('../src/geo/places.js')
const {insideCar}=await import('../src/life/math.js')
const {District,building}=await import('../src/render/buildings.js')
const {styleFor}=await import('../src/render/district.js')
const {stadiumFronts}=await import('../src/render/stadium-blocks45.js')

const entries=w.doors.filter(d=>d.porch?.suburb==='stadium45')

test('Дома у «Дружбы». 124 порога, 67 прежних индексов и сквозная нумерация по отдельным корпусам',()=>{
  let next=8375,old=0
  const keys=new Set(),places=new Set(directory(w).map(p=>p.door))
  assert.equal(survey.profiles.length,41)
  for(const [id,address,levels,count,doors,first=1] of survey.profiles){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,levels)
    assert.equal(b.suburbHome,'stadium45')
    assert.equal(b.porches.length,doors.length,address)
    for(const [j,[wall,u,key,n=count]] of doors.entries()){
      const d=w.doors[key??next++],p=d.porch,e=edge(b.p,wall)
      if(key!=null)old++
      assert.ok(!keys.has(d.id)&&places.has(d),d.id)
      keys.add(d.id)
      assert.equal(d.b,b)
      assert.equal(p.stairNo,j+first,d.id)
      assert.ok(dist(d,e.point(u,.956))<.001,d.id)
      assert.ok(d.nx*e.nx+d.nz*e.nz>.999,d.id)
      assert.ok(!b.doors.some(q=>d!==q&&dist(d,q)<1.9),d.id)
      assert.equal(w.steps(d.x,d.z)?.count,n,d.id)
    }
  }
  assert.equal(keys.size,entries.length)
  assert.equal(old,67)
  assert.equal(next,8432)
})

test('У каждого входа работает вход и выход с клавиатуры и через сенсорный интерфейс',async()=>{
  await warmRooms()
  for(const mobile of [false,true]){
    const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},
      sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,{})
    for(const d of entries){
      const {x,z}=d
      Object.assign(g.player,{x,z,speed:0,ground:w.floor(x,z)})
      assert.equal(g.interaction?.[2]?.id,d.id)
      g.action()
      assert.equal(g.door?.id,d.id)
      assert.ok(g.room?.home)
      g.leave()
      assert.ok(dist(g.player,d)<4,String(d.id))
    }
  }
})

test('Проходы от порогов к дорогам свободны при заполненных стоянках, края ступеней остаются во дворах',async()=>{
  await walkers()
  const lot=w.parking.filter(p=>p.x>-1500&&p.x<-435&&p.z>=-1280&&p.z<-200)
    .map(p=>({...p,variant:2,parked:true,uncrewed:true,speed:0}))
  let checks=0
  for(const d of entries){
    const q=approachPath(w,d),stair=w.steps(d.x,d.z)
    assert.ok(q?.road&&dist(q.path[0],d)<.04,String(d.id))
    assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.5),d.id)
    let a=d
    for(const b of q.path){
      const n=Math.max(2,Math.ceil(dist(a,b)/.09))
      for(let i=0;i<=n;i++){
        const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
        stream(p)
        assert.ok(open(p,w.floor(p.x,p.z)),d.id)
        assert.ok(!lot.some(c=>insideCar(p,c,.435)),d.id)
        checks++
      }
      a=b
    }
    for(const v of [0,stair.depth/2,stair.depth])for(const u of [-stair.half,0,stair.half]){
      const p=stair.at(u,v),hit=w.nearest(p.x,p.z,10,s=>s.r.drive)
      if(hit)assert.ok(hit.d>hit.s.r.width*.5+.28,[d.id,hit.s.id,p.x,p.z,hit.d].join(' '))
    }
  }
  assert.ok(checks>6500)
})

test('Проезд после поворота у стадиона. Тесный пешеходный проход между торцами и под лоджией',()=>{
  for(const lead of ['sedan','van'])for(const tail of [false,true]){
    const result=replay([83104,1,83105,-1053.7,-584.3,'junction'],lead,tail,true,true)
    assert.ok(result.ok&&result.initialFit&&result.stall<=4,JSON.stringify(result))
  }
  for(const id of [74888,19674]){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    for(let i=0;i<=100;i++){
      const p=along(s,s.len*i/100)
      stream(p)
      assert.ok(!fixtures.at(p.x,p.z,.379)&&!w.blocked(p.x,p.z,.379),[id,i].join(' '))
    }
  }
})

test('Свердлова, 32. Вокруг девятиэтажной башни крыша на высоте первого этажа и отдельные входы',()=>{
  const b=w.buildings[30188],[tower,wing]=b.volumes
  assert.equal(b.wingHeights,3.6)
  assert.equal(tower.h,28.5)
  assert.equal(wing.h,3.6)
  assert.equal(tower.levels,9)
  assert.equal(wing.levels,1)
  assert.deepEqual(tower.doors.map(d=>d.id),[2395,2399,7318])
  assert.deepEqual(wing.doors.map(d=>d.id),[2396,2397,2398])
  assert.equal(w.doors[7318].lobbyFloors,9)
  for(const [x,z,height] of [[-1177,-762,28.5],[-1182,-751,3.6],[-1201,-760,3.6]]){
    assert.ok(w.blocked(x,z,.35))
    for(const y of [2,3.55,3.7,12.42,28.45,28.61]){
      assert.equal(w.solid(x,y,z),y<=height)
      assert.equal(w.blocked(x,z,.03,0,false,y),y<=height)
    }
  }
})

test('Стены и арка на обоих уровнях детализации. Вывеска над аркой, надписи у двух общежитий',()=>{
  const labels=[]
  for(const [id] of survey.profiles)for(const detail of [false,true]){
    const b=w.buildings[id],g=new District(w)
    building(g,b,detail)
    for(const part of b.volumes||[b]){
      if(stadiumFronts[id])assert.equal(styleFor(part).med?.address,b.addr)
    }
    assert.ok(g.batches.get('district')?.pos.length>144,id)
    for(const batch of g.batches.values())assert.ok(batch.pos.every(Number.isFinite),id)
    if(detail)labels.push(...g.signs)
  }
  for(const text of ['ФОРСАЖ-К','ПИЦЦЕРИЯ','ОБЩЕЖИТИЕ № 2','ОБЩЕЖИТИЕ № 3'])
    assert.ok(labels.some(([t])=>text===t),text)
  assert.ok(labels.find(([t])=>t==='ФОРСАЖ-К')[2]>3.8)
})
