import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
import {gap} from '../src/life/math.js'
import {createTrains,updateTrains,trainControl,reverseTrain,claimTrain,releaseTrain,
  restoreTrain,railPoint,trainSize,dispatchTrain,trainImpact} from '../src/life/trains.js'

const world=new World(data)
function trial(i=1){
  const trains=createTrains(world),t=trains[i],player={x:1700,z:1000}
  const l={player,world,cars:[],people:[],trains,time:0,hooks:{}}
  function tick(keys,dt=1/30){
    if(keys)trainControl(t,keys,dt)
    if(player.passenger===t)Object.assign(player,{x:t.x,z:t.z})
    l.time+=dt
    updateTrains(l,player,dt)
  }
  return {l,t,tick,player,route:t.route}
}

test('Оба состава движутся только по своему пути. Руль и ключи движения по улице не меняют координаты тележек',()=>{
  for(const i of [0,1]){
    const {t,tick,player,route}=trial(i)
    assert.ok(restoreTrain(t,{at:route.east,dir:1,manual:true}))
    player.passenger=t
    const joints=[{},{}]
    let rows=0,all=0,maxSpeed=0
    for(let j=0;j<32000;j++){
      const prev=t.at
      tick({gas:1,steer:Math.sin(j*.1),forward:1,side:j%2?1:-1},1/20)
      maxSpeed=Math.max(t.speed,maxSpeed)
      assert.ok(t.at>=prev&&t.at<=route.west&&t.at>=route.east)
      if(j%6===0){
        for(const c of t.coaches){
          const d=t.at+c.side*trainSize.spacing*.5
          const a=railPoint(route,d-c.side*trainSize.pivot,joints[0])
          const b=railPoint(route,d+c.side*trainSize.pivot,joints[1])
          const deviation=gap(a,c.a)+gap(b,c.b)
          assert.ok(deviation<.000001)
          assert.ok(gap(c.a,c.b)>trainSize.pivot*1.963)
          all++
        }
        rows++
      }
      if(t.end)break
    }
    assert.ok(rows>100&&maxSpeed>14&&all===rows*2)
    assert.ok(t.at>=route.west-.015&&t.speed===0)
    for(let j=0;j<120;j++)tick({gas:1})
    assert.ok(t.at<=route.west&&t.speed===0)
    assert.ok(reverseTrain(t))
    for(let j=0;j<150;j++)tick({gas:1})
    assert.equal(t.dir,-1)
    assert.ok(t.at<route.west-8&&t.speed>4)
    assert.equal(reverseTrain(t),false)
    assert.ok(t.coaches[1].front&&!t.coaches[0].front)
    for(let j=0;j<80;j++)tick({handbrake:true})
    assert.equal(t.speed,0)
  }
})

test('Пассажирское движение к семи остановкам и отправление от обеих конечных, сохранение в движении',()=>{
  const {t,l,player,tick,route}=trial()
  assert.equal(route.stations.length,7)
  for(const station of route.stations)for(const dir of [-1,1]){
    Object.assign(player,station.approach,{passenger:null})
    assert.ok(dispatchTrain(l,t,station,dir))
    for(let j=0;j<1800&&!t.available;j++)tick()
    assert.equal(t.station,station,station.name)
    assert.ok(t.speed===0&&Math.abs(t.at-station.at)<.01)
    for(let j=0;j<120;j++)tick()
    assert.ok(t.doors>.99)
    for(const c of t.coaches)assert.equal(c.doorSide,station.side*c.side)
    player.passenger=t
    for(let j=0;j<930;j++)tick()
    assert.ok(t.speed>0&&t.doors===0)
    const direction=station.index===0?1:station.index===6?-1:dir
    assert.equal(t.dir,direction)
    assert.equal(t.station,route.stations[station.index+direction])
    const copy=createTrains(world)[1]
    assert.ok(restoreTrain(copy,t))
    for(const c of [0,1])assert.ok(gap(t.coaches[c],copy.coaches[c])<.001)
    assert.equal(t.dir,copy.dir)
    assert.equal(t.speed,copy.speed)
    assert.equal(t.station,copy.station)
    assert.ok(!dispatchTrain(l,t,t.station,t.dir))
    assert.ok(dispatchTrain(l,t,t.station,t.dir,true))
  }
})

test('Закрытие дверей до старта, торможение перед оставленной машиной и возврат автомату',()=>{
  const {l,t,tick,route,player}=trial()
  assert.ok(restoreTrain(t,{at:route.station,stage:2,dir:1,hold:15,pause:28,doors:1}))
  assert.ok(claimTrain(t))
  player.passenger=t
  assert.equal(reverseTrain(t),false)
  t.manualDoor=true
  for(let i=0;i<80;i++)tick({gas:1})
  assert.equal(t.speed,0)
  t.manualDoor=false
  const obstacle={...railPoint(route,t.at+259),yaw:0,variant:0,hp:100,owned:true}
  obstacle.ground=route.height(obstacle.x,obstacle.z)
  l.cars.push(obstacle)
  for(let j=0;j<1100;j++){
    tick({gas:1})
    assert.ok(!trainImpact(l,obstacle))
    if(t.doors>0)assert.equal(t.speed,0)
  }
  assert.ok(t.at>route.station+200&&t.restricted&&t.speed<.05)
  l.cars.length=0
  for(let i=0;i<60;i++)tick({gas:1})
  assert.ok(t.speed>1)
  for(let i=0;i<90;i++)tick({gas:-1})
  assert.equal(t.speed,0)
  assert.equal(t.dir,1)
  assert.ok(reverseTrain(t))
  assert.ok(releaseTrain(t))
  assert.equal(t.station,route.stations[2])
  assert.ok(!restoreTrain(t,{dir:1,at:-5000})&&!restoreTrain(t,{dir:-1,at:Infinity}))
})
