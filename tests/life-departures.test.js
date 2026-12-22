import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Life} from '../src/life/index.js'
import {publicLines,wireAnchor} from '../src/life/transit.js'
import {connections} from '../src/life/connections.js'
import {incoming} from '../src/life/departures.js'
import {gap} from '../src/life/math.js'
import {stopDetails} from '../src/vehicles/stops.js'
import {Fixtures} from '../src/destruction.js'
import {boardingPoint} from '../tools/vehicles-transit.mjs'
import {tryBoard} from '../tools/vehicles-board.mjs'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const kirova=world.stops.find(q=>q.x===2230.7&&q.z===1011.2)
const atKirova=()=>({x:kirova.x+.4,z:kirova.z+.8,yaw:-2,speed:0})

test('У каждого маршрута есть табло и нужное направление со стороны посадки',()=>{
  const life=new Life(world)
  let platforms=0
  for(const [a,line] of publicLines.entries())for(const [b,stop] of line.stops.entries()){
    const p=boardingPoint(world,line,stop)
    const q=life.nearPlatform(p)
    const row=life.departures(q).find(row=>row.key===a+'/'+b)
    assert.ok(row,line.ref+' · '+stop.name)
    assert.equal(row.number,line.ref)
    assert.equal(row.names.length,line.stops.length-1)
    assert.equal(row.names[0],line.stops[(b+1)%line.stops.length].name)
    assert.equal(row.state,'scheduled')
    assert.equal(row.seconds,null)
    assert.ok(stopDetails(q).some(o=>o.number===row.number&&o.next===row.next))
    platforms++
  }
  assert.equal(platforms,2012)
})

test('На Петрова указатель стоит у полосы, хотя исходная точка более чем в 20 м от оси улицы',()=>{
  const f=new Fixtures(world),platform={x:1595.9,z:851}
  f.refresh(platform)
  const o=[...f.objects.values()].find(s=>s.kind==='stop'&&gap(s.signal,platform)<.1)
  assert.ok(o)
  const road=world.nearest(o.x,o.z,25)
  assert.ok(road.d>road.s.r.width*.5+.35&&road.d<road.s.r.width*.5+2)
  assert.deepEqual(stopDetails(o.signal).map(o=>o.number),['6','7','10','19','22К','40К','136-П','137-П','140-П','142-П','174-С','М8'])
})

test('В Тарханово два отправления 3-П с одной платформы имеют разные следующие остановки',()=>{
  const life=new Life(world)
  const line=publicLines.find(l=>l.ref==='3-П')
  const s=line.stops.find(s=>s.name==='Тарханово')
  life.player=boardingPoint(world,line,s)
  const q=life.nearPlatform()
  const rows=life.departures(q).filter(o=>o.number==='3-П')
  assert.deepEqual(rows.map(o=>o.next).sort(),['Молодёжная улица','Речная улица'])
  for(const row of rows){
    assert.ok(life.requestService(q,row.key))
    const {stop}=life.requested
    assert.equal(line.stops[(line.stops.indexOf(stop)+1)%line.stops.length].name,row.next)
    assert.equal(life.departures(q).filter(o=>o.chosen).length,1)
  }
})

test('Выбранный рейс не подменяется другим. Закрытые двери не считаются повторным прибытием',()=>{
  const life=new Life(world)
  life.player=atKirova()
  const q=life.nearPlatform()
  assert.equal(life.requestService(q,'99-X'),false)
  function bus(ref){
    assert.ok(life.requestService(q,ref))
    const {line,stop}=life.requested
    return {...wireAnchor(world,line,stop.at),transit:true,hp:100,doorsOpen:true,speed:0,at:stop.at,
      line,bus:line.bus,lastPlatform:stop,routeNumber:line.ref,hold:3,next:line.stops[line.stops.indexOf(stop)+1]||line.stops[0]}
  }
  const other=bus('7'),expected=bus('24-П')
  life.cars=[other]
  assert.equal(life.nearTransit(life.player),null)
  assert.equal(life.board(life.player),null)
  life.cars.push(expected)
  assert.equal(incoming(life,life.requested),expected)
  const row=life.departures(q).find(o=>o.chosen)
  assert.equal(row.seconds,0)
  assert.equal(row.state,'open')
  expected.doorsOpen=false
  assert.equal(incoming(life,life.requested),null)
  expected.doorsOpen=true
  assert.equal(life.board(life.player),expected)
  assert.equal(life.requested,null)
})

test('Ожидание отменяется вручную, при отходе, посадке в машину, розыске или сбросе',()=>{
  const life=new Life(world,{quality:0})
  life.player=atKirova()
  const q=life.nearPlatform()
  assert.ok(life.requestService(q,'7'))
  assert.match(life.waitPrompt(),/№ 7/)
  assert.ok(life.requestService(null))
  assert.equal(life.waitPrompt(),'')
  for(const changes of [{x:kirova.x+17},{hidden:true},{scooter:{}},{car:{x:1,z:2}},null]){
    life.player=atKirova()
    life.requestService(q,'24-П')
    assert.ok(life.requested)
    if(!changes)life.report('mission',life.player,1,true)
    life.update(.01,Object.assign(life.player,changes))
    assert.equal(life.requested,null)
    life.reset()
  }
  life.player=atKirova()
  assert.ok(life.requestService(q,'8'))
  life.reset()
  assert.equal(life.requested,null)
})

test('Поворот камеры навстречу транспорту не вынуждает его появляться на виду даже на петле',()=>{
  for(const [ref,name] of [['М8','Советская улица'],['3-П','Улица Транспортная'],['10','улица Тельмана']]){
    const line=publicLines.find(l=>l.ref===ref)
    for(const s of line.stops.filter(s=>s.name===name)){
      for(const quality of [0,2])assert.equal(tryBoard(world,line,s,{quality,quick:true}).result,'ok')
    }
  }
})

test('Свободная игра открывает табло, берёт деньги лишь при посадке и позволяет выйти бесплатно',()=>{
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true)
  g.save=()=>{}
  const p=g.player,l=g.life
  l.reset()
  Object.assign(p,atKirova())
  g.fixtures.refresh(p)
  l.update(1/30,p)
  const count=g.money
  let selected
  g.ui={departures:q=>{selected=q;l.requestService(q,'24-П')}}
  assert.equal(g.interaction[1],'departures')
  g.action()
  assert.equal(selected.name,kirova.name)
  assert.equal(g.money,count)
  assert.equal(l.requested.number,'24-П')
  for(let i=0;i<30*96&&!l.nearTransit(p);i++)l.update(1/30,p)
  assert.equal(g.interaction[1],'bus')
  g.money=12;g.action()
  assert.ok(!p.passenger)
  assert.equal(g.money,12)
  g.money=count;g.action()
  assert.equal(p.passenger.routeNumber,'24-П')
  assert.equal(g.money,count-40)
  assert.equal(l.requested,null)
  g.action()
  assert.equal(g.money,count-40)
})

test('Поздний М11 на общей остановке огибает пикап, припаркованный до вызова',()=>{
  const line=publicLines.find(l=>l.ref==='М11')
  const s=line.stops.find(s=>s.name==='Завод ММЗ')
  const result=tryBoard(world,line,s,{quality:0,rain:.65,wait:70})
  assert.equal(result.result,'ok')
  assert.equal(result.conflicts,0)
})

test('Очереди у Звёздного и припаркованные у заводов и на Кирова машины пропускают выбранный рейс',()=>{
  const visits=[
    [3,0,'Звёздный',{quality:0,rain:.65,street:true}],
    [7,10,'Заводы',{quality:0,rain:.65,street:true}],
    [5,50,'Звёздный',{quality:2,rain:.2}],
    // Parking in the neighbouring driveway used to spill into the bus lane.
    [9,37,'Завод ММЗ',{quality:2,rain:.2,street:true}],
    [9,38,'Заводы',{quality:2,rain:.2,street:true}],
    [12,4,'улица Кирова',{quality:2,rain:.2,street:true}]
  ]
  for(const [a,b,name,options] of visits){
    const line=publicLines[a],stop=line.stops[b]
    assert.equal(stop.name,name)
    const result=tryBoard(world,line,stop,{...options,wait:115})
    assert.equal(result.result,'ok',line.ref+' · '+name)
    assert.equal(result.conflicts,0)
  }
})

test('К каждому физическому щиту можно подойти, открыв список его платформы',()=>{
  const life=new Life(world)
  const f=new Fixtures(world)
  let count=0
  for(const stop of world.stops){
    if(!stopDetails(stop).length)continue
    f.refresh(stop)
    const plate=[...f.objects.values()].find(o=>o.kind==='stop'&&o.signal===stop)
    assert.ok(plate,stop.name)
    assert.ok(!world.blocked(plate.x,plate.z,.312),stop.name)
    let accessible=false
    for(let d=1;d<3&&!accessible;d+=.4)for(let k=0;k<12;k++){
      const angle=Math.PI*k/6
      const p={x:plate.x+Math.sin(angle)*d,z:plate.z+Math.cos(angle)*d}
      if(world.blocked(p.x,p.z,.347)||f.at(p.x,p.z,.34))continue
      if(life.nearPlatform(p)===stop){accessible=true;break}
    }
    assert.ok(accessible,stop.name)
    count++
  }
  assert.equal(count,world.stops.length-connections(life).unserved.length)
  assert.ok(count>=520)
})

test('Лапшино и Звёздный. Грузовик на повороте и второй троллейбус не запирают путь на платформу',()=>{
  for(const [index,at,expected] of [[0,20,'Лапшино'],[5,50,'Звёздный']]){
    const line=publicLines[index]
    const stop=line.stops[at]
    assert.equal(stop.name,expected)
    const result=tryBoard(world,line,stop,{quality:2,rain:.2,street:true,wait:110})
    assert.equal(result.result,'ok',JSON.stringify(result))
    assert.equal(result.conflicts,0)
  }
})
