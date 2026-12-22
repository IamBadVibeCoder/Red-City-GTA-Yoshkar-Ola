import test from 'node:test'
import assert from 'node:assert/strict'
import {w,fixtures,dist,open,headroom,stream,walkers} from '../tools/city41/access-core.mjs'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {linesAt,nearPlatform} from '../src/life/departures.js'
import {publicLines,disembark} from '../src/life/transit.js'
import {sweep,service} from '../tools/city41/access-transit.mjs'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {approachPath} from '../src/geo/walk.js'

const f=w.sites.prokhorova71,q=w.stops[102]

test('Строителей, 19. Сквозной проход за киоском и выход с лавки к бордюру',async()=>{
  await walkers()
  assert.equal(q.name,'улица Прохорова')
  assert.ok(dist(q,{x:-3228.9,z:-149.7})<.03)
  const walk=(u,d)=>{
    const p=f.at(u,d)
    stream(p)
    const h=w.floor(p.x,p.z)
    assert.ok(open(p,h)&&headroom(p,h,.33)>1.82,[u,d].join(' '))
  }
  for(const d of [23.448,23.803,24.158])for(let u=8;u<32;u+=.072)walk(u,d)
  for(const u of [22.9,24.07,25.445]){
    const p=f.at(u,26.985)
    assert.equal(nearPlatform({world:w},p,publicLines),q)
    assert.equal(w.courtSurface(p.x,p.z),'stone')
    assert.ok(w.solid(p.x,2.695,p.z))
    for(let d=26.985;d<32.3;d+=.05)walk(u,d)
    const t=f.at(u,33.77)
    assert.equal(w.courtSurface(t.x,t.z),'tar')
  }
  for(let u=15;u<38;u+=.10)walk(u,29.073)
})
test('Маршруты улицы Прохорова останавливаются на прежней стороне и продолжают движение',async()=>{
  await walkers()
  const all=linesAt(publicLines,q)
  assert.deepEqual(all.map(a=>a.number).sort(),['1К','6-П','9','17К','21К','22К','30К','30К','М2'].sort())
  for(const {line,stop:p,i}of all){
    const index=publicLines.indexOf(line)
    const report=sweep(w,[index,line.ref,102,i===0?41:p.at,Math.min(line.length-24,p.at)],{hz:40,speed:i===0?0:8})
    assert.ok(report.complete&&report.arrivals.some(([j])=>j===i),[line.ref,p.at,i].join(' '))
    assert.deepEqual(report.hits,[],line.ref)
    const [,x,z,yaw]=report.arrivals.find(([j])=>j===i)
    for(const midibus of [true,false]){
      const car={...service(index,midibus),x,z,yaw,lastPlatform:p,doorsOpen:true,speed:0}
      stream(car)
      const exit=disembark({world:w,people:[],cars:[car],hooks:{fixture:(...a)=>fixtures.at(...a)}},car)
      assert.ok(exit,line.ref)
      const target=f.at(28.213,28.904)
      for(let k=0;k<=80;k++){
        const point={x:exit.x+(target.x-exit.x)*k/80,z:exit.z+(target.z-exit.z)*k/80}
        assert.ok(open(point,w.floor(point.x,point.z)),[line.ref,k,point.x,point.z].join(' '))
      }
    }
  }
})
test('Киоски 19/1 и 19/2. Два самостоятельных адреса, подходы и расписания',()=>{
  assert.equal(w.prokhorova71.length,2)
  assert.equal(f.houses.length,2)
  for(const [i,name,time]of [[0,'Пресса',7],[1,'Каравай',8]]){
    const d=f.doors[i],b=f.houses[i],t=d.tenants[0]
    assert.equal(w.doors[f.first+i],d)
    assert.equal(d.b,b)
    assert.equal(t.name,name)
    assert.equal(b.addr,'улица Строителей, 19/'+(2-i))
    const path=approachPath(w,d)
    assert.ok(path?.road)
    assert.equal(path.road.id,70673)
    const closed=m=>!!closedAt({day:3,minutes:time*60+m},d,t)
    assert.ok(closed(-1)&&!closed(0)&&!closed(719)&&closed(720))
    for(const detail of [true,false]){
      const g=new District(w)
      gradedBuilding(g,b,detail)
      const batches=[...g.batches.values()]
      assert.ok(batches.some(q=>q.pos.length>180))
      assert.ok(batches.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)))
    }
  }
})
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=6
  g.minutes=689
  return g
}
test('У обеих витрин доступны взаимодействие, сохранение и выход на ПК и телефоне',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of f.doors)for(const tenant of d.tenants){
    const g=game(mobile),s=d.stairs,p=g.player,dt=mobile?1/30:1/60
    g.day=3
    g.minutes=14*60+17
    const at=v=>({x:d.x+v*d.nx,z:d.z+v*d.nz})
    const start=at(s?s.depth+.36:1.975),goal=at(.941)
    Object.assign(p,{...start,car:null,ground:0,y:0,speed:0})
    for(let i=0;i<320&&dist(p,goal)>.1;i++){
      const before=p.ground
      g.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
      g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
      frames++
      assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.146,d.id+' шаг '+i)
    }
    assert.ok(dist(p,goal)<.155,d.id+' '+[p.x,p.z,p.ground])
    assert.equal(g.interaction?.[2]?.id,d.id,d.id+' '+d.tenants[0].name)
    if(d.tenants.length===1)g.action()
    else g.enter(d,tenant)
    assert.ok(g.room&&g.tenant===tenant,d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    const restored=game(mobile,saved)
    assert.equal(restored.door?.id,d.id,d.id)
    assert.ok(restored.tenant===tenant)
    restored.leave()
    assert.ok(!restored.room&&dist(restored.player,d)<3,d.id)
    assert.ok(!w.blocked(restored.player.x,restored.player.z,.362,restored.player.ground),d.id)
    g.leave()
    n++
  }
  t.diagnostic(JSON.stringify({n,frames}))
})
