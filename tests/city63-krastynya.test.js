import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {edge} from '../src/geo/blocks.js'
import {approachPath} from '../src/geo/walk.js'
import {venueHours} from '../src/geo/opening-hours.js'
import {krastynyaEntries} from '../src/geo/krastynya63.js'
import {formerTaps63,tapNames63} from '../src/geo/taps63.js'
import {District} from '../src/render/buildings.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data)
await warmRooms()
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,{explore:saved})
  g.day=4
  g.minutes=689
  return g
}
const stores=w.sites.taps63.stores

test('Яна Крастыня и Чернякова, 27 подъездов, из них 22 прежних и пять дополнительных',()=>{
  let next=w.sites.krastynya63.first,count=0
  assert.equal(w.sites.krastynya63.count,5)
  for(const [id,address,n,steps,entries]of krastynyaEntries){
    const b=w.buildings[id]
    assert.equal(b.addr,address)
    assert.equal(b.levels,n)
    for(const [j,[i,u,key]]of entries.entries()){
      const d=w.doors[key??next++]
      count++
      assert.equal(d.b,b)
      assert.equal(d.porch.stairNo,j+1)
      const wall=edge(b.p,i)
      if(id===1148&&key!=null){
        assert.ok(!d.porch.estimated)
        assert.ok(dist(d.porch,wall.point(u))<.012)
        assert.ok(dist(d,{x:d.porch.x+.92*wall.nx,z:d.porch.z+.92*wall.nz})<.001)
      }else assert.ok(dist(d,wall.point(u,.956))<.001)
      assert.ok(!w.blocked(d.x,d.z,.45))
      assert.equal(w.steps(d.x,d.z)?.count,steps)
      assert.ok(approachPath(w,d)?.path?.length,d.id)
      if(d.b.volumes)assert.equal(d.b.volumes.filter(v=>v.doors.includes(d)).length,1,d.id)
      if(key!=null&&id!==1148){
        const {x,z}=d.previousPorch
        const data={location:{x,z},interior:{id:key,name:'Подъезд',type:'residential',x,z}}
        const saved=updatedEntrance(w,data),street={location:{x,z}}
        assert.equal(saved.interior.id,key)
        if(dist(d.previousPorch,d)>=2)assert.ok(dist(saved.interior,d)<.01)
        assert.equal(updatedEntrance(w,street),street)
      }
    }
  }
  assert.equal(next,w.sites.krastynya63.first+5)
  assert.equal(count,27)
})

test('Улица Йывана Кырли, между двумя существующими проездами четыре торговых входа на двух фасадах',()=>{
  const {first,count,building,apron}=w.sites.kyrli63,b=w.buildings[building]
  assert.equal(count,4)
  assert.equal(apron.material,'stone')
  assert.equal(b.addr,'улица Йывана Кырли, 19А')
  assert.equal(b.levels,1)
  assert.deepEqual(b.doors.map(d=>d.tenants[0].name),['Сияй','Медведевское','Шокта','Настоящая пекарня'])
  const pins=[[-3131.53,-851.74],[-3131.72,-856.95],[-3131.98,-860.95],[-3132.32,-842.59]]
  for(const [j,[x,z]]of pins.entries()){
    const d=w.doors[first+j]
    assert.equal(d.b,b)
    assert.ok(dist(d,{x,z})<.83)
    assert.ok(j===3?d.nz>.98:d.nx>.98)
    assert.ok(w.near(d.x,d.z,4,'buildings').includes(b))
  }
  const s=w.segments
  assert.equal(s[29114].a,s[25668].b)
  assert.equal(s[29114].a,s[25669].a)
  assert.equal(s[29114].b,s[69048].b)
  assert.equal(s[29114].b,s[69049].a)
  for(const id of [17974,29114,69049]){
    const r=s[id]
    for(const offset of [-1.12,1.12])for(let t=0;t<=r.len;t+=.48){
      const x=r.a.x+r.dx*t-r.dz*offset,z=r.a.z+r.dz*t+r.dx*offset
      assert.ok(!w.blocked(x,z,1.06),'проезд '+id+' '+t)
    }
  }
})

test('Входы магазинов остаются доступны. На Чернякова 7Б аптека и магазин используют один порог',()=>{
  assert.equal(w.taps63.length,22)
  assert.equal(w.sites.taps63.count,21)
  assert.equal(stores.length,36)
  const shared=stores.find(d=>d.tap63.key==='cherry')
  assert.deepEqual(shared.tenants.map(t=>t.name),['Пивпункт','Здравсити'])
  assert.equal(w.pois.filter(t=>/^Пивпункт$/i.test(t.name)).length,9)
  for(const d of stores){
    assert.ok(approachPath(w,d)?.path?.length,d.id)
    if(d.b.volumes)assert.equal(d.b.volumes.filter(v=>v.doors.includes(d)).length,1,d.id)
    assert.ok(!w.blocked(d.x+d.nx*2,d.z+d.nz*2,.49),d.id)
    for(const t of d.tenants)assert.ok(t.branchHours,t.name)
  }
  for(const [d,close]of [[w.doors[2192],60],[stores.find(d=>d.tap63.key==='oneNorth'),1320],[stores.find(d=>d.tap63.key==='oneMed'),0]]){
    const t=d.tenants.find(t=>t.type==='alcohol')
    assert.equal(venueHours(t,{day:4,minutes:(close+1439)%1440}).open,true)
    assert.equal(venueHours(t,{day:4,minutes:close}).open,false)
  }
  const ids=new Set([...krastynyaEntries.map(row=>row[0]),...stores.map(d=>d.b.id)])
  for(const id of ids)for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)
  }
})

test('Старое сохранение восстанавливается в том же помещении. У прохожего координаты не переставляются',()=>{
  const barber=w.doors[103]
  const records=[...formerTaps63,[103,[barber.x,barber.z,'ПивПункт','alcohol']]]
  const renames=new Map(tapNames63)
  for(const [id,[x,z,name,type]]of records){
    const d=w.doors[id],outside={location:{x,z},money:7851,bank:4265,inventory:{'Набор пластырей':2}}
    assert.equal(updatedEntrance(w,outside),outside)
    const data={...outside,interior:{id,x,z,name,type}}
    const saved=updatedEntrance(w,data)
    assert.equal(saved.interior.id,id)
    assert.ok(dist(d,saved.interior)<2)
    const g=game(true,data)
    assert.equal(g.money,7851)
    assert.equal(g.bank,4265)
    assert.equal(g.inventory['Набор пластырей'],2)
    assert.equal(g.door?.id,id,id+' '+name)
    assert.equal(g.tenant?.name,renames.get(id)?.[1]??name)
    assert.equal(g.tenant?.type,renames.get(id)?.[3]??type)
    g.leave()
    assert.ok(!g.room&&dist(g.player,d)<3,id)
    assert.ok(!w.blocked(g.player.x,g.player.z,.362,g.player.ground),id)
  }
})

test('Прежняя отметка крыши не оставляет персонажа в воздухе у ТЦ «Ширяйково»',()=>{
  const b=w.buildings[2843],d=w.doors[697]
  assert.equal(b.addr,'улица Луначарского, 52А')
  assert.equal(b.otherAddress,'улица Луначарского, 52В')
  assert.equal(b.levels,1)
  const g=game(false,{location:{x:b.x,z:b.z,ground:9.9},high:{id:'roof_2843',below:{x:d.x+d.nx*2,z:d.z+d.nz*2,ground:0}}})
  const p=g.player
  assert.ok(!p.support&&p.ground<.4)
  assert.ok(!w.blocked(p.x,p.z,.37,p.ground))
  assert.ok(dist(p,b)<22)
})

test('К каждому торговому входу можно подойти, войти, сохраниться и выйти с клавиатуры и телефона',t=>{
  let frames=0,n=0
  for(const mobile of [false,true])for(const d of stores){
    const g=game(mobile),s=d.stairs,p=g.player,dt=mobile?1/30:1/60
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
    assert.equal(g.interaction?.[2]?.id,d.id,d.id+' '+d.tap63.key)
    if(d.tenants.length===1)g.action()
    else g.enter(d,d.tenants[0])
    assert.ok(g.room&&g.tenant===d.tenants[0],d.id)
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.explore))
    const restored=game(mobile,saved)
    assert.equal(restored.door?.id,d.id,d.id)
    assert.ok(restored.tenant===d.tenants[0])
    restored.leave()
    assert.ok(!restored.room&&dist(restored.player,d)<3,d.id)
    assert.ok(!w.blocked(restored.player.x,restored.player.z,.362,restored.player.ground),d.id)
    g.leave()
    n++
  }
  t.diagnostic(JSON.stringify({n,frames}))
})
