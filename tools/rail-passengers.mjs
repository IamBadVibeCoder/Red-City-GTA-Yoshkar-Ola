// End-to-end passenger exercise using Run.step. No trip is completed by
// writing the train's position or driving player state between platforms.
import assert from 'node:assert/strict'
import {railGame,routes} from './rail-trial.mjs'
import {touchesTrain} from '../src/life/trains.js'
import {waitRail,railSkipTarget,releaseRail,restoreRail,railExit} from '../src/life/rail-boarding.js'
import {dist} from '../src/geo/index.js'

function until(tick,predicate,limit=1400){
  let frames=0
  while(!predicate()&&frames<limit){tick();frames++}
  assert.ok(predicate(),'Перрон не готов через '+limit+' кадров')
  return frames/30
}

function boarding(service,station){
  const i=station.index
  const {g,t,p,s,tick}=railGame(service,i)
  const dir=i>=3?-1:1
  assert.equal(g.interaction?.[1],'waitRail')
  assert.ok(waitRail(g,dir))
  const seconds=until(tick,()=>t.available)
  const queue=g.life.people.filter(n=>n.rail?.waiting&&n.rail.train===t)
  const visitors=new Set()
  assert.ok(queue.length>0&&queue.every(n=>n.rail.station===s),s.name+' очередь')
  for(let j=0;j<(service?340:406);j++){
    tick()
    for(const n of g.life.people){
      if(n.rail?.train===t&&n.rail.aim)visitors.add(n)
      if(!n.rail&&!n.walk?.segment?.railWalk)continue
      if(n.rail?.crossing)continue
      assert.ok(!touchesTrain(g.life,n.x,n.z,.303,n.ground),s.name+' перрон')
    }
  }
  assert.ok(visitors.size>0&&queue.some(n=>n.embarked))
  until(tick,()=>g.interaction?.[1]==='rail',service?20:70)
  assert.equal(g.interaction?.[1],'rail')
  assert.ok(g.action())
  tick(53)
  assert.ok(p.passenger===t&&p.rail?.mode==='passenger')
  const cash=service?1225:1260
  assert.equal(g.money,cash)
  assert.equal(g.runs.explore.rail.at,t.at)
  assert.ok(g.ride())
  tick(49)
  assert.ok(!p.passenger&&!p.rail&&!g.runs.explore.rail)
  assert.equal(g.money,cash)
  assert.ok(!touchesTrain(g.life,p.x,p.z,.34,p.ground))
  console.log(service,i,s.name,'прибыл за',seconds.toFixed(2),'с, сели',queue.filter(n=>n.embarked).length,
    'из',queue.length,'вышли',visitors.size,'касса',1300-g.money)
}

function ride(origin,dir){
  const {g,t,p,tick,voices}=railGame(1,origin,dir)
  assert.ok(waitRail(g,dir))
  until(tick,()=>t.available&&t.doors>.99)
  tick(15)
  assert.ok(g.action())
  tick(65)
  const names=[t.station.name]
  for(let next=origin+dir;next>=0&&next<=6;next+=dir){
    until(tick,()=>railSkipTarget(g))
    tick(92)
    assert.equal(g.interaction?.[1],'railSkip')
    assert.ok(g.action())
    assert.equal(g.player.passenger,t)
    assert.ok(!railSkipTarget(g)&&!t.available)
    assert.ok(Math.abs(t.station.at-t.at)<348)
    until(tick,()=>t.available&&t.doors>.99)
    tick(45)
    assert.equal(t.station.index,next)
    assert.equal(g.interaction?.[1],'rail')
    assert.equal(g.money,1225)
    assert.equal(voices.filter(n=>n==='rail-next-'+next).length,1)
    assert.equal(voices.filter(n=>n==='rail-stop-'+next).length,1)
    assert.ok(!g.life.wanted&&p.hp===100)
    names.push(t.station.name)
  }
  g.ride()
  tick(48)
  assert.ok(!p.passenger&&!p.rail)
  assert.equal(g.money,1225)
  console.log(names.join(' → '),voices.length,'объявлений, городское время',g.minutes.toFixed(1))
}

// Separate survey of stopped manual trains between stations. Track geometry,
// water, bridge heights and obstacles can legitimately prohibit an exit.
function sampleExits(service,count=120){
  const {g,t,p,isolatedTick:tick}=railGame(service,service?2:0)
  const denied=[]
  for(let i=0;i<count;i++){
    releaseRail(g)
    const at=t.route.east+14+(t.route.west-t.route.east-28)*(i+.58)/count
    const dir=i%2?-1:1
    assert.ok(restoreRail(g,{version:1,through:!!service,coach:0,side:1,exit:-7.118,driver:true,at,dir}))
    if(!railExit(g)){
      denied.push(Math.round(t.at))
      continue
    }
    const door=p.rail.door
    tick(85)
    assert.ok(!p.rail&&!p.passenger)
    assert.ok(dist(p,door)<.001)
    assert.ok(!touchesTrain(g.life,p.x,p.z,.34,p.ground))
    assert.ok(!g.world.blocked(p.x,p.z,.34,p.ground))
  }
  console.log(service,'высадка',count-denied.length,'из',count,'мест, закрытые места',denied)
}
for(const [service,route] of routes.entries()){
  for(const s of route.stations)boarding(service,s)
  sampleExits(service)
}
ride(0,1)
ride(6,-1)
