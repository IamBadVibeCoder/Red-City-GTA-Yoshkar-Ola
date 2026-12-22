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
  g.day=3
  g.minutes=689
  return g
}

const {doors:all,earlier,first,gates}=w.sites.prokhorova74
test('Торговый ряд на Прохорова, 31Б. На углу пекарня, у мясного и молочного прилавков одна дверь',()=>{
  assert.deepEqual(all.filter(d=>d.id>=first).map(d=>d.id),Array.from({length:8},(_,i)=>first+i))
  assert.equal(w.prokhorova74.length,8)
  assert.equal(all.length,10)
  assert.equal(gates.dairy.id,1350)
  assert.deepEqual(gates.dairy.tenants.map(t=>t.name),['Семол','Йола-маркет'])
  assert.equal(gates.pickup.id,559)
  assert.equal(gates.pickup.prokhorova74.i,1)
  assert.equal(gates.bakery.prokhorova74.i,7)
  assert.ok(all.filter(d=>d.b===gates.bakery.b).every(d=>d.tenants.every(t=>t.addr==='улица Прохорова, 31Б')))
  assert.ok(closedAt({day:3,minutes:800},gates.dairy,gates.dairy.tenants[1]))
  assert.ok(!closedAt({day:3,minutes:800},gates.dairy,gates.dairy.tenants[0]))
  assert.ok(closedAt({day:3,minutes:723},gates.medical,gates.medical.tenants[0]))
})
test('Пешеходу хватает ширины и высоты, площадки заканчиваются до проезжей части',()=>{
  for(const d of all){
    const info=d.prokhorova74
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
    const labels=g.signs.map(v=>v[0]).join(' ')
    const names=b.id===1128?['ProFoto','ДЖИМ','Медицинский колледж','ЭМГУДО','OZON']:
      ['Хлебница','Максавит','ЧЁРНЫЙ КВАДРАТ','Йола','СЕМОЛ','Народная столовая']
    for(const name of names)assert.ok(labels.includes(name),name)
    if(b.id===1128)assert.ok(g.batches.get('venue').pos.every((v,i)=>i%3!==1||v<b.h+.45))
    for(const q of g.batches.values())assert.ok(q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite),b.id)
  }
})
test('Верх пандуса аптеки открыт в сторону двери и не пересечён перилами',()=>{
  const {stairs:s,prokhorova74:{ramp:r}}=gates.chemist
  const level=q=>w.floor(q.x,q.z)
  const path=[]
  for(let i=0;i<80;i++)path.push(r.at(0,r.depth*(1-i/80)))
  for(let i=0;i<=30;i++)path.push(s.at(s.half*(1-i/30),.74))
  for(const [i,p]of path.entries()){
    if(i>0)assert.ok(Math.abs(level(p)-level(path[i-1]))<.01,i)
    assert.ok(!w.blocked(p.x,p.z,.368,level(p)),i)
  }
  assert.ok(Math.abs(level(path.at(-1))-level(path[0])-s.height)<.016)
})

test('Прежние снимки зала «Магнита», «Йола-маркета» и Ozon открываются у верных дверей',()=>{
  const keys={
    'Магнит':'-3066.2|43.6|Магнит',
    'Йола-маркет':'-3071|37.9|Йола-маркет',
    'Ozon':'-3089.7|-79.6|Ozon'
  }
  assert.equal(earlier.length,3)
  for(const {old,d,t}of earlier){
    const {x,z}=old,key=keys[old.name]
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
test('Персонаж подходит к каждой двери, сохраняется и возвращается к тротуару',t=>{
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
