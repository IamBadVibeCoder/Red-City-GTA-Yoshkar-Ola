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

const {doors:all,earlier,first,gates}=w.sites.prokhorova73
test('Прохорова, 31. Главный вход смотрит с площадки на улицу, ломбард стоит вплотную к магазину',()=>{
  assert.equal(gates.college.id,564)
  assert.equal(gates.college.b.id,19554)
  assert.equal(gates.pawn.id,first)
  assert.equal(gates.pawn.b.addr,'улица Прохорова, 31А')
  assert.equal(gates.pawn.tenants[0].name,'Ломбард Рифор')
  assert.equal(w.buildings[1151].doors.length,0)
})
test('Пешеходу хватает ширины и высоты, площадки заканчиваются до проезжей части',()=>{
  for(const d of all){
    const info=d.prokhorova73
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
test('Прохорова, 31. Сохранение у дверей учебного корпуса открывает тот же зал в вестибюле',()=>{
  const keys={
    564:'-3029.8|21.2|Высший колледж ПГТУ «Политехник»'
  }
  assert.equal(earlier.length,1)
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
test('Персонаж подходит к колледжу и ломбарду, сохраняется и возвращается к тротуару',t=>{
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
test('К левой стороне площадки можно подняться по наклонному настилу и вернуться на тротуар',()=>{
  const d=gates.college,r=d.prokhorova73.ramp,e=edge(d.b.p,4)
  assert.ok(!d.b.porches.some(p=>p.type==='main'))
  assert.ok(dist(r.at(0,r.depth),e.point(1.026,9.992))<.001)
  for(const u of [0,-.36,.36]){
    let before=0
    for(let i=0;i<240;i++){
      const v=r.depth+.05-(r.depth-r.start+.61)*i/240,{x,z}=r.at(u,v),h=w.floor(x,z)
      assert.ok(h>=before-.002&&h<before+.017)
      assert.ok(!w.blocked(x,z,.337,h))
      before=h
    }
    assert.ok(Math.abs(before-d.stairs.height)<.001)
  }
  for(const mobile of [false,true]){
    const g=game(mobile),p=g.player
    Object.assign(p,{...e.point(4.693,10.854),car:null,ground:0,y:0,speed:0})
    const path=[e.point(4.693,10.854),e.point(1.026,10.854),e.point(1.026,1.228),e.point(d.prokhorova73.u,1.228)]
    for(const goal of path.slice(1).concat(path.slice(0,3).reverse())){
      for(let i=0;i<540&&dist(p,goal)>.104;i++){
        const before=p.ground
        g.cameraYaw=Math.atan2(goal.x-p.x,p.z-goal.z)
        g.step(mobile?1/30:1/60,{forward:1})
        assert.ok(!p.climb&&!p.y&&Math.abs(before-p.ground)<.064)
      }
      assert.ok(dist(p,goal)<.153,[mobile,p.x,p.z,goal.x,goal.z])
      if(goal===path[3])assert.equal(g.interaction?.[2]?.id,d.id)
    }
  }
})
