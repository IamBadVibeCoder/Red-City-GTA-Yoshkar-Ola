import {test} from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,open,stream,site,tiled,dist,headroom,along} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import cases from '../tools/city41/access-cases.json' with {type:'json'}
import fit from '../src/geo/access41-lanes.json' with {type:'json'}
import access from '../src/geo/access41.json' with {type:'json'}
const {approachPath}=await import('../src/geo/walk.js')
const {exitPoint}=await import('../src/life/alarm.js')
const {overpasses,gradeContact}=await import('../src/geo/rail-heights.js')
const {makeCar,canFit}=await import('../src/life/traffic.js')
const {roadPose}=await import('../src/vehicles/deck.js')
const life={world:w,cars:[],people:[],random:()=>.49,hooks:{fixture:(...p)=>fixtures.at(...p)}}
test('Обходы вокруг заборов, столбов и деревьев проверяются на открытом участке и у стены',async()=>{
  await walkers()
  assert.equal(access.source,w.sourceSha256)
  const doors=w.doors.filter(d=>access.walk[d.id]||[2316,2317,7534,7621].includes(d.id)||
    d.b.addr==='бульвар Ураева, 4'||[448,465,466,6344,29040,12656].includes(d.b.id)).sort(tiled)
  assert.ok(doors.length>85)
  for(const d of doors){
    const row=access.walk[d.id],q=approachPath(w,d),key=d.id+' '+d.b.addr
    assert.ok(q,key)
    assert.ok(!q.road.indoor,key)
    if(row){
      assert.ok(Math.abs(row[0]-d.x)<.00051&&Math.abs(row[1]-d.z)<.00051,key)
      assert.equal(q.road.id,row[2],key)
      assert.equal(q.path.length,(row.length-4)/2,key)
    }
    const a=q.path[0],b=q.path.at(-1),s=q.road
    assert.ok(dist(d,a)<2.87,key)
    if(d.stairs)assert.ok(Math.abs(w.floor(a.x,a.z)-d.stairs.height)<.3,key)
    const t=Math.max(0,Math.min(s.len,(b.x-s.a.x)*s.dx+(b.z-s.a.z)*s.dz))
    const path=[...q.path,along(s,t)]
    for(let i=0;i<2;i++){
      let y=w.floor(path[0].x,path[0].z)
      for(let j=1;j<path.length;j++){
        const p=path[j-1],r=path[j],n=Math.max(1,Math.ceil(dist(p,r)/.14))
        for(let k=0;k<=n;k++){
          const v={x:p.x+(r.x-p.x)*k/n,z:p.z+(r.z-p.z)*k/n}
          stream(v)
          assert.ok(open(v,y)&&headroom(v,y)>1.85,key+' '+JSON.stringify(site(v)))
          y=w.floor(v.x,v.z,y)
        }
      }
      path.reverse()
    }
    stream(d)
    const dest=w.safe(d.x+1.74*d.nx,d.z+1.74*d.nz)
    const out=exitPoint(life,dest,d)
    assert.ok(open(out,w.floor(out.x,out.z,d.stairs?.height||0)),key)
  }
})

test('Внутренние ряды магазинов не выходят на карту улиц, наружные тротуары и входы остаются',async()=>{
  const {walkable}=await import('../src/life/people.js')
  const {rideable}=await import('../src/life/scooter-map.js')
  const {contains}=await import('../src/geo/index.js')
  const indoor=w.segments.filter(s=>s.indoor)
  assert.equal(indoor.length,138)
  assert.equal(w.indoorLinks.size,40)
  for(const s of indoor){
    const p=along(s,s.len/2)
    assert.ok(contains(p.x,p.z,w.buildings[s.indoor]),s.id)
    assert.ok(!walkable(s)&&!rideable(s)&&!s.r.drive)
    assert.ok(!s.a.links.includes(s)&&!s.b.links.includes(s))
    assert.ok(!w.layers.segments.at(p.x,p.z).includes(s))
    const n=Math.max(2,Math.ceil(s.len/.21))
    for(let i=0;i<=n;i++){
      const q=along(s,i*s.len/n)
      assert.ok(w.blocked(q.x,q.z,.33),s.id)
    }
  }
  for(const id of [21242,21244,89531,89533,61688,61693,61695,61736,61729,61684,61682,61683,61840,73386,73377,28105,73584,63758,63767,77867,77878,77883,70769,69736]){
    const s=w.segments[id],p=along(s,s.len/2)
    assert.ok(!s.indoor&&walkable(s),id)
    assert.ok(s.a.links.includes(s)&&s.b.links.includes(s))
    assert.ok(w.layers.segments.at(p.x,p.z).includes(s),id)
  }
})

test('Узкий проезд под путепроводом сохраняет этаж при любом угле руля',()=>{
  const q={x:-1102.6,z:738.396,ground:0,variant:0,yaw:-1.525}
  for(const yaw of [-1.196,-1.525,-1.196]){
    q.yaw=yaw
    roadPose(w,q)
    assert.equal(q.ground,0)
    assert.ok(canFit(w,q,q,yaw))
  }
  for(const b of overpasses){
    const heading=Math.atan2(b.c,-b.s)
    const mid=b.at(0,b.offset(0))
    assert.equal(w.roadDeck(mid.x,mid.z,undefined,heading),b)
    assert.equal(w.roadDeck(mid.x,mid.z,undefined,heading+Math.PI*.5),null)
    for(let i=0;i<16;i++){
      const c={...mid,variant:0,ground:0,yaw:heading+i*Math.PI/8}
      roadPose(w,c)
      assert.equal(c.ground,0)
      assert.ok(!gradeContact(w,c.x,c.z,.9,0,c.yaw))
    }
    for(const dir of [1,-1]){
      const car={variant:0,ground:0,yaw:heading+dir*Math.PI/2}
      for(let i=-38;i<=38;i++){
        Object.assign(car,b.at(0,b.offset(0)+dir*i*.375))
        roadPose(w,car)
        assert.equal(car.ground,0,b.id)
      }
    }
  }
})

test('На каждом путепроводе машина плавно поднимается, проезжает верхом и спускается в обе стороны',()=>{
  for(const b of overpasses){
    const heading=Math.atan2(b.c,-b.s)
    const lane=w.segments.find(s=>s.r.viaduct===b.id&&s.r.drive&&
      b.t(s.a.x,s.a.z)*b.t(s.b.x,s.b.z)<=0)
    assert.ok(lane,b.id)
    const a=b.t(lane.a.x,lane.a.z),z=b.t(lane.b.x,lane.b.z)
    const spawned=makeCar(life,lane,lane.len*a/(a-z),1,0)
    assert.ok(spawned.ground>5.3,b.id)
    for(const dir of [-1,1]){
      const car={variant:0,ground:0,yaw:heading+(dir<0?Math.PI:0)}
      let peak=0
      for(let i=b.start-5;i<=b.end+5;i+=.17){
        const t=dir>0?i:b.end+b.start-i
        Object.assign(car,b.at(t,b.offset(t)))
        const previous=car.ground
        roadPose(w,car)
        assert.ok(Math.abs(previous-car.ground)<.17,b.id+' '+t)
        peak=Math.max(peak,car.ground)
      }
      assert.ok(peak>5.3,b.id)
      assert.ok(car.ground<.03,b.id)
    }
  }
})

test('На 100 проблемных участках штатный водитель проводит автомобиль мимо стен и ограждений',()=>{
  assert.equal(fit.source,w.sourceSha256)
  assert.equal(cases.length,100)
  for(const row of cases){
    const result=replay(row)
    assert.ok(result.initialFit&&result.ok,JSON.stringify(result))
  }
})

test('Фургон и следующие за ним машины проходят тесные повороты и въезды на Павленко',()=>{
  const routes=cases.filter(([id,dir,to])=>fit.turns[id]?.[to]||
    [43508,45447,41688,40648,8972].includes(id))
  for(const [id,dir,to] of [[9487,-1,19915],[23944,1,9480],[9481,-1,23944],[23944,-1,88731],[9486,1,19915]]){
    const p=dir>0?w.segments[id].b:w.segments[id].a
    routes.push([id,dir,to,p.x,p.z,'yard','van'])
  }
  for(const row of routes){
    for(const convoy of [false,true]){
      const r=replay(row,'van',convoy)
      assert.ok(r.initialFit&&r.ok,JSON.stringify(r))
    }
  }
})

test('Рябинина, 8 у стадиона. Поворот у гаража и короткий участок до следующего перекрёстка',()=>{
  assert.equal(fit.turns[83734]?.[83716],2.7)
  for(const [id,to] of [[83734,83716],[83716,83717]]){
    const {x,z}=w.segments[id].b
    for(const kind of ['sedan','van'])for(const convoy of [false,true]){
      const r=replay([id,1,to,x,z,'junction'],kind,convoy)
      assert.deepEqual(r.path.slice(0,3),[83734,83716,83717])
      assert.ok(r.initialFit&&r.ok&&r.stall<=4,JSON.stringify(r))
    }
  }
})
