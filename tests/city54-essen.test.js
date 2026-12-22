import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {World,dist} from '../src/geo/index.js'
import {businessHours} from '../src/geo/opening-hours.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {localMenu} from '../src/indoors/refreshment.js'
import {access} from './floor-access.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),d=w.doors[2040],hall=d.tenants.find(t=>t.name==='Эссен')
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=1
  g.minutes=771
  return g
}
await warmRooms()

test('Эссен. Обе галереи соединены с двумя маршами и всеми отделами',()=>{
  const g=game(true)
  g.enter(d,hall)
  const r=g.room,b=r.balcony,bottom=access(r),top=access(r,b.rise,b.upstairs)
  try{
    assert.equal(b.flights.length,2)
    assert.equal(b.rise,5.76)
    assert.ok(r.width*r.depth<r.footprint)
    const batches=r.scene.children.filter(c=>c.isInstancedMesh)
    assert.ok(batches.length<=5)
    assert.ok(batches.reduce((a,m)=>a+m.count*(m.geometry.index?.count||m.geometry.attributes.position.count)/3,0)<60000)
    assert.ok(bottom(r.counter)&&bottom(r.exit))
    for(const f of b.flights){
      assert.ok(bottom({x:f.x,z:f.start+.96}))
      assert.ok(top({x:f.x,z:f.end-.87}))
    }
    const units=r.portals.filter(p=>p.tenant)
    assert.equal(units.length,72)
    assert.equal(new Set(units.map(u=>u.tenant)).size,72)
    assert.ok(units.some(p=>p.tenant.name==='Super8'&&p.ground===b.rise))
    assert.ok(units.some(p=>p.tenant.name==='Перекрёсток'&&!p.ground))
    assert.ok(units.some(p=>p.tenant.name==='VR Zone'&&p.ground===b.rise))
    assert.equal(businessHours(hall).rule,'10:00-22:00')
    assert.equal(businessHours(units.find(p=>p.tenant.name==='Перекрёсток').tenant).rule,'09:00-23:00')
    for(const p of r.portals){
      const label=p.tenant?.name||p.title
      const {x,z,ground=0}=p,point={x,z:z-(p.tenant||ground?0:1.168),ground}
      if(p.tenant){
        assert.equal(p.tenant.level,ground?2:1,label)
        assert.ok(p.door.tenants.includes(p.tenant),label)
      }
      assert.ok(!r.blocked(x,point.z,.38,ground)&&(ground?top:bottom)(point),label)
      Object.assign(g.player,point)
      assert.ok(g.interaction?.[2]===p,label+' сработала другая дверь')
    }
  }finally{g.leave()}
})

test('Обе полосы от главной двери до островка второго этажа, сохранение и возвращение без меню',t=>{
  let frames=0
  for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0})
    g.enter(d,hall)
    const b=g.room.balcony
    const f=b.flights[Number(mobile)],up=g.room.portals.find(q=>q.tenant?.name==='Slavia')
    function walk(x,z){
      for(let i=0;i<1200&&dist(p,{x,z})>.084;i++){
        g.cameraYaw=Math.atan2(x-p.x,p.z-z)
        const y=p.ground
        g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
        frames++
        assert.ok(Math.abs(y-p.ground)<.117&&!p.climb&&!p.y)
      }
      assert.ok(dist(p,{x,z})<.12,'Остановка '+[p.x,p.z,p.ground]+' на пути к '+[x,z])
    }
    walk(0,16.9)
    walk(f.x,16.9)
    walk(f.x,-6.62)
    assert.equal(p.ground,b.rise)
    walk(0,p.z)
    walk(0,up.z)
    walk(up.x,up.z)
    assert.equal(g.interaction?.[1],'unit')
    assert.ok(g.interaction[2].tenant===up.tenant)
    g.action()
    assert.ok(g.tenant===up.tenant&&g.lobby.tenant===hall)
    walk(g.room.counter.x,g.room.counter.z)
    g.save()
    const resumed=game(mobile,JSON.parse(JSON.stringify(g.runs)))
    assert.ok(resumed.tenant===g.tenant&&resumed.lobby?.tenant===hall)
    resumed.leave()
    assert.equal(resumed.player.ground,b.rise)
    resumed.leave()
    walk(g.room.exit.x,g.room.exit.z)
    g.action()
    assert.equal(p.ground,b.rise)
    assert.ok(g.tenant===hall)
    walk(0,up.z)
    walk(0,-6.62)
    walk(f.x,p.z)
    walk(f.x,16.9)
    assert.equal(p.ground,0)
    walk(0,p.z)
    walk(0,g.room.exit.z)
    assert.equal(g.interaction[1],'exit')
    g.action()
    assert.ok(!g.room)
  }
  t.diagnostic(frames+' шагов симуляции')
})

test('Парк, детская парикмахерская, стойка с сэндвичами и аттракцион имеют разные залы и доступные кассы',()=>{
  const types={'VR Zone':'vr54','Остров Сокровищ':'ostrov54','Стрижинка':'strizhinka','Subjoy':'salad'}
  assert.equal(w.essen54.length,4)
  for(const t of w.essen54){
    assert.ok(d.tenants.includes(t))
    const r=makeRoom(d,t)
    try{
      assert.equal(r.profile.code,types[t.name])
      assert.ok(access(r)(r.counter),t.name)
      assert.ok(r.width*r.depth<r.footprint)
      assert.equal(t.level,2)
      if(t.name==='Subjoy'){
        const items=localMenu({door:d,tenant:t,room:r})
        assert.ok(items.some(v=>/сэндвич/i.test(v.title)),items.map(v=>v.title).join(' '))
      }
    }finally{r.dispose()}
  }
})

test('VR Zone. Игра на реакцию, смена ракурса и остановка при отходе от стенда',()=>{
  for(const hz of [30,60]){
    const g=game(hz===30),vr=w.essen54.find(t=>t.name==='VR Zone')
    g.enter(d,vr)
    const r=g.room,p=g.player,board=r.scene.getObjectByName('Табло · VR Zone')
    const q=r.objects[0],camera=new PerspectiveCamera(65,16/9,.06,58)
    Object.assign(p,{x:q.x,z:q.z,ground:0,speed:0})
    assert.equal(g.interaction?.[1],'look')
    g.action()
    assert.ok(r.drill(camera,p))
    for(let points=0;points<3;points++){
      const n=Math.round(Math.PI/2/(2.64+.27*points)*hz)
      for(let j=0;j<n;j++)r.update(1/hz,p,g.minutes)
      g.action()
    }
    assert.match(board.userData.line,/Все три/)
    p.x-=2.2
    r.update(1/hz,p,g.minutes)
    assert.ok(!r.drill(camera,p))
    assert.match(board.userData.line,/Поймай луч/)
    g.leave()
  }
})
