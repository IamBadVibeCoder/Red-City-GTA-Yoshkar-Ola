import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist,contains} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {closedAt} from '../src/geo/opening-hours.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {streetEdges} from '../tools/city64/street-edges.mjs'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=6
  g.minutes=689
  return g
}

const {doors:stores,first}=w.sites.vasilyeva72
const {doors:prokhorova,first:wingFirst}=w.sites.prokhorova72
const all=[...stores,...prokhorova]
const earlier=[...w.sites.vasilyeva72.earlier,...w.sites.prokhorova72.earlier]
test('Васильева, 4А и 4В. Реальные входы находятся на разных стенах и открываются по расписанию',()=>{
  assert.equal(stores.length,6)
  assert.deepEqual(stores.map(d=>d.id),[1494,1495,first,first+1,first+2,first+3])
  assert.deepEqual(stores.map(d=>d.vasilyeva72.i),[1,2,1,1,5,4])
  assert.deepEqual(stores.map(d=>d.tenants[0].name),['Виноград','Ozon','Адамит','Автолидер — Йошкар-Ола','МедПрокат 12','Корм12'])
  const shut=(index,day,h,m=0)=>!!closedAt({day,minutes:60*h+m},stores[index],stores[index].tenants[0])
  assert.ok(!shut(0,0,2)&&!shut(0,6,23,59))
  assert.ok(!shut(1,3,20,59)&&shut(1,3,21))
  assert.ok(!shut(2,3,18,59)&&shut(2,3,19))
  assert.ok(!shut(3,3,18,59)&&shut(3,3,19)&&!shut(3,1,16,59)&&shut(3,1,17)&&shut(3,2,13))
})
test('Прохорова, 31, 31Б и 41. Главный и боковой входы разделены, два пункта выдачи пользуются одним крыльцом',()=>{
  assert.equal(wingFirst,first+4)
  assert.deepEqual(prokhorova.map(d=>d.id),[1351,wingFirst,1778,wingFirst+1,wingFirst+2,1403,wingFirst+3])
  assert.deepEqual(prokhorova.map(d=>d.prokhorova72.i),[6,6,6,6,6,1,0])
  assert.deepEqual(prokhorova.map(d=>d.tenants[0].name),['Вита Экспресс','АптекаПлюс','Зелёный мир','Новосёл','Центр крепежа','Ozon','Электрощит'])
  assert.deepEqual(prokhorova[5].tenants.slice(0,2).map(t=>t.name),['Ozon','Wildberries'])
  assert.equal(prokhorova[6].b.attached69.parent,11778)
  assert.ok(prokhorova.slice(0,2).every(d=>d.tenants[0].addr==='улица Прохорова, 31Б'))
  assert.equal(w.prokhorova72.length,10)
})
test('Пешеходу хватает ширины и высоты, площадки заканчиваются до проезжей части',()=>{
  for(const d of all){
    const info=d.vasilyeva72||d.prokhorova72
    const e=edge(d.b.p,info.i)
    assert.ok(dist(d,e.point(info.u))<.003)
    assert.ok(!w.blocked(d.x+2*d.nx,d.z+2*d.nz,.5))
    const {path}=approachPath(w,d)
    assert.ok(path.length>1)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],z=path[i],yaw=Math.atan2(z.z-a.z,z.x-a.x)
      for(const delta of [0,.37,-.37])for(let n=0;n<=90;n++){
        const x=a.x+(z.x-a.x)*n/90-delta*Math.sin(yaw),y=a.z+(z.z-a.z)*n/90+delta*Math.cos(yaw)
        const h=w.floor(x,y)
        assert.ok(!w.blocked(x,y,.329,h)&&w.clearance(x,y,.329)-h>1.82,[d.id,i,delta,n])
      }
    }
    for(const t of d.tenants)assert.ok(contains(t.x,t.z,d.b)&&t.branchHours,t.name)
  }
  for(const [id,road,distance]of streetEdges(w).rows)if(all.some(d=>d.id===id))
    assert.ok(distance>.38,id+' '+road+' '+distance)
  for(const b of new Set(all.map(d=>d.b)))for(const detail of [true,false]){
    const g=new District(w)
    gradedBuilding(g,b,detail)
    for(const q of g.batches.values())assert.ok(q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite),b.id)
  }
})
test('Все пять прежних дверей сохраняют кассы и выходы при загрузке',()=>{
  const keys={
    1494:'-3695.3|-380|Центральный',1495:'-3706.4|-373.9|Ozon',1351:'-3090|6.6|Вита Экспресс',
    1778:'-3062.4|-33.4|Зелёный мир',1403:'-3559.8|354.9|Ozon'
  }
  assert.equal(earlier.length,5)
  for(const {old,d,t}of earlier){
    const {x,z}=old,key=keys[d.id]
    const data={location:{x,z},money:7851,bank:4265,interior:{...old},robbed:{[key]:true}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,d.id)
    assert.equal(saved.interior.name,t.name)
    assert.ok(dist(d,saved.interior)<.01)
    const g=game(true,data)
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.door,d)
    assert.equal(g.tenant,t)
    assert.equal(g.till,key)
    assert.equal(g.emptyTill,true)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground))
  }
})
test('Персонаж подходит к магазинам с обеих лестниц и прохода, сохраняется и возвращается к тротуару',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of all)for(const tenant of d.tenants){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const {path}=approachPath(w,d)
    g.day=3
    g.minutes=14*60+17
    Object.assign(p,{...path.at(-1),car:null,ground:0,y:0,speed:0})
    const walk=(q,points)=>{
      const p=q.player
      for(const goal of points){
        for(let i=0;i<380&&dist(p,goal)>.12;i++){
          const before=p.ground
          q.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
          q.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
          frames++
          assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.17,[d.id,i,before,p.ground])
        }
        assert.ok(dist(p,goal)<.155,d.id+' '+[p.x,p.z,p.ground,goal.x,goal.z])
      }
    }
    walk(g,path.slice().reverse())
    assert.equal(g.interaction?.[2]?.id,d.id,d.id+' '+tenant.name)
    if(d.tenants.length===1)g.action()
    else g.enter(d,tenant)
    assert.ok(g.room&&g.tenant===tenant,d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    const r=game(mobile,saved)
    assert.equal(r.door,d)
    assert.equal(r.tenant,tenant)
    r.leave()
    assert.ok(!r.room&&dist(r.player,d)<3)
    assert.ok(!w.blocked(r.player.x,r.player.z,.362,r.player.ground))
    walk(r,path)
    n++
  }
  t.diagnostic(JSON.stringify({n,frames}))
})
