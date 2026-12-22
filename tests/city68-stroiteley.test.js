import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,walkers,stream,open,along,laneAt,headroom,dist} from '../tools/city41/access-core.mjs'
import {replay} from '../tools/city41/access-sim.mjs'
import {stroiteleyLanes68,stroiteleyWalk68} from '../src/geo/stroiteley-lanes68.js'
import trees from '../src/geo/stroiteley-gardens68.json' with {type:'json'}
const {edge}=await import('../src/geo/blocks.js')
const {approachPath}=await import('../src/geo/walk.js')
const {insideCar}=await import('../src/life/math.js')
const {lotClear,parkingPath,samplePath,aisleAt}=await import('../src/life/parking-path.js')
const {canFit}=await import('../src/life/road-space.js')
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


test('Строителей, 36А и 25А. Порядок подъездов по маркерам, этажность, подъём и свободный выход на тротуар',async()=>{
  await walkers()
  const {first,count}=w.sites.stroiteley68
  assert.equal(count,3)
  for(const [j,id,n,i,u,azimuth,levels]of [[0,1188,1,1,11.969,53,10],[1,1188,2,1,36.004,53,10],[2,7950,1,3,26.706,234,5]]){
    const d=w.doors[first+j],porch=d.porch,b=w.buildings[id]
    assert.equal(d.b,b)
    assert.equal(b.levels,levels)
    assert.equal(b.doors.length,id===1188?2:1)
    assert.equal(porch.stairNo,n)
    assert.equal(porch.i,i)
    assert.equal(porch.u,u)
    const rad=azimuth*Math.PI/180
    assert.ok(d.nx*Math.sin(rad)-d.nz*Math.cos(rad)>.999)
    const front=edge(b.p,i)
    assert.ok(dist(front.point(u),porch)<.01)
    assert.equal(w.sites.courtyardSteps.find(s=>s.porch===porch)?.count,3)
    const path=approachPath(w,d)?.path
    assert.ok(path?.length>=2,String(d.id))
    for(let k=1;k<path.length;k++){
      walk(path[k-1],path[k],d.id,true)
      walk(path[k],path[k-1],d.id,true)
    }
  }
})

test('У торца 36А шесть мест. Каждый фургон выезжает в обе стороны при занятых соседних местах',async()=>{
  await walkers()
  const {first,count,aisle}=w.sites.stroiteleyBays68
  assert.equal(count,6)
  assert.equal(aisle,w.segments[83660])
  const van=p=>({...p,variant:2,parked:true,uncrewed:true,speed:0,hp:100})
  const cars=w.parking.slice(first,first+count).map(van)
  assert.equal(cars.length,6)
  const life={world:w,cars,people:[],player:{hidden:true},hooks:{fixture:(...p)=>fixtures.at(...p)}}
  for(const car of cars){
    stream(car)
    const hit=aisleAt(w,car)
    assert.equal(hit?.s,aisle)
    const near=w.near(car.x,car.z,21,'parking').filter(p=>dist(p,car)>.04).map(van)
    assert.ok(near.length>=5)
    for(const dir of [-1,1]){
      const path=parkingPath(car,hit,dir)
      assert.ok(path)
      for(let i=0;i<=200;i++){
        const point=samplePath(path.path,path.length*i/200)
        assert.ok(lotClear(life,car,point,near),[point.x,point.z].join(' '))
      }
    }
  }
})

test('Вокруг Строителей. Десять обходов сохраняют сквозные тротуары и доступ мимо ограды, скамьи и знаков',async()=>{
  await walkers()
  assert.equal(Object.keys(stroiteleyWalk68).length,10)
  for(const [id,turns]of Object.entries(stroiteleyWalk68)){
    const links=[w.segments[id],...w.segments.filter(s=>s.walkOrigin===Number(id))]
    assert.equal(links.length,turns.length+1)
    for(const [i,s]of links.entries()){
      assert.ok(s.a.links.includes(s)&&s.b.links.includes(s)&&!s.r.drive)
      if(i)assert.equal(links[i-1].b,s.a)
      walk(s.a,s.b,id)
      walk(s.b,s.a,id)
    }
  }
})

test('Поправки узлов Строителей и Йывана Кырли. Свободный габарит фургона по обеим полосам',async()=>{
  await walkers()
  assert.equal(stroiteleyLanes68.length,25)
  const roads=new Set()
  for(const [,,,x,z]of stroiteleyLanes68){
    const n=w.nodes.find(n=>n.x===x&&n.z===z)
    assert.ok(n)
    for(const s of n.links)if(s.r.drive)roads.add(s)
  }
  assert.ok(roads.has(w.segments[50954]))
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

test('Въезды у Йывана Кырли. Седан и фургон в одиночку и в очереди',()=>{
  const turns=[[30797,-1,92736],[30797,-1,92737],[50955,-1,50954],[50954,-1,50953],
    [50953,1,50954],[50949,1,50953],[50950,-1,50953]]
  for(const [i,dir,next] of turns){
    const s=w.segments[i],{x,z}=dir>0?s.b:s.a
    for(const kind of ['sedan','van'])for(const queue of [true,false]){
      const attempt=replay([i,dir,next,x,z,'yard',kind],kind,queue,false,false,18)
      assert.ok(attempt.initialFit&&attempt.ok&&attempt.stall<4,JSON.stringify(attempt))
    }
  }
})

test('Строителей. Панельные лоджии, общежитие и зелёные полосы между дорожками',()=>{
  assert.equal(trees.tall.filter(r=>r[3]>0).length,17)
  assert.equal(trees.tall.filter(r=>r[3]<0).length,95)
  for(const [id,sign] of [[1188,'36А'],[7950,'25А']]){
    for(const detail of [false,true]){
      const g=new District(w)
      building(g,w.buildings[id],detail)
      assert.ok(g.use('district').idx.length>120)
      if(detail&&sign)assert.ok(g.signs.some(([text])=>text===sign),String(id))
      for(const mesh of g.batches.values()){
        assert.ok(mesh.pos.every(Number.isFinite))
        assert.ok(mesh.idx.every(i=>i>=0&&i*3<mesh.pos.length))
      }
    }
  }
})

test('Действие у трёх новых площадок ведёт в свой подъезд, из него можно выйти на площадку',async()=>{
  globalThis.innerWidth=844
  globalThis.innerHeight=390
  const {Run}=await import('../src/run.js')
  const {warmRooms}=await import('../src/venue-loader.js')
  await warmRooms()
  const {first,count}=w.sites.stroiteley68
  for(const d of w.doors.slice(first,first+count)){
    const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true)
    Object.assign(g.player,{x:d.x,z:d.z,speed:0,ground:w.floor(d.x,d.z)})
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.equal(g.door?.id,d.id)
    const home=g.room.home
    assert.equal(home.level,1)
    assert.equal(home.levels,d.b.levels)
    assert.equal(!!home.lift,d.b.id===1188)
    g.leave()
    assert.ok(dist(g.player,d)<2.13)
    assert.ok(g.open(g.player.x,g.player.z))
    assert.ok(!w.blocked(g.player.x,g.player.z,.34))
  }
})
