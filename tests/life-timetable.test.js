import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life/index.js'
import {busModel,transitName} from '../src/life/transit-doors.js'
import {cityHours} from '../src/life/commute.js'
import {publicLines,dispatchTransit,stepTransit,resumeTransit,saveTransit} from '../src/life/transit.js'
import {passage,runsAt,scheduledTrip} from '../src/life/timetable.js'
import {connections,journeys} from '../src/life/connections.js'
import {destination} from '../src/vehicles/route-panel.js'
import {world,railGame} from '../tools/rail-trial.mjs'
import {waitRail,boardRail,driveRail} from '../src/life/rail-boarding.js'
import {departureBoard} from '../src/indoors/station-board.js'
import {makeView} from '../src/life/streaming.js'
import {railOpen} from '../src/life/rail-schedule.js'

const visit=k=>connections({world}).byKey.get(k)
const check=(day,minutes,key)=>{
  const {line,stop}=visit(key)
  return passage({day,minutes},line,stop)
}
const player=q=>({x:q.wait.x,z:q.wait.z,yaw:0,speed:0})

test('Остановки. Утром и вечером доступны свои направления. После полуночи отправлений нет',()=>{
  const keys=['10','М11','М12','М2','7','М8','2А','2А','3-П','6-П','7-П','10-П','24-П']
  keys.push('1','М5','6')
  assert.deepEqual(publicLines.slice(0,16).map(l=>l.ref),keys)
  for(const entry of connections({world}).entries.filter(e=>e.line.shuttle&&publicLines.indexOf(e.line)<23)){
    for(const day of [0,1,2,3,6]){
      assert.equal(runsAt({day,minutes:359},entry.line,entry.stop),false)
      assert.equal(runsAt({day,minutes:360},entry.line,entry.stop),true)
      assert.equal(runsAt({day,minutes:1320},entry.line,entry.stop),true)
      assert.equal(runsAt({day,minutes:1321},entry.line,entry.stop),false)
    }
  }
  for(const entry of connections({world}).entries){
    const {line,stop}=entry
    for(let day=0;day<7;day++){
      const life={day,minutes:120}
      assert.equal(runsAt(life,line,stop),false,entry.key)
      const morning=passage(life,line,stop)
      assert.ok(morning.wait>0&&morning.next,entry.key)
      assert.equal(runsAt(life,line,stop,morning.wait-.1),false)
      assert.equal(runsAt(life,line,stop,morning.wait),true)
    }
  }
  assert.equal(check(0,355,'12/59').next,'06:01')
  assert.equal(check(0,1264,'12/59').open,true)
  assert.equal(check(0,1265,'12/59').open,false)
  assert.equal(check(1,1260,'12/59').open,false)
  assert.equal(check(1,358,'12/30').open,true)
  assert.equal(check(0,358,'12/30').open,false)
  assert.equal(check(0,8*60,'4/0').open,true)
  assert.equal(check(0,12*60,'4/0').next,'15:36')
  assert.equal(check(1,13*60,'4/0').wait,2*1440+348-13*60)
  assert.equal(check(1,13*60,'4/0').timetable,'')
})

test('Маршрутки обычных и средних классов сохраняют кузов, номер и остановку при смене дня',()=>{
  const roster=[
    [16,0,480,['vector','vector','lineCab']],
    [17,0,678,['lineCab','vector','lineCab']],
    [18,18,480,['stepCab','stepCab','stepCab']],
    [18,19,480,['midCab','midCab','stepCab']],
    [19,19,845,['stepCab','midCab','stepCab']],
    [20,19,480,['lineCab','lineCab','lineCab']],
    [21,19,480,['lineCab','lineCab','lineCab']],
    [22,0,480,['midCab','midCab','lineCab']],
  ]
  for(const [id,day,minutes,expected] of roster){
    const life=new Life(world,{quality:0,seed:191}),e=visit(id+'/0')
    const p=life.player=player(e)
    Object.assign(life,{day,minutes,crowd:cityHours(day,minutes)})
    life.view=makeView(life,p,true)
    assert.ok(life.requestService(e.platform,e.key))
    for(const style of expected){
      life.time+=25
      dispatchTransit(life,p)
      const car=life.cars.pop()
      assert.ok(car,id+' scheduled')
      assert.equal(busModel(car),style,id+' day '+day)
      assert.equal(transitName(car),'Маршрутка')
      const data=JSON.parse(JSON.stringify(saveTransit({passenger:car})))
      const after=new Life(world,{quality:0})
      after.day=day+1
      const rider={x:car.x,z:car.z}
      assert.equal(resumeTransit(after,rider,data),true)
      assert.equal(busModel(rider.passenger),style)
      assert.equal(rider.passenger.routeNumber,car.routeNumber)
      assert.equal(rider.passenger.next===car.next,true)
    }
  }
})

test('После последнего рейса не спавнятся автобусы у знака, касса и пересадки не обещают посадку',()=>{
  const life=new Life(world,{quality:0,seed:53})
  const q=visit('8/22'),end=visit('12/4'),p=life.player=player(q)
  life.minutes=120;life.day=2
  life.update(1/30,p)
  assert.equal(life.servingStop(q.platform,q.stop),false)
  for(let j=0;j<560;j++){
    life.update(1/30,p)
    assert.ok(!life.people.some(n=>n.waiting))
  }
  for(let i=0;i<60;i++){
    life.time+=10
    dispatchTransit(life,p)
  }
  assert.ok(!life.cars.some(c=>c.transit))
  assert.ok(!life.people.some(p=>p.waiting))
  const rows=life.departures(q.platform)
  assert.ok(rows.length&&rows.every(r=>r.state==='closed'&&r.timing.wait>0))
  assert.equal(life.requestService(q.platform,q.key),false)
  assert.equal(journeys(life,p,end.wait,q.platform).length,0)
  life.day=0;life.minutes=9*60
  assert.equal(life.servingStop(q.platform,q.stop),true)
  const plans=journeys(life,p,end.wait,q.platform)
  assert.ok(plans.length)
  assert.ok(plans.every(plan=>scheduledTrip(life,plan.legs)))
  const late={minutes:18*60,day:0}
  const transfer=visit('11/22')
  assert.equal(scheduledTrip(late,[{kind:'ride',line:transfer.line,from:transfer,seconds:121}]),true)
  assert.equal(scheduledTrip(late,[{kind:'walk',distance:500},{kind:'ride',line:transfer.line,from:transfer,seconds:121}]),false)
})

test('Билет, кресло и прежние индексы сохраняются после окончания дня, угнанный транспорт тоже остаётся',()=>{
  for(const [i,line]of publicLines.entries()){
    const life=new Life(world,{quality:0,seed:191}),e=visit(i+'/0')
    const p=life.player=player(e)
    life.minutes=990;life.day=0
    const timing=passage(life,line,e.stop)
    if(!timing.open){
      life.minutes+=timing.wait
      life.day=Math.floor(life.minutes/1440)
      life.minutes%=1440
    }
    life.view=makeView(life,p,true)
    assert.ok(life.requestService(e.platform,e.key),line.ref)
    dispatchTransit(life,p)
    const car=life.cars.find(c=>c.line===line)
    assert.ok(car,line.ref)
    p.passenger=car
    Object.assign(p,{x:car.x,z:car.z})
    life.requestService(null)
    life.minutes=40;life.day=1
    stepTransit(life,car,p,1/30)
    assert.ok(!car.offDuty&&p.passenger===car)
    const data=JSON.parse(JSON.stringify(saveTransit(p)))
    assert.equal(data.route,i)
    const restored=new Life(world,{quality:0})
    restored.minutes=40;restored.day=1
    p.passenger=null
    assert.ok(resumeTransit(restored,p,data),i+' '+line.ref)
    const vehicle=p.passenger
    assert.equal(vehicle.line,line)
    restored.update(1/30,p)
    assert.ok(!vehicle.offDuty&&restored.cars.includes(vehicle))
    p.passenger=null
    vehicle.nextLook=0
    stepTransit(restored,vehicle,p,1/30)
    assert.equal(vehicle.offDuty,true)
    assert.equal(destination(vehicle),'В депо')
    vehicle.seized=vehicle.driven=true
    p.car=vehicle
    stepTransit(restored,vehicle,p,1/30)
    assert.ok(restored.cars.includes(vehicle))
    assert.equal(destination(vehicle),'Нет посадки')
  }
})

test('Два железнодорожных пути отдыхают ночью. Явное ожидание вызывает поезд и сохраняет билет после смены суток',()=>{
  for(const [k,i,dir,minute]of [[0,0,1,430],[1,1,-1,471],[1,6,-1,396],[1,2,-1,459],[1,2,1,1040]]){
    const {g,t,isolatedTick:tick}=railGame(k,i,dir)
    g.minutes=g.life.minutes=1428
    tick(2)
    assert.equal(railOpen(g,t),false)
    const old=t.at
    tick(60)
    assert.ok(t.sleeping&&!t.available&&t.at===old&&!t.speed&&!t.doors)
    assert.equal(boardRail(g),false)
    const cash=g.money
    assert.ok(waitRail(g,dir))
    assert.equal(g.minutes,minute)
    assert.equal(g.day,1)
    assert.equal(g.money,cash)
    for(let n=0;n<1500&&t.doors<.94;n++)tick()
    assert.ok(boardRail(g),[k,i,dir].join('/'))
    tick(66)
    assert.equal(g.money,cash-(k?75:40))
    g.minutes=g.life.minutes=50
    tick(1030)
    assert.equal(t.sleeping,false)
    assert.equal(g.player.passenger,t)
    assert.ok(driveRail(g))
    tick(135)
    assert.ok(t.manual&&!t.sleeping)
  }
})

test('Вокзальное табло меняется по сезону и учитывает парные направления у Куяра',()=>{
  const state=departureBoard('rail')
  state.tick(16*60,0)
  assert.equal(state.rows[0].name,'Яранск')
  assert.equal(state.rows[0].clock,'17:20')
  state.tick(16*60,4)
  assert.equal(state.rows[0].name,'Лесная')
  assert.equal(state.rows[0].voice,null)
  state.tick(1150,3)
  assert.equal(state.rows[0].name,'Москва')
  const board=departureBoard('kuyar')
  board.tick(60,0)
  assert.deepEqual(board.rows.map(r=>r.clock),['07:51','10:54','16:59','17:58'])
})

test('Субботний рейс 319-П, дневное окно 21-С и возвращение 136-П к высадке',()=>{
  const terminal=(ref,i,day,minutes)=>{
    const line=publicLines.find(l=>l.ref===ref)
    return passage({minutes,day},line,line.stops[i])
  }
  assert.equal(terminal('319-П',0,1,1200).open,true)
  assert.equal(terminal('319-П',0,2,1200).open,false)
  assert.equal(terminal('319-П',0,1,1201).next,'06:00')
  assert.equal(terminal('319-П',10,1,1230).open,true)
  assert.equal(terminal('319-П',10,2,1230).open,false)
  for(const time of [705,710,715])assert.equal(terminal('21-С',10,0,time).open,true)
  assert.equal(terminal('21-С',10,1,710).open,false)
  assert.equal(terminal('21-С',10,0,716).open,false)
  for(const i of [13,47]){
    assert.equal(terminal('19',i,0,419).open,false)
    assert.equal(terminal('19',i,0,420).open,true)
    assert.equal(terminal('19',i,0,1140).open,true)
    assert.equal(terminal('19',i,0,1141).open,false)
  }
  const line=publicLines.find(l=>l.ref==='136-П')
  assert.equal(destination({hp:100,routeNumber:line.ref,line,next:line.stops.at(-1)}),'Автовокзал')
})
