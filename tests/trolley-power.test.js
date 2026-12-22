import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {transitLines,wireAnchor} from '../src/life/transit.js'
import {matchDeck} from '../src/vehicles/deck.js'
import {reservePower,tank} from '../src/vehicles/fuel.js'
import {driveCar} from '../src/vehicles/handling.js'
import {updateTrolley} from '../src/vehicles/trolley-power.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const herzen={x:-1182.742222,z:793.961808,yaw:-2.2344967}
const mashinostroiteley={x:-1050.716412,z:-923.287378,yaw:.3592107}
const voznesenskaya={x:399.246881,z:464.495876,yaw:.3870903}

// v32 persisted the stolen vehicle without a dispatch route or pole state.
function saved(location,routeNumber='М11',bus=false){
  return {...location,variant:4,hp:100,seized:true,transit:true,bus,shortBus:false,routeNumber}
}
function restore(driving){
  const g=new Run({world,mobile:true,edition:true,settings:{quality:0,aim:true,auto:false,fuel:true},
    hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  const {x,z,yaw}=driving
  g.load(true,{explore:{driving,location:{x,z,yaw},minutes:978}})
  const c=g.player.car
  assert.ok(c?.seized&&c.driven&&!c.line)
  assert.equal(c.routeNumber,driving.routeNumber)
  assert.ok(dist(c,driving)<.01)
  // Keep the map, fixtures and player controls, exclude incidental traffic.
  g.life.cars=[c]
  return {g,c}
}
function hold(g,keys,frames){
  for(let i=0;i<frames;i++)g.go(1/30,keys)
}

test('Старое сохранение на Герцена. Полный бак и резерв не дают тяги ни вперёд, ни назад',()=>{
  const {g,c}=restore(saved(herzen))
  assert.equal(c.wireContact,null)
  for(const litres of [tank(c),0]){
    c.litres=litres
    assert.equal(reservePower(g,c),false)
    for(const gas of [1,-1]){
      hold(g,{gas},60)
      // Even if a caller forces the reserve flag, it cannot bypass the poles.
      driveCar(c,{gas},.25,world,g.life,true)
      assert.equal(c.engineLoad,0)
      assert.equal(c.speed,0)
      assert.ok(dist(c,herzen)<.001)
    }
  }
})

test('На той же улице дизельный автобус разгоняется и сдаёт назад',()=>{
  const {g,c}=restore(saved(herzen,'24-П',true))
  hold(g,{gas:1},60)
  assert.ok(c.speed>3&&dist(c,herzen)>3)
  hold(g,{pedalStop:true},30)
  assert.equal(c.speed,0)
  hold(g,{gas:-1},30)
  assert.ok(c.speed<-.5)
})

test('Старое сохранение под проводами. Тяга доступна сразу, контакты не записываются при сохранении',()=>{
  const {g,c}=restore(saved(mashinostroiteley))
  assert.equal(c.wireContact?.tips.length,2)
  hold(g,{gas:1},1)
  assert.ok(c.engineLoad>0&&c.speed>0)
  hold(g,{gas:1},60)
  assert.ok(c.speed>3&&dist(c,mashinostroiteley)>3)
  g.save()
  const driving=g.runs.explore.driving
  assert.ok(!('wireContact' in driving)&&!('wireRaise' in driving))
  const next=restore(driving)
  hold(next.g,{gas:-1},30)
  assert.ok(next.c.wireContact&&next.c.speed<-.5)
})

test('Поворот с Вознесенской на Гоголя. Газ не мешает накату, тормоз работает, снова тронуться нельзя',()=>{
  const {g,c}=restore(saved(voznesenskaya,'8'))
  hold(g,{gas:1},149)
  assert.ok(c.wireContact&&c.speed>7)
  hold(g,{gas:1,steer:1},37)
  for(let i=0;i<25&&c.wireContact;i++)g.go(1/30,{gas:1})
  assert.equal(c.wireContact,null)
  const {x,z,speed}=c
  assert.ok(speed>6)
  for(let i=0;i<30;i++){
    const before=c.speed
    g.go(1/30,{gas:1})
    assert.equal(c.engineLoad,0)
    assert.ok(c.speed>0&&c.speed<before)
  }
  assert.match(world.location(c.x,c.z).street,/Гоголя/)
  assert.ok(dist(c,{x,z})>speed*.7)
  hold(g,{pedalStop:true},45)
  assert.equal(c.hp,100)
  assert.equal(c.speed,0)
  hold(g,{gas:1},30)
  assert.equal(c.speed,0)
})

test('Поворот № 8 с Вознесенской на Ленинский. Штанги могут пройти изгиб линии на 90°',()=>{
  const start={x:374.434497,z:510.822953,yaw:-2.7397026}
  const {g,c}=restore(saved(start,'8'))
  for(let i=0;i<257;i++){
    g.go(1/30,{gas:1,steer:i>=138&&i<197?-1:0})
    assert.equal(c.wireContact?.tips.length,2,'Кадр '+i)
  }
  assert.match(world.location(c.x,c.z).street,/Ленинский/)
  assert.ok(c.hp===100&&c.engineLoad>0&&c.speed>7)
})

test('Перестроение на Машиностроителей. Возврат тяги только после подъёма штанг на 20, 30 и 60 Гц',()=>{
  for(const hz of [20,30,60]){
    const {g,c}=restore(saved(mashinostroiteley))
    const changes=[]
    for(let i=0;i<11*hz;i++){
      // Steering intervals from the 30 Hz browser replay, in recording frames.
      const frame=i*30/hz
      const left=frame>=157&&frame<178||frame>=230&&frame<252
      const right=frame>=180&&frame<222
      g.go(1/hz,{gas:1,steer:left?-1:right?1:0})
      const mode=!c.wireContact?'off':c.wireRaise?'raising':'on'
      if(mode!==changes.at(-1)?.mode)changes.push({mode,t:i/hz,speed:c.speed})
      if(mode!=='on')assert.equal(c.engineLoad,0)
    }
    assert.deepEqual(changes.map(q=>q.mode),['on','off','raising','on'],hz+' Гц')
    const [,lost,raising,back]=changes
    assert.ok(lost.speed>raising.speed&&raising.speed>back.speed&&back.speed>0)
    assert.ok(Math.abs(back.t-raising.t-.85)<=1/hz+.001)
    assert.ok(c.engineLoad>0&&c.speed>back.speed+1&&c.hp===100)
  }
})

test('На каждой остановке после снятия с маршрута доступны обе контактные линии',()=>{
  for(const line of transitLines)for(const stop of line.stops){
    const c=saved(wireAnchor(world,line,stop.at),line.ref)
    matchDeck(world,c)
    const where=line.ref+' · '+stop.name
    assert.ok(updateTrolley(world,c),where)
    assert.equal(c.wireContact.tips.length,2,where)
  }
})

test('Вознесенский мост. На другом уровне в тех же координатах ток не подаётся',()=>{
  const c=saved({x:948.687236,z:-505.644267,yaw:1.9116008})
  matchDeck(world,c)
  assert.ok(c.ground>1&&updateTrolley(world,c))
  assert.ok(c.wireContact.tips.every(t=>t.rise>.8))
  const deck=c.ground
  for(const offset of [-4,4]){
    c.ground=deck+offset
    assert.equal(updateTrolley(world,c),false)
    assert.equal(c.wireContact,null)
  }
})
