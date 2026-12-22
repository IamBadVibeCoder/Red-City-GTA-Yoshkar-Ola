import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,contains,dist} from '../src/geo/index.js'
import {skyWalk,skyPoint,skyEntry,skyPosition,skyOrbit,skyStep} from '../src/geo/sky-walk.js'
import {District,building} from '../src/render/buildings.js'
import {Batch,bearing} from '../src/render/mesh.js'
import {silhouette} from '../src/render/visibility.js'
import {Run} from '../src/run.js'
import {Graphics} from '../src/render/graphics.js'
import {PerspectiveCamera} from 'three'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),b=w.buildings[29722]
test('Дом Эшкинина, 2 · один жилой подъезд на востоке, центр в западной части, отдельная дверь наверх',()=>{
  const [main,centre]=w.doors.slice(6997,6999)
  assert.ok(b.seventh&&b.levels===16&&b.porches.length===1)
  assert.equal(main.porch,b.porches[0])
  assert.equal(main.theme,'residential')
  assert.ok(main.nx>.9&&centre.nx<-.9&&!centre.porch)
  assert.deepEqual(b.doors.map(d=>d.id),[2083,6997,6998,7536])
  assert.equal(w.doors[2083].tenants[0].name,'Ozon')
  assert.equal(centre.tenants[0].name,'Республиканский центр «Доверие»')
  assert.equal(w.doors[7536].tenants[0].level,17)
  assert.equal(w.doors[7536].tenants[0].type,'events_venue')
  for(const d of b.doors){
    for(const t of d.tenants)assert.ok(contains(t.x,t.z,b))
    for(const v of [.82,1.74,2.1])assert.ok(!w.blocked(d.x+d.nx*v,d.z+d.nz*v,.466))
  }
  const s=centre.stairs
  for(let i=2;i<=27;i++){
    const p=s.at(0,i*.197)
    assert.ok(!w.blocked(p.x,p.z,.33))
    const y=w.floor(p.x,p.z)
    assert.ok(i<10?Math.abs(y-.872)<.001:i>23?y===0:y>=0&&y<=.872)
  }
})
test('Силуэт Эшкинина, 2 · на всех расстояниях видны разрыв под залом и две платформы',()=>{
  const batches=[]
  for(const detail of [false,true]){
    const g=new District(w)
    building(g,b,detail)
    batches.push([...g.batches.values()])
  }
  const far=new Batch()
  silhouette(far,b)
  batches.push([far])
  for(const level of batches){
    let triangles=0
    const heights=new Set()
    for(const batch of level){
      const shape=batch.geometry(),points=shape.getAttribute('position').array
      assert.ok(Array.from(points).every(Number.isFinite))
      for(let j=1;j<points.length;j+=3)heights.add(Math.round(points[j]*10)/10)
      triangles+=shape.index.count/3
      shape.dispose()
    }
    for(const h of [6.2,49.6,52.7,55.8,58.9,60.5,62,63.6,65.1])assert.ok(heights.has(h),'height '+h)
    assert.ok(triangles>=120&&triangles<17000)
  }
})
test('Смотровая · настил, просветы, опорная шахта и высота стен совпадают с моделью',()=>{
  const hit=(u,d,y)=>{const a=skyPoint(u,d);return w.solid(a.x,y,a.z)}
  for(const [u,d,h] of [[-17,12,6.2],[-17,-9,49.6],[0,2,65.1]]){
    assert.ok(hit(u,d,h-.001))
    assert.ok(!hit(u,d,h+.001))
  }
  assert.ok(!hit(-9.4,-7.2,50.43)&&hit(-9.4,-7.2,53.42))
  let count=0
  for(let u=-12;u<11;u+=.287)for(let d=-13.36;d<9.5;d+=.301){
    const p=skyPoint(u,d)
    if(!skyPosition(p).inside)continue
    count++
    assert.ok(hit(u,d,55.799)&&!hit(u,d,55.801)&&!hit(u,d,57.47))
    for(const yaw of [-2,-1,.3,1.2,2.87]){
      const x=Math.sin(yaw),z=-Math.cos(yaw),r=skyOrbit(p,x,-z)
      assert.ok(r>=0&&r<=2.86)
      const cam={x:p.x-x*r,z:p.z-z*r}
      assert.ok(!w.solid(cam.x,57.472,cam.z))
      assert.ok(skyPosition(skyStep(p,x*.078,z*.078)).inside)
    }
  }
  assert.ok(count>2900&&skyPosition(skyEntry).inside)
})
globalThis.innerWidth=844
globalThis.innerHeight=390
function game(saved){
  const g=new Run({world:w,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved,false)
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world:w,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  g.snapshot=()=>'shot'
  return g
}
test('Седьмое небо · лифт, съёмка с крыши, обход четырёх сторон, восстановление и возврат',()=>{
  const d=w.doors[7536]
  let g=game({explore:{location:{x:d.x+d.nx*1.74,z:d.z+d.nz*1.74}}})
  g.enter(d,d.tenants[0])
  assert.equal(g.room.terraces.length,1)
  const target=g.room.terraces[0]
  assert.equal(target.side,-1)
  for(const to of [{x:0,z:.1},target]){
    for(let i=0;i<115&&dist(g.player,to)>.11;i++){
      g.cameraYaw=bearing(g.player,to)
      g.go(1/35,{forward:1})
    }
    assert.ok(dist(g.player,to)<.21,'route to '+JSON.stringify(to))
  }
  assert.equal(g.interaction[1],'roof')
  g.action()
  assert.equal(g.room,null)
  assert.ok(g.player.terrace.sky)
  assert.equal(g.player.ground,skyWalk.ground)
  assert.equal(g.interaction[1],'return')
  assert.ok(!g.canTravel)
  g.graphics.lens(g)
  assert.ok(g.graphics.camera.position.y>57)
  function walk(to){
    for(let j=0;j<320&&dist(g.player,to)>.09;j++){
      g.cameraYaw=bearing(g.player,to)
      g.step(1/30,{forward:1,fire:true})
      assert.ok(skyPosition(g.player).inside)
    }
    assert.ok(dist(g.player,to)<.134)
    assert.equal(g.life.wanted,0)
    assert.equal(g.player.ground,skyWalk.ground)
  }
  walk(skyPoint(-9.9,-9.6))
  assert.equal(g.interaction[1],'photo')
  g.action();g.graphics.lens(g)
  assert.ok(g.photo)
  g.action()
  assert.match(g.photos[0].label,/Седьмое небо/)
  const before={x:g.player.x,z:g.player.z}
  const save=structuredClone(g.runs)
  g=game(structuredClone(save))
  assert.ok(g.player.terrace?.sky)
  assert.ok(dist(before,g.player)<.001)
  for(const [u,v] of [[7.5,-9.6],[7.5,6.1],[-9.32,6.1]])walk(skyPoint(u,v))
  walk(skyEntry)
  g.action()
  assert.equal(g.room.door.id,d.id)
  assert.equal(g.player.ground,0)
  assert.ok(dist(g.player,target)<.54&&!g.room.blocked(g.player.x,g.player.z,.33))
  g.leave()
  assert.ok(dist(g.player,d)<4)
  assert.equal(g.player.terrace,null)
  Object.assign(save.explore.terrace,skyPoint(0,0))
  const safe=game(save)
  assert.ok(dist(safe.player,skyEntry)<.001)
})
