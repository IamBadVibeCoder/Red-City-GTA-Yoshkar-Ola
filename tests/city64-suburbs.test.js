import assert from 'node:assert/strict'
import test from 'node:test'
import {w,fixtures,walkers,stream,open,along,laneAt,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import {porchWidths64,suburbBends64,walkBends64} from '../src/geo/suburban-access64.js'
const {approachPath}=await import('../src/geo/walk.js')
const {canFit}=await import('../src/life/road-space.js')
const {insideCar}=await import('../src/life/math.js')
const {District,building}=await import('../src/render/buildings.js')

function walk(a,b,id,parking=[]){
  const n=Math.max(1,Math.ceil(dist(a,b)/.088))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    stream(p)
    const h=w.floor(p.x,p.z)
    assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82&&
      !parking.some(c=>insideCar(p,c,.435)),[id,p.x,p.z].join(' '))
  }
}

test('ГСБ, Пролетарская и ещё 9 домов. Торцы примыкающих дорог не заходят на ступени',async()=>{
  await walkers()
  const {stairs,rows}=streetEdges(w)
  assert.ok(stairs>=3609)
  for(const row of rows)assert.ok(row[2]>=.38,row.join(' '))
  const targets=[3640,3641,3642,9019,2964,9194,9195,7981,9034,9035,5686,5687,5688,8250,
    4997,4998,4999,8041,8042,7138,7136,9026,9027,3660,3659,9025,5899,5685,8249,8246]
  const houses=new Set()
  const byId=new Map(rows.map(q=>[q[0],q]))
  for(const id of targets){
    assert.ok(byId.has(id),id)
    const d=w.doors[id],q=approachPath(w,d)
    assert.ok(q?.road,id)
    houses.add(d.b.id)
    const parked=w.near(d.x,d.z,56,'parking').map(o=>({...o,variant:2,parked:true,uncrewed:true,speed:0}))
    // Flat shop markers sit on the wall. The player can stand on the
    // landing directly outside it, while dwelling IDs are on that landing.
    const start=d.porch?d:{x:d.x+d.nx*.45,z:d.z+d.nz*.45}
    const path=[start,...q.path]
    for(let i=1;i<path.length;i++){
      walk(path[i-1],path[i],id,parked)
      walk(path[i],path[i-1],id,parked)
    }
  }
  assert.equal(houses.size,11)
})

test('Ипподром. Два прохода между колоннами, балки над открытой галереей и сплошные крылья',async()=>{
  await walkers()
  const b=w.buildings[16939],park=b.hippodrome64
  assert.ok(park&&park===w.sites.hippodrome64)
  assert.equal(park.posts.length,7)
  const c=Math.cos(park.angle),s=Math.sin(park.angle)
  function point(u,d){return {x:park.x+u*c-d*s,z:park.z+u*s+d*c}}
  for(const part of park.posts){
    const {x,z}=point(part.u,part.d)
    assert.ok(w.blocked(x,z,.12)&&w.solid(x,1.3,z))
  }
  for(const u of [-12,11]){
    const p=point(u,-8)
    assert.ok(w.blocked(p.x,p.z,.12))
  }
  for(const u of [-1.987,.71]){
    const a=point(u,3),b=point(u,-13),p=point(u,-6)
    walk(a,b,'Ипподром')
    walk(b,a,'Ипподром')
    assert.equal(w.clearance(p.x,p.z),4.04)
    assert.ok(!w.solid(p.x,2.1,p.z)&&w.solid(p.x,5,p.z))
  }
  const p=point(0,8)
  assert.ok(w.courtSurface(p.x,p.z,.1))
  assert.equal(w.segments[60431].b,w.segments[60432].a)
  for(const detail of [true,false]){
    const g=new District(w)
    building(g,b,detail)
    for(const batch of [g.use('plain'),g.use('district')])assert.ok(batch.idx.length>40)
  }
})

test('ПМК, Советская, школа и переходы у галерей. Сохранены знаки и оба внешних подхода',async()=>{
  await walkers()
  for(const [id,x,z] of [[513,-5988.5,-465.9],[187,-5288.9,240.7]]){
    const p=w.stops[id]
    assert.equal(p.x,x)
    assert.equal(p.z,z)
    assert.ok(!w.blocked(x,z,.33))
  }
  const paths=new Set([60431,60432,73377,73386,...Object.keys(walkBends64).map(Number)])
  for(const [id,s] of Object.entries(w.sites.suburb64)){
    const a=w.segments[id]
    assert.ok(a.b!==s.a&&a.b.links.length===1&&s.a.links.length===1)
    assert.ok(w.blocked((a.b.x+s.a.x)*.5,(a.b.z+s.a.z)*.5,.25))
    paths.add(+id)
    paths.add(s.id)
  }
  for(const s of w.segments)if(walkBends64[s.walkOrigin])paths.add(s.id)
  for(const id of paths){
    const s=w.segments[id]
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s)&&!s.r.drive)
    walk(s.a,s.b,id)
    walk(s.b,s.a,id)
  }
})

test('От Знаменского до Руэма. Габариты фургона по центру и на обеих траекториях',()=>{
  const roads=new Set(Object.keys(porchWidths64).map(id=>w.segments[id]))
  for(const [,,,x,z] of suburbBends64){
    const p=w.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(p)
    for(const s of p.links)if(s.r.drive)roads.add(s)
  }
  for(const s of roads){
    const n=Math.ceil(s.len/.127),yaw=Math.atan2(s.dx,-s.dz)
    for(const dir of [-1,0,1]){
      const offset=dir?laneAt({world:w},s,dir):0
      for(let i=0;i<=n;i++){
        const p=along(s,s.len*i/n,offset)
        stream(p)
        assert.ok(canFit(w,{variant:2},p,yaw)&&!fixtures.at(p.x,p.z,1.05),s.id+' '+i)
      }
    }
  }
})

test('Узкие повороты. Доставка и легковая проезжают в одиночку и в потоке',()=>{
  const cases=[[24658,-1,75162],[24658,1,24685],[72410,-1,72409],[32424,-1,32423],
    [32535,1,32536],[32536,-1,32535],[27313,-1,10658],[28978,-1,28977],[31546,-1,31563],
    [40216,1,40217],[40217,1,40218],[32436,1,32426],[71538,1,71539],[71539,-1,71538]]
  for(const [id,dir,to] of cases){
    const s=w.segments[id],{x,z}=dir>0?s.b:s.a
    for(const kind of ['sedan','van'])for(const line of [false,true]){
      // On Pushkina a fixed 18 m run-up spawns the car just 13 cm
      // before the preceding 90-degree turn. Start on its straight.
      const distance=id===72410?26:18
      const result=replay([id,dir,to,x,z,'yard',kind],kind,line,id===24658,false,distance)
      assert.ok(result.initialFit&&result.ok&&result.stall<4,JSON.stringify(result))
    }
  }
})

test('174-С. Фонарь на внешнем краю поворота сохраняет прежний ключ состояния',async()=>{
  const {sweep}=await import('../tools/city41/access-transit.mjs')
  const {Fixtures}=await import('../src/destruction.js')
  const key='lamp_29921_-12523'
  const s=w.segments[6607],p=along(s,10,3.49)
  stream(p)
  assert.ok(dist(p,fixtures.objects.get(key))<.001)
  const restored=new Fixtures(w)
  restored.restore([[key,0]])
  restored.refresh(p)
  assert.equal(restored.objects.get(key)?.hp,0)
  for(const midibus of [true,false]){
    const report=sweep(w,[45,'174-С',key,61282,61293],{midibus,margin:.12})
    assert.ok(report.complete)
    assert.deepEqual(report.hits,[])
  }
})

test('Полевая 4 и ГСБ 38. При заполненной стоянке фургон разворачивается на боковой площадке',async()=>{
  const {slotKey}=await import('../src/life/bays.js')
  const {aisleAt,parkingPath,samplePath,lotClear}=await import('../src/life/parking-path.js')
  const cars=w.parking.map(c=>({...c,variant:2,speed:0,parked:true,uncrewed:true,hp:100}))
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  const keys=[2465444587,2183933619,792905434,2635336102,3489682164,1657014575,307662155,2140816308]
  for(const [i,key] of keys.entries()){
    const car=cars.find(c=>slotKey(c)===key),hit=aisleAt(w,car)
    assert.equal(hit?.s.id,i<2?31076:19651)
    const near=cars.filter(c=>c!==car&&dist(c,car)<19)
    assert.ok(near.length)
    stream(car)
    let choices=0
    for(const dir of [-1,1]){
      const route=parkingPath(car,hit,dir)
      if(!route)continue
      choices++
      const n=Math.ceil(route.length/.11)
      for(let j=0;j<=n;j++)
        assert.ok(lotClear(life,car,samplePath(route.path,j/n*route.length),near),String(key))
    }
    assert.equal(choices,i===1?2:1,key)
  }
})
