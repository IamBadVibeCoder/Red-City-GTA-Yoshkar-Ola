import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {railGame,routes} from '../tools/rail-trial.mjs'
import {dist} from '../src/geo/index.js'
import {touchesTrain} from '../src/life/trains.js'
import {entryAt,atPlatform} from '../src/life/rail-platform.js'
import {railLines} from '../src/story/railway.js'
import {waitRail,railWaitTarget,boardRail,railExit,railTarget,driveRail,releaseRail,restoreRail,saveRail,skipRail,railSkipTarget} from '../src/life/rail-boarding.js'

const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-6,`${x} ≉ ${y}`)
const next=(tick,predicate,frames=1600)=>{
  for(let i=0;i<frames&&!predicate();i++)tick()
  assert.ok(predicate(),'Ожидание вышло за '+frames+' кадров')
}

test('Восемь перронов. Только открытые двери со стороны перрона, плата один раз, кабина у передней двери',()=>{
  let doors=0
  for(const [k,route] of routes.entries())for(const station of route.stations){
    const {g,t,p,s,stop,isolatedTick:tick}=railGame(k,station.index)
    assert.equal(atPlatform(g)?.station,s)
    assert.equal(g.interaction?.[1],'waitRail')
    assert.ok(stop())
    for(const door of s.platforms){
      Object.assign(p,{x:door.x+door.dx*.42,z:door.z+door.dz*.42,ground:door.ground})
      assert.equal(entryAt(g)?.door,door)
      assert.equal(!!railTarget(g,true),door.coach===0&&door.exit<0)
      const cash=g.money=1300
      assert.ok(boardRail(g))
      assert.equal(boardRail(g),false)
      assert.equal(railExit(g),false)
      assert.ok(p.passenger===t&&p.rail?.mode==='boarding')
      assert.equal(g.money,cash-(k?75:40))
      tick(54)
      assert.equal(p.rail.mode,'passenger')
      assert.equal(p.rail.coach,t.coaches[door.coach])
      near(p.ground,p.rail.coach.ground+1.33)
      assert.ok(railExit(g))
      tick(48)
      assert.ok(!p.passenger&&!p.rail)
      assert.ok(dist(p,door)<.01)
      assert.ok(!touchesTrain(g.life,p.x,p.z,.34,p.ground))
      doors++
    }
  }
  assert.equal(doors,32)
})

test('Посадка на ходу, в спину вагона, через занятую площадку, без денег и в закрытые двери отменяется',()=>{
  const {g,t,p,s,stop,hints}=railGame()
  assert.ok(!boardRail(g))
  assert.ok(stop())
  g.money=74
  assert.ok(!boardRail(g)&&g.money===74&&!p.rail)
  assert.match(hints.at(-1),/75 ₽/)
  g.money=75
  t.doors=.42
  assert.ok(!boardRail(g))
  t.doors=1;t.speed=1
  assert.ok(!boardRail(g))
  t.speed=0
  const d=s.platforms[1]
  g.life.people.push({x:d.x,z:d.z,hp:100})
  assert.ok(!boardRail(g))
  g.life.people.pop()
  p.x=d.x-d.dx*4.74;p.z=d.z-d.dz*4.74
  assert.ok(!boardRail(g))
  assert.equal(g.money,75)
})

test('Занятый после начала высадки порог не переносит героя в другой вагон',()=>{
  const {g,t,p,stop,isolatedTick:tick}=railGame()
  assert.ok(stop())
  assert.ok(boardRail(g))
  tick(60)
  assert.ok(railExit(g))
  const door=p.rail.door
  tick(23)
  g.life.people.push({x:door.x,z:door.z,hp:100})
  tick(24)
  assert.ok(p.passenger===t&&p.rail?.mode==='passenger')
  assert.equal(p.rail.door,door)
  g.life.people.pop()
  assert.ok(railExit(g))
  tick(46)
  assert.ok(!p.passenger&&!p.rail&&dist(p,door)<.01)
})

test('На узком перроне Интеграла прохожий оставляет место для высадки до закрытия дверей',()=>{
  const {g,t,p,tick}=railGame(1,3)
  assert.ok(waitRail(g,-1))
  next(tick,()=>t.available)
  const passengers=g.life.people.filter(n=>n.rail?.train===t&&n.rail.waiting)
  assert.ok(passengers.length>0)
  let entering=0,leaving=0
  for(let f=0;f<340;f++){
    tick()
    for(const n of g.life.people){
      if(n.rail?.train!==t||!n.rail.pose)continue
      assert.equal(t.speed,0)
      assert.ok(t.doors>.93)
      assert.ok(n.rail.pose.ground>=0&&n.rail.pose.ground<1.53)
      if(n.rail.waiting)entering++
      else leaving++
    }
  }
  assert.ok(entering>=25&&leaving>=25)
  assert.ok(passengers.some(n=>n.embarked))
  assert.ok(g.action())
  tick(53)
  assert.ok(g.ride())
  const door=p.rail.door
  tick(49)
  assert.ok(!p.passenger&&!p.rail&&dist(p,door)<.01)
  assert.ok(g.life.people.every(n=>dist(n,p)>.66))
})

test('На исходе стоянки ждут новый рейс, поезд с закрывающимися дверями недоступен',()=>{
  const {g,t,stop}=railGame(0,0)
  assert.ok(stop())
  t.hold=3
  assert.equal(railTarget(g),null)
  const before=g.minutes
  assert.ok(waitRail(g,1))
  assert.ok(g.awaitRail&&g.minutes!==before)
  assert.ok(t.speed>0&&!t.available&&t.doors===0)
  assert.ok(!boardRail(g))
})

test('Ожидание, E у двери, сохранение, следующий перегон и выход F на Интеграле',()=>{
  const {g,t,p,s,isolatedTick:tick,voices}=railGame()
  const before=g.minutes
  assert.ok(waitRail(g,1))
  assert.ok(g.awaitRail&&g.minutes!==before)
  assert.equal(g.money,1300)
  next(tick,()=>t.available&&t.doors>.99)
  assert.equal(t.station,s)
  assert.equal(g.interaction?.[1],'rail')
  assert.ok(g.action())
  tick(145)
  assert.ok(g.driverTarget?.kind==='rail')
  next(tick,()=>t.speed>3)
  assert.ok(!railExit(g))
  assert.ok(!railTarget(g))
  assert.equal(g.interaction?.[1],'railSkip')
  const at=t.at
  const money=g.money
  g.save()
  const snapshot=JSON.parse(JSON.stringify(g.runs))
  assert.equal(snapshot.explore.transit,null)
  assert.ok(snapshot.explore.rail)
  assert.ok(!snapshot.explore.rail.route)
  assert.ok(voices.includes('rail-ticket')&&voices.includes('rail-coming-west'))
  assert.ok(voices.includes('rail-next-3'))
  g.load(true,snapshot)
  assert.ok(g.player.rail?.train===g.life.trains[1])
  assert.equal(g.player.passenger,g.player.rail.train)
  // Run.load ticks the newly restored world for 10 ms.
  near(g.player.passenger.at,at+g.player.passenger.speed*.01)
  assert.equal(g.money,money)
  assert.ok(g.action())
  assert.ok(Math.abs(g.player.passenger.at-at)>348)
  assert.equal(railSkipTarget(g),null)
  next(tick,()=>g.player.passenger?.doors>.99)
  assert.equal(g.player.rail.train.station.index,3)
  tick(100)
  assert.equal(voices.filter(n=>n==='rail-next-3').length,1)
  assert.ok(voices.includes('rail-stop-3'))
  assert.ok(g.ride())
  tick(65)
  assert.ok(!g.player.rail&&!g.player.passenger)
  assert.equal(g.money,1225)
  assert.equal(g.runs.explore.rail,null)
})

test('Нельзя срезать путь при розыске, бою или таймере. У конечной направление внутрь линии',()=>{
  const {g,t,p,stop,s,isolatedTick:tick}=railGame(1,6)
  assert.equal(waitRail(g,1),false)
  assert.equal(railWaitTarget(g)?.dir,-1)
  g.life.wanted=1
  assert.ok(!waitRail(g,-1))
  g.life.wanted=0
  assert.ok(stop())
  assert.ok(boardRail(g))
  next(tick,()=>t.speed>1)
  assert.ok(p.rail&&t.dir===-1&&t.station===t.route.stations[s.index-1])
  assert.ok(railSkipTarget(g))
  const at=t.at
  g.remaining=12
  assert.equal(skipRail(g),false)
  g.remaining=0;g.combat=true
  assert.equal(skipRail(g),false)
  g.combat=false;g.life.wanted=2
  assert.equal(skipRail(g),false)
  assert.equal(t.at,at)
})

test('Остановка на железнодорожном мосту. Герой остаётся в кабине до безопасного спуска',()=>{
  const {g,t,p,hints,isolatedTick:tick}=railGame(1,2)
  // The coach is over the river east of town. The second sample is on
  // level ground 400 metres farther along the same line.
  const place=at=>restoreRail(g,{version:1,through:true,coach:0,side:1,exit:-7.118,driver:true,at,dir:1})
  assert.ok(place(10524.2))
  assert.ok(t.coaches[0].ground>5.85)
  assert.ok(!railExit(g))
  assert.match(hints.at(-1),/спуска/)
  tick(60)
  assert.ok(t.manual&&p.rail?.mode==='driver'&&p.ground>7.45&&!t.manualDoor)
  releaseRail(g)
  assert.ok(place(10924.2)&&railExit(g))
  tick(84)
  assert.ok(!p.passenger&&!p.rail&&!t.manual)
  assert.ok(!touchesTrain(g.life,p.x,p.z,.34,p.ground))
})

test('Оба состава. G с места пассажира, розыск, ручное управление, высадка и возврат на автомат',()=>{
  for(const k of [0,1]){
    const {g,t,p,stop,isolatedTick:tick}=railGame(k,k?2:0)
    assert.ok(stop())
    g.ride()
    tick(63)
    assert.equal(p.rail.mode,'passenger')
    assert.equal(g.subtitle?.id,'rail-ticket')
    let interrupted=0
    g.sound.stopVoice=()=>{interrupted++}
    const paid=g.money
    assert.ok(g.driveTransit())
    assert.equal(interrupted,1)
    assert.equal(g.subtitle,null)
    assert.ok(t.manual&&p.rail.driver&&g.life.wanted>=2)
    assert.equal(g.money,paid)
    assert.ok(!driveRail(g)&&!skipRail(g))
    tick(58)
    assert.match(g.subtitle?.id,/^rail-(alert|protest)$/)
    assert.equal(g.interaction?.[1],'rail')
    assert.ok(g.action())
    tick(90)
    assert.ok(!p.passenger&&!p.rail&&!t.manual)
    assert.ok(!touchesTrain(g.life,p.x,p.z,.34,p.ground))
    tick(420)
    assert.ok(t.speed>0&&t.doors===0)
  }
})

test('Прямая посадка за пульт. При загрузке у передней двери нет бесплатного проезда без последствий',()=>{
  const {g,t,p,stop,isolatedTick:tick}=railGame(1,2,-1)
  assert.ok(stop())
  const d=t.station.platforms[2]
  Object.assign(p,{x:d.x,z:d.z,ground:d.ground})
  assert.equal(g.driverTarget?.kind,'rail')
  assert.ok(g.driveTransit())
  const state=JSON.parse(JSON.stringify(saveRail(g)))
  assert.ok(state.pendingDriver)
  releaseRail(g)
  assert.ok(!restoreRail(g,{...state,at:1e6}))
  assert.ok(!restoreRail(g,{...state,coach:-2}))
  assert.ok(!restoreRail(g,{...state,exit:0}))
  assert.ok(restoreRail(g,state))
  tick(85)
  assert.ok(t.manual&&p.rail.driver&&g.life.wanted>=2)
  assert.equal(g.money,1300)
  tick(142,{gas:1})
  assert.ok(t.speed>1&&!railExit(g))
  const state2=JSON.parse(JSON.stringify(saveRail(g)))
  releaseRail(g)
  assert.equal(t.manual,false)
  assert.ok(restoreRail(g,state2))
  assert.ok(t.manual&&p.rail.driver&&p.rail.coach.front)
  near(t.speed,state2.speed)
  near(t.at,state2.at)
  p.hp=0
  tick()
  assert.ok(!t.manual&&!p.rail&&!p.passenger)
})

test('Табло и проводница. Фразы локальны, кадры MP3 соответствуют длительности субтитров',t=>{
  const paths=new Set()
  let seconds=0,bytes=0
  for(const line of railLines){
    assert.match(line.voice,/^voices\/train\/rail-[a-z0-9-]+\.mp3$/)
    const audio=readFileSync(new URL('../public/'+line.voice,import.meta.url))
    const offset=audio.indexOf('Info')
    assert.ok(offset>13)
    const frames=audio.readUInt32BE(offset+8)
    near(line.duration,frames*576/24000)
    assert.ok(audio.length>8000)
    assert.ok(line.text&&line.speaker)
    assert.ok(!paths.has(line.voice))
    paths.add(line.voice)
    seconds+=line.duration
    bytes+=audio.length
  }
  assert.equal(paths.size,23)
  assert.deepEqual([...paths].sort(),readdirSync(new URL('../public/voices/train/',import.meta.url))
    .filter(x=>x.startsWith('rail-')).map(x=>'voices/train/'+x).sort())
  t.diagnostic(paths.size+' записей, '+seconds.toFixed(1)+' с, '+bytes+' байт')
})
