import test from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {approachPath} from '../src/geo/walk.js'
import {directory,targetFor} from '../src/geo/places.js'
import {businessHours,closedAt} from '../src/geo/opening-hours.js'
import {District,building} from '../src/render/buildings.js'
import {Run} from '../src/run.js'
import {warmRooms} from '../src/venue-loader.js'
import {makeRoom} from '../src/indoors/index.js'
import {access} from './floor-access.js'
import {checkBounds} from './interior-bounds.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),main=w.doors[2244],outside=w.doors[9120]
const t=main.tenants[0]
const branches=[
  [382,'улица Чехова, 21','07:30','07:30-15:00'],
  [216,'улица Свердлова, 40А','07:30','08:00-13:00'],
  [2081,'улица Эшкинина, 4Б','07:30','08:00-15:00'],
  [2167,'улица Прохорова, 34','08:00','08:00-15:00'],
  [1834,'улица Кирова, 11','08:00','08:00-15:00']
]
const game=(mobile,saved={})=>{
  const g=new Run({world:w,mobile,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved)
  g.day=4
  g.minutes=689
  return g
}
await warmRooms()

test('Городской стационар на Волкова, 104 сохраняет прежнюю метку и два подхода',()=>{
  assert.equal(main.b.id,29916)
  assert.equal(main.b.addr,'улица Волкова, 104')
  assert.equal(main.x.toFixed(2),'515.49')
  assert.equal(main.z.toFixed(2),'-780.06')
  assert.equal(outside.b,main.b)
  assert.ok(dist(main,outside)>26)
  assert.equal(outside.alternate,main.id)
  assert.equal(outside.retailEntry.tenant,t)
  assert.equal(outside.retailEntry.door,main)
  assert.equal(outside.tenants.length,0)
  assert.equal(w.pois.filter(x=>x===t).length,1)
  assert.equal(businessHours(t).rule,'24/7')
  for(const d of [main,outside]){
    assert.ok(!closedAt({day:3,minutes:226},d,t))
    assert.ok(approachPath(w,d)?.path.length>=2)
    const p=targetFor(w,{door:d},main),y=w.floor(p.x,p.z,d.stairs.height)
    assert.ok(dist(p,d)<2.87)
    assert.ok(Math.abs(y-d.stairs.height)<.01)
    assert.ok(!w.blocked(p.x,p.z,.47,y))
  }
  assert.equal(directory(w).filter(a=>a.label===t.name&&a.door===main).length,1)
})

test('Адреса и часы всех пяти детских поликлиник проверяются по отдельности',()=>{
  for(const [id,address,weekday,saturday] of branches){
    const d=w.doors[id],a=d.tenants[0]
    assert.equal(a.addr||d.b.addr,address)
    assert.equal(businessHours(a).rule,`Mo-Fr ${weekday}-18:00; Sa ${saturday}`)
    assert.ok(!closedAt({day:4,minutes:745},d,a),address)
    assert.ok(closedAt({day:4,minutes:1212},d,a),address)
  }
  assert.equal(w.doors[382].b.addr,'улица Волкова, 96')
  assert.equal(w.doors[673].b.addr,'Медицинская улица, 10')
})

test('Семь общедоступных залов с местами для ожидания, стойкой и учебным терминалом',()=>{
  const codes=new Set()
  for(const id of [2244,673,...branches.map(a=>a[0])]){
    const d=w.doors[id],a=d.tenants[0],r=makeRoom(d,a)
    try{
      const k='d'+id
      assert.equal(r.profile.paediatric,true,k)
      assert.equal(r.profile.family,'care')
      assert.equal(r.profile.evidence,id===382?'hall':a.type==='hospital'?'part':'analogue')
      codes.add(r.profile.code)
      const reach=access(r)
      assert.ok(reach(r.counter)&&reach(r.exit)&&reach(r.objects[0]),k)
      assert.ok(r.waiting.length&&r.objects[0].station,k)
      for(const m of r.scene.children)if(m.isMesh&&m.isInstancedMesh){
        assert.ok(m.instanceMatrix.array.every(Number.isFinite),k)
        checkBounds(m,r,k)
      }
    }finally{r.dispose()}
  }
  assert.equal(codes.size,7)
})

test('Оба крыльца стационара и поликлиника №1 доступны пешком, сохранение и выбор выхода работают',a=>{
  let frames=0
  for(const d of [main,outside,w.doors[382]])for(const mobile of [false,true]){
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
    assert.ok(g.room?.profile.paediatric&&g.tenant===tenant)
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

test('Фасады обоих стационаров и поликлиники №1 загружаются в обоих уровнях детализации',a=>{
  for(const id of [2244,673,382]){
    const b=w.doors[id].b
    let fine=0
    for(const detail of [true,false]){
      const g=new District(w)
      building(g,b,detail)
      let triangles=0
      for(const batch of g.batches.values()){
        assert.ok(batch.pos.every(Number.isFinite)&&batch.tex.every(Number.isFinite))
        assert.ok(batch.idx.every(k=>k>=0&&k*3<batch.pos.length))
        triangles+=batch.idx.length/3
      }
      if(detail){
        fine=triangles
        assert.ok(fine<25000)
        assert.ok(g.signs.some(s=>/ДЕТСКАЯ/.test(s[0])))
      }else{
        assert.ok(triangles>400&&triangles<fine*.671)
        a.diagnostic(JSON.stringify({id,fine,far:triangles}))
      }
    }
  }
})
