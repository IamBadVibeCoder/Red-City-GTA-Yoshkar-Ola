import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,targetFor} from '../src/geo/places.js'
import {District} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {updatedEntrance} from '../src/room-snapshot.js'
import {gradedBuilding} from '../src/render/grade-buildings.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),main=w.doors[1773],outside=w.sites.eshpaya61.school.extra
const t=main.tenants[0]
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
await warmRooms()


test('Гимназия №4 на Эшпая, 156 — у двух корпусов общая карточка и разные выходы',()=>{
  assert.equal(outside.alternate,main.id)
  assert.equal(w.blocked(outside.x,outside.z,.45),false)
  assert.ok(Math.abs(dist(outside,outside.retailEntry.p)-.84)<1e-8)
  assert.ok(dist(outside.stairs.at(0,0),outside.retailEntry.p)<1e-8)
  assert.equal(main.b.id,19536)
  assert.equal(outside.b.id,286)
  assert.equal(w.buildings[19537].doors.length,0)
  assert.equal(outside.retailEntry.door,main)
  assert.equal(outside.retailEntry.tenant,t)
  assert.equal(t.type,'school')
  assert.equal(w.pois.filter(q=>q===t).length,1)
  assert.equal(directory(w).filter(a=>a.label===t.name&&a.door===main).length,1)
  for(const d of [main,outside,w.doors[397]]){
    assert.ok(approachPath(w,d)?.path.length>=2)
    const p=targetFor(w,{door:d},main),y=w.floor(p.x,p.z,d.stairs.height)
    assert.ok(dist(p,d)<2.87)
    assert.ok(!w.blocked(p.x,p.z,.47,y))
  }
})

test('Прежние координаты гимназии и Радуги заменяются только в сохранениях внутри',()=>{
  for(const [id,x,z]of [[1773,-658.957,-193.256],[397,-384.652,-451.751]]){
    const d=w.doors[id],{name,type}=d.tenants[0]
    const location={x,z},saved={location,interior:{id,x,z,name,type},money:8211}
    const moved=updatedEntrance(w,saved)
    assert.equal(moved.interior.id,d.id)
    assert.ok(dist(moved.interior,d)<.01)
    assert.ok(dist(moved.location,d)<1.17)
    assert.equal(moved.money,saved.money)
    const free={location,money:saved.money}
    assert.equal(updatedEntrance(w,free),free)
  }
  for(const id of [125,126,127,130,285,286,3098,779,19536,19537])for(const detail of [false,true]){
    const g=new District(w)
    gradedBuilding(g,w.buildings[id],detail)
    const a=[...g.batches.values()]
    assert.ok(a.some(q=>q.pos.length>36),id)
    assert.ok(a.every(q=>q.pos.every(Number.isFinite)&&q.rgb.every(Number.isFinite)&&q.tex.every(Number.isFinite)),id)

  }
})
test('Гимназия и магазин тканей — подъём по лестнице, сохранение и выход через каждую дверь на ПК и телефоне',a=>{
  let frames=0
  for(const d of [main,outside,w.doors[397]])for(const mobile of [false,true]){
    const g=game(mobile),p=g.player,dt=mobile?1/30:1/60
    const tenant=d.retailEntry?.tenant||d.tenants[0],s=d.stairs
    const foot=s.at(0,s.depth+.49)
    Object.assign(p,{...foot,car:null,ground:0,y:0,speed:0})
    const dest=s.at(0,.92)
    for(let i=0;i<500&&dist(p,dest)>.088;i++){
      const prev=p.ground
      g.cameraYaw=Math.atan2(dest.x-p.x,p.z-dest.z)
      g.step(dt,mobile?{forward:.83,runBlend:.21}:{forward:1})
      frames++
      assert.ok(!p.climb&&!p.y&&Math.abs(prev-p.ground)<.145,d.id+' шаг '+i)
    }
    assert.ok(dist(p,dest)<.158,d.id+' '+[p.x,p.z,p.ground])
    assert.equal(g.interaction?.[2]?.id,d.id)
    g.action()
    assert.ok(g.room&&g.tenant===tenant)
    const other=d===main?outside:d===outside?main:null
    assert.ok(g.otherExit===other)
    g.save()
    const resumed=game(mobile,JSON.parse(JSON.stringify(g.runs)))
    assert.equal(resumed.door?.id,d.id)
    assert.ok(resumed.tenant===tenant&&resumed.otherExit===other)
    resumed.leave(true,false,other)
    assert.ok(dist(resumed.player,other||d)<3&&!resumed.room)
    assert.ok(!w.blocked(resumed.player.x,resumed.player.z,.362,resumed.player.ground))
    g.leave()
    assert.ok(dist(g.player,d)<3)
  }
  a.diagnostic(JSON.stringify({frames}))
})

test('Аромат на Эшпая, 135 работает ежедневно с 9 до 21 и открывает салон с букетами',async()=>{
  const {venueHours}=await import('../src/geo/opening-hours.js')
  const d=w.sites.eshpaya61.aromat,t=d.tenants[0]
  assert.equal(d.id,w.sites.eshpaya61.first+9)
  assert.equal(t.name,'Аромат')
  assert.equal(t.type,'florist')
  assert.equal(d.b.addr,'улица Якова Эшпая, 135')
  for(let day=0;day<7;day++)for(const [minutes,open]of [[539,false],[540,true],[1259,true],[1260,false]]){
    assert.equal(venueHours(t,{day,minutes}).open,open)
  }
  const g=game(true)
  Object.assign(g.player,{...d.stairs.at(0,.82),ground:d.stairs.height,y:0,speed:0})
  g.enter(d,t)
  assert.ok(g.room?.scene.getObjectByName('Букеты').geometry.index.count>18000)
  g.leave()
  assert.ok(dist(g.player,d)<3)
})

test('Профиль двора сохраняет старые номера и исходные координаты входов',()=>{
  const north=w.sites.eshpaya61
  assert.equal(north.count,10)
  const ids=[
    [130,[2992,null,2993,2994]],[285,[3242,null,3243,3244]],
    [127,[null,null]],[125,[2984,null]],[126,[2985,null,2986,2987]],
    [3098,[5139,null]],[779,[4118,null,4119]]
  ]
  let changed=0,added=0
  for(const [house,keys]of ids){
    const b=w.buildings[house]
    const doors=b.doors.filter(d=>d.porch).sort((a,b)=>a.porch.stairNo-b.porch.stairNo)
    assert.equal(b.structure,'brick')
    assert.equal(b.surveyedPorches,keys.length)
    assert.equal(doors.length,keys.length)
    for(const [i,d]of doors.entries()){
      assert.equal(d.porch.stairNo,i+1)
      if(keys[i]===null){
        assert.ok(d.id>=north.first&&d.id<north.first+8)
        added++
      }else{
        assert.equal(d.id,keys[i])
        if(d.id===2984)assert.ok(dist(d.previousPorch,{x:-486.39389,z:-355.69522})<.001)
        const {x,z}=d.previousPorch
        const data={location:{x,z},interior:{id:d.id,name:'Подъезд',type:'residential',x,z}}
        const saved=updatedEntrance(w,data)
        const street={location:{x,z}}
        assert.equal(updatedEntrance(w,street),street)
        assert.equal(saved.interior.id,d.id)
        if(dist(d.previousPorch,d)>=2)assert.ok(dist(saved.interior,d)<.01)
        changed++
      }
    }
  }
  assert.equal(changed,13)
  assert.equal(added,8)
})
