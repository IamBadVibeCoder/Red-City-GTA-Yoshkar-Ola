import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import {nagornyLanes67,nagornyWalk67} from '../src/geo/nagorny-lanes67.js'
import trees from '../src/geo/nagorny-gardens67.json' with {type:'json'}
import seats from '../src/geo/nagorny-court67.json' with {type:'json'}
const {edge}=await import('../src/geo/blocks.js')
const {approachPath}=await import('../src/geo/walk.js')
const {businessHours}=await import('../src/geo/opening-hours.js')
const {insideCar}=await import('../src/life/math.js')
const {lotClear,parkingPath,samplePath,aisleAt}=await import('../src/life/parking-path.js')
const {canFit}=await import('../src/life/road-space.js')
const {roofAt}=await import('../src/geo/climb-geometry.js')
const {District,building}=await import('../src/render/buildings.js')

function walk(a,b,id,parking=false){
  const n=Math.max(1,Math.ceil(dist(a,b)/.067))
  for(let i=0;i<=n;i++){
    const p={x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n}
    stream(p)
    const h=w.floor(p.x,p.z),tag=[id,p.x,p.z].join(' ')
    assert.ok(open(p,h)&&headroom(p,h,.33)>=1.82,tag)
    if(parking)for(const car of w.near(p.x,p.z,5.4,'parking'))
      assert.ok(!insideCar(p,{...car,variant:2},.421),tag)
  }
}

test('Героев Сталинградской Битвы, 26Б. Магазин и парикмахерская с разных сторон, своя кровля над пристроем',()=>{
  const {grocery:d,barber:s}=w.sites.kirpichnaya67
  assert.equal(s.id,1534)
  assert.equal(d.b,s.b)
  assert.equal(s.b.id,13105)
  assert.equal(s.tenants[0].name,'Для Вас')
  assert.ok(d.nx*s.nx+d.nz*s.nz<-.999)
  const t=d.tenants[0]
  assert.equal(t.name,'Бакалея')
  assert.equal(t.type,'convenience')
  assert.equal(businessHours(t).rule,'08:00-19:00')
  assert.ok(w.pois.includes(t)&&w.near(t.x,t.z,2,'pois').includes(t))
  const b=d.b
  assert.equal(b.volumes,b.groundWings)
  const [main,shed]=b.volumes
  assert.equal(main.h,7.6)
  assert.equal(shed.h,3.26)
  assert.equal(roofAt({world:w},shed.x,shed.z)?.id,'roof_13105_1')
  assert.ok(w.solid(main.x,5,main.z)&&!w.solid(shed.x,5,shed.z))
})

test('Угловой въезд с Кирпичной соединён в обе стороны. Выезд фургона с каждого из трёх мест при занятом соседнем ряду',async()=>{
  await walkers()
  const {first,count,aisle,tail}=w.sites.kirpichnaya67,s=w.segments[90425]
  assert.equal(count,3)
  assert.equal(s.b,aisle.a)
  assert.equal(tail.a,s.b)
  assert.ok(tail.b.links.includes(w.segments[90447]))
  for(const segment of [s,tail,aisle])
    assert.ok(segment.a.links.includes(segment)&&segment.b.links.includes(segment))
  const van=p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100})
  const cars=w.parking.slice(first,first+count).map(van)
  assert.equal(cars.length,3)
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  for(const car of cars){
    stream(car)
    const hit=aisleAt(w,car)
    assert.equal(hit?.s,aisle)
    const near=w.near(car.x,car.z,21,'parking').filter(p=>dist(p,car)>.04).map(van)
    assert.ok(near.length>=2)
    for(const dir of [-1,1]){
      const path=parkingPath(car,hit,dir)
      if(dir===-1)assert.ok(path)
      if(!path)continue
      for(let i=0;i<=200;i++){
        const point=samplePath(path.path,path.length*i/200)
        assert.ok(lotClear(life,car,point,near),[point.x,point.z].join(' '))
      }
    }
  }
})

test('Нагорный. После шести обходов остались сквозные тротуары и доступ ко всем входам',async()=>{
  await walkers()
  assert.equal(Object.keys(nagornyWalk67).length,6)
  for(const [id,turns]of Object.entries(nagornyWalk67)){
    const links=[w.segments[id],...w.segments.filter(s=>s.walkOrigin===Number(id))]
    assert.equal(links.length,turns.length+1)
    for(const [i,s]of links.entries()){
      assert.ok(s.a.links.includes(s)&&s.b.links.includes(s)&&!s.r.drive)
      if(i)assert.equal(links[i-1].b,s.a)
      walk(s.a,s.b,id)
      walk(s.b,s.a,id)
    }
  }
  for(const id of [13105,13104,476,483,496,489,491,7682,20396,5745,20393,13136,20309,5743]){
    for(const d of w.buildings[id].doors){
      const path=approachPath(w,d)?.path
      assert.ok(path?.length>=2,String(d.id))
      for(let i=1;i<path.length;i++){
        walk(path[i-1],path[i],d.id,true)
        walk(path[i],path[i-1],d.id,true)
      }
    }
  }
})

test('Данилова, Малиновая и дворы. Вдоль исправленных кромок нет контактов с домами и перилами',async()=>{
  await walkers()
  assert.equal(nagornyLanes67.length,24)
  const {aisle}=w.sites.kirpichnaya67,roads=new Set([aisle,w.segments[90425]])
  for(const [,,,x,z]of nagornyLanes67){
    const n=w.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(n)
    for(const s of n.links)if(s.r.drive)roads.add(s)
  }
  assert.ok(roads.has(w.segments[43435]))
  for(const s of roads){
    const steps=Math.ceil(s.len/.128),yaw=Math.atan2(s.dx,-s.dz)
    for(const dir of [-1,0,1]){
      const offset=dir?laneAt({world:w},s,dir):0
      for(let i=0;i<=steps;i++){
        const point=along(s,i*s.len/steps,offset)
        stream(point)
        assert.ok(canFit(w,{variant:2},point,yaw)&&!fixtures.at(point.x,point.z,1.05),s.id+' '+i)
      }
    }
  }
})

test('Дворовые повороты с очередью и без неё. Три охраняемых проезда проверяются с поднятой стрелой',()=>{
  const {aisle:a,tail:t}=w.sites.kirpichnaya67
  const turns=[[89090,1,89091],[89091,-1,89090],[89091,1,89092],[89092,-1,89091],
    [89091,1,89096],[20037,-1,15399],[15399,-1,15398],[15399,-1,47271],[47271,-1,15399],
    [90425,1,a.id],[a.id,-1,90425],[t.id,-1,a.id],[a.id,-1,t.id],[43435,-1,43434],
    [42197,1,42198,true],[42204,1,42205,true],[91116,1,91117,true]]
  for(const [i,dir,next,gate=false] of turns){
    const s=w.segments[i],{x,z}=dir>0?s.b:s.a
    for(const kind of ['sedan','van'])for(const queue of [true,false]){
      const attempt=replay([i,dir,next,x,z,'yard',kind],kind,queue,gate,false,18)
      assert.ok(attempt.initialFit&&attempt.ok&&attempt.stall<4,JSON.stringify(attempt))
    }
  }
})

test('Площадь у ДК, пожарная часть и магазин. Фасады в обоих режимах, еловая аллея и свободная ось площади',async()=>{
  await walkers()
  const fire=w.buildings[476]
  assert.equal(fire.addr,'улица Героев Сталинградской Битвы, 12')
  assert.equal(fire.name,'Пожарная часть №4')
  assert.equal(fire.ngElevation67,'fire')
  assert.equal(fire.surveyedPorches,undefined)
  assert.equal(fire.levels,2)
  assert.equal(fire.h,9.83)
  assert.equal(w.doors[259].b,fire)
  assert.ok(approachPath(w,w.doors[259])?.road)
  assert.equal(seats.benches.length,4)
  assert.equal(seats.beds.length,5)
  assert.equal(trees.tall.filter(([id,,,h,k])=>id===489&&h>0&&k===3).length,7)
  const front=edge(w.buildings[489].p,2)
  for(const u of [20.87,22.17,24.34]){
    walk(front.point(u,1.16),front.point(u,86.75),489)
    for(let d=2;d<86;d+=3.14){
      const p=front.point(u,d)
      assert.equal(w.courtSurface(p.x,p.z),'stone')
    }
  }
  for(const [id,sign] of [[489,'БИБЛИОТЕКА №4'],[476,'ПОЖАРНАЯ ЧАСТЬ №4'],[13104,'ПЯТЁРОЧКА'],[13105,'БАКАЛЕЯ'],[13683,null]]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      assert.ok(g.use('venue').idx.length>120)
      if(detail&&sign)assert.ok(g.signs.some(([text])=>text===sign),String(id))
      for(const mesh of g.batches.values()){
        assert.ok(mesh.pos.every(Number.isFinite))
        assert.ok(mesh.idx.every(i=>i>=0&&i*3<mesh.pos.length))
      }
    }
  }
})

test('Старая парикмахерская возвращает прежнюю кассу. В «Бакалее» открывается отдельный зал',async()=>{
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  const {World}=await import('../src/geo/index.js')
  const {readFileSync}=await import('node:fs')
  await warmRooms()
  const game=world=>new Run({world,mobile:false,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  const old=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))),{frontier:null})
  assert.equal(old.doors[1534].tenants[0].name,'Для тебя')
  for(const [d,name]of [[old.doors[1534],'Для Вас'],[w.sites.kirpichnaya67.grocery,'Бакалея']]){
    const g=game(d.id===1534?old:w)
    g.load(true,{})
    g.minutes=872
    Object.assign(g.player,{x:d.x+d.nx,z:d.z+d.nz})
    g.enter(d,d.tenants[0])
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs)),now=game(w)
    now.load(true,saved)
    assert.equal(now.tenant?.name,name)
    assert.equal(now.door?.id,d.id)
    assert.equal(now.till,g.till)
    assert.ok(now.room?.counter)
    now.leave()
    assert.ok(dist(w.doors[d.id],now.player)<3.54)
    assert.equal(w.blocked(now.player.x,now.player.z,.36),false)
  }
})
