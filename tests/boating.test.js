import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {boatCourse,boatClear,steerBoat,boarding,mooring,price} from '../src/boating.js'
import {stage,stageAt} from '../src/geo/landing-stage.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
function begin(at=boarding,money=1200,saved=null){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,saved||{explore:{location:at,money}})
  return g
}
function run(g,n,keys={}){
  for(let i=0;i<n;i++)g.step(1/30,keys)
}
function board(g){
  assert.equal(g.interaction?.[1],'pedal')
  g.action()
  assert.ok(g.player.boat)
  assert.ok(dist(g.player,mooring)<.001)
  assert.ok(!g.canTravel&&!g.player.car)
  assert.equal(g.nearCar,null)
  run(g,142)
  assert.equal(g.player.boat.launch,1)
  assert.ok(boatClear(world,g.player.x,g.player.z,g.player.yaw))
}
test('Прокат доступен прямо с понтона, у киоска с сохранённым билетом и после восстановления, расчёт один раз',()=>{
  let g=begin(boarding,price-1)
  g.action();assert.ok(!g.player.boat&&g.money===price-1)
  g=begin(stageAt(17.91,1.52))
  assert.equal(g.interaction?.[1],'ticket')
  g.action()
  assert.equal(g.money,1200-price)
  assert.ok(g.boatPass&&g.waterTarget)
  g.save()
  g=begin(null,null,structuredClone(g.runs))
  assert.ok(g.boatPass)
  Object.assign(g.player,boarding)
  board(g)
  assert.equal(g.money,1200-price)
  g.changeView();assert.ok(g.player.boat.inside)
  run(g,150,{gas:1,fire:true})
  const at={...g.player}
  g.save()
  g=begin(null,null,structuredClone(g.runs))
  assert.equal(dist(at,g.player),0)
  assert.ok(g.player.boat.inside&&!g.weapon)
  assert.ok(g.player.boat.speed===0)
  g.ride();assert.ok(g.player.boat.confirm>g.t)
  g.ride()
  run(g,191)
  assert.equal(g.player.boat,null)
  assert.ok(dist(g.player,boarding)<.01)
  assert.equal(g.player.ground,stage.floating)
  assert.ok(!world.wet(g.player.x,g.player.z))
  assert.equal(g.money,1200-price)
})
test('Совместимость габаритов катамарана с реальными мостами и понтоном',()=>{
  for(const b of world.sites.riverBridges){
    // The central bridge was surveyed off-centre. Cross through the
    // middle of its open span, then test each actual support separately.
    const t=b.walk?b.length*.5:(b.joints[1]+b.joints[2])*.5
    for(let v=b.left-2;v<b.right+2;v+=.31){
      const a=b.at(t,v)
      assert.ok(boatClear(world,a.x,a.z,b.angle+Math.PI),'span '+b.id)
    }
    for(const joint of b.id===92?b.joints:b.joints.slice(1,-1)){
      const a=b.at(joint,b.walk?0:b.id===117?3.611:(b.median+b.right)*.5)
      assert.ok(!boatClear(world,a.x,a.z,b.angle))
    }
    if(b.id===92){
      const a=b.at(b.length*.381,(b.median+b.right)*.5)
      assert.ok(!boatClear(world,a.x,a.z,b.angle),'former course crosses a real pier')
    }
  }
  assert.ok(!boatClear(world,mooring.x,mooring.z,mooring.yaw))
})
test('Семь буёв достижимы с обычным рулём и газом на разных частотах кадров',()=>{
  for(const hz of [18,30,60]){
    const g=begin()
    board(g)
    g.action()
    assert.ok(g.player.boat.race)
    let crossed=0,restored=false
    const dt=1/hz
    for(let i=0;i<hz*132;i++){
      const b=g.player.boat
      if(!b.race)break
      const t=boatCourse[b.race.gate]
      assert.deepEqual(t,g.waterTarget)
      const yaw=Math.atan2(t.x-b.x,b.z-t.z)
      const a=Math.atan2(Math.sin(yaw-b.yaw),Math.cos(yaw-b.yaw))
      g.t+=dt
      g.go(dt,{gas:Math.abs(a)>1.16?.14:1,steer:Math.max(-1,Math.min(1,2.52*a-.35*b.yawSpeed))})
      if(!b.race||b.race.gate!==crossed){
        crossed++
        if(crossed===3){
          g.save()
          g.load(true,structuredClone(g.runs))
          assert.equal(g.player.boat.race.gate,3)
          restored=true
        }
      }
      assert.ok(boatClear(world,g.player.x,g.player.z,g.player.yaw))
    }
    assert.ok(restored&&g.boatBest&&crossed===7,JSON.stringify({hz,crossed,boat:g.player.boat}))
    assert.equal(g.money,1200-price+675)
    assert.equal(g.player.boat.race,null)
    console.log(hz,g.boatBest)
  }
})
test('Якорь и движение назад позволяют отойти от мелководья, сквозь сушу пройти нельзя',()=>{
  const b={x:927,z:-220,yaw:-Math.PI*.5,speed:0,helm:0,yawSpeed:0,crank:0}
  for(let j=0;j<800;j++){
    steerBoat(world,b,1/30,{gas:1})
    assert.ok(boatClear(world,b.x,b.z,b.yaw))
  }
  const x=b.x
  assert.ok(Math.abs(b.speed)<.26)
  for(let j=0;j<100;j++)steerBoat(world,b,1/30,{gas:-1})
  assert.ok(b.x>x+3)
  for(let j=0;j<60;j++)steerBoat(world,b,1/30,{handbrake:true})
  assert.ok(Math.abs(b.speed)<.002)
})
test('Время гонки истекает без выплаты и без нового старта на том же билете',()=>{
  const g=begin()
  board(g)
  g.action()
  const b=g.player.boat
  b.race.seconds=130.98
  run(g,2)
  assert.equal(g.money,1200-price)
  assert.equal(g.boatBest,0)
  assert.ok(!b.race)
  assert.equal(g.interaction[1],'land')
  g.action()
  assert.ok(b.returning)
  run(g,232)
  assert.equal(g.player.boat,null)
})
test('Смена мест плавная, при загрузке не портится снимок и повторно не списываются деньги',()=>{
  const g=begin()
  g.action();run(g,33)
  assert.ok(g.player.boat.transfer)
  for(const n of [10,38,81]){
    g.save()
    const snap=g.runs.explore.boat,old=structuredClone(snap)
    g.load(true,g.runs)
    assert.deepEqual(snap,old)
    run(g,n)
  }
  assert.equal(g.money,1200-price)
  const b=g.player.boat
  assert.ok(b.launch===1&&!b.transfer)
  run(g,67,{gas:.78,steer:.42})
  const origin={...b}
  g.ride()
  if(!b.approach)g.ride()
  assert.ok(b.approach&&!b.approach.skip)
  assert.equal(dist(b,origin),0)
  let resume=false
  for(let i=0;i<379&&g.player.boat;i++){
    const prev={...g.player.boat}
    if(i===14){g.save();g.load(true,g.runs);resume=true}
    run(g,1)
    if(g.player.boat)assert.ok(dist(prev,g.player.boat)<.116)
  }
  assert.ok(resume&&!g.player.boat)
  assert.equal(g.money,1200-price)
})
test('Кисти и подошвы пяти пассажиров разных пропорций остаются на опорах за полный оборот',async()=>{
  const results=(await import('../tools/boat-fit.mjs')).inspectBoat()
  assert.equal(results.length,5)
  for(const a of results){
    assert.equal(a.count,48)
    assert.ok(a.hand<.001&&a.foot<.001&&a.bench<.005)
  }
})
test('Экипаж замечает пловца, меняет курс и не задевает его',async()=>{
  const {riverLife,cruisePoint}=await import('../src/river-life.js')
  const g=begin()
  for(let i=0;i<3;i++){
    const b=g.boats[i]
    const destination=cruisePoint(i,b.s+15)
    Object.assign(g.player,destination,{swimming:true})
    let watch=false
    for(let n=0;n<30*23;n++){
      g.t+=1/30
      riverLife(g,1/30)
      if(!watch&&b.alert)watch=true
      assert.ok(dist(b,g.player)>2.16)
      assert.ok(boatClear(world,b.x,b.z,b.yaw))
    }
    assert.ok(watch)
  }
})
