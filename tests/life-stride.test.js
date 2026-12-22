import test from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson,updatePerson,walk} from '../src/life/people.js'
import {stepTransit} from '../src/life/transit.js'
import {relayYield} from '../src/life/transit-yield.js'
import {angle,gap,yawTo,insideCar,vehicleLength} from '../src/life/math.js'

const dt=1/30

function footpath(){
  const world=new World({
    bounds:[-80,-80,80,-80,80,80,-80,80],buildings:[],areas:[],
    roads:[{type:'footway',width:4,p:[0,70,0,-70]}]
  })
  const life=new Life(world)
  const p=life.player={x:5,z:2,speed:0,yaw:0}
  const create=(v,z,dir)=>{
    const n=makePerson(life,world.segments[0],70-z,dir,v)
    Object.assign(n,{x:0,pace:1.32,lastStop:Infinity,nextChat:Infinity})
    n.walk.offset=0
    life.people.push(n)
    return n
  }
  return {life,p,create,step(){
    life.time+=dt
    for(const n of life.people)updatePerson(life,n,p,dt)
  }}
}

test('В начале беседы сначала поворачивается голова, затем корпус, после реплики поза сбрасывается',()=>{
  const {life,create,step}=footpath()
  const man=create(28,-1,1),woman=create(5,1,-1)
  man.chat=woman.chat={man,woman,index:1,start:life.time,until:life.time+7}
  let looked=false
  for(let i=0;i<80;i++){
    const y=man.yaw,z=woman.yaw
    step()
    assert.ok(Math.abs(angle(man.yaw-y))<=dt*2.7)
    assert.ok(Math.abs(angle(woman.yaw-z))<=dt*3.75)
    if(i===5)looked=Math.abs(man.glance)>.28&&Math.abs(woman.glance)>.28
    assert.ok(man.speed===0&&woman.speed===0)
  }
  assert.ok(looked)
  assert.ok(Math.abs(angle(yawTo(man,woman)-man.yaw))<.001)
  assert.ok(Math.abs(angle(yawTo(woman,man)-woman.yaw))<.001)
  man.alarm=life.time+2
  man.threat={x:1,z:0}
  step()
  assert.equal(man.chat,null)
  assert.equal(woman.chat,null)
  assert.equal(man.glance,0)
  assert.equal(woman.glance,0)
  assert.equal(man.gesture,'flee')
  assert.ok(man.speed>3)
})

test('При смене направления прохожий разворачивается, затем делает шаг без движения спиной вперёд',()=>{
  const {create,step}=footpath()
  const n=create(12,6,1)
  n.yaw=Math.PI
  for(let i=0;i<120;i++){
    const prior={x:n.x,z:n.z,yaw:n.yaw}
    step()
    const d=gap(n,prior)
    if(!i)assert.equal(d,0)
    if(d>.004)assert.ok(Math.abs(angle(yawTo(prior,n)-n.yaw))<1.6)
    assert.ok(Math.abs(angle(n.yaw-prior.yaw))<.215)
  }
  assert.ok(n.z<1.65)
})

test('Уступая дорогу, встречные не пересекаются и не застревают рядом',()=>{
  const {create,step}=footpath()
  const a=create(7,4,1),b=create(4,-4,-1)
  let closest=Infinity
  for(let i=0;i<210;i++){
    step()
    closest=Math.min(closest,gap(a,b))
  }
  assert.ok(closest>=.699)
  assert.ok(a.z<-3.7&&b.z>3.7)
})

test('При обходе препятствия тело и шаг не скачут между противоположными направлениями за один кадр',()=>{
  const {life,p,create}=footpath()
  const n=create(7,1,1)
  let before=null
  for(let i=0;i<48;i++){
    life.time+=dt
    const old={x:n.x,z:n.z}
    assert.ok(walk(life,n,p,dt,i%2?1.12:-1.12,1.3,true))
    if(n.speed===0){
      assert.ok(gap(old,n)<1e-6)
      before=null
      continue
    }
    const direct=yawTo(old,n)
    if(before!=null)assert.ok(Math.abs(angle(direct-before))<.365)
    before=direct
  }
  assert.ok(n.z<-.06)
})

test('При разъезде с троллейбусом человек за машиной отходит от заднего бампера, водитель даёт ему выйти',()=>{
  for(const s of [-1,1]){
    const {life,p,create,step}=footpath()
    const c={variant:1,model:'importSuv',x:0,z:0,yaw:0,speed:0,hp:100,route:{}}
    const bus={variant:4,transit:true,x:-7.28,z:-.85,yaw:Math.PI*.5,speed:0,hp:100}
    life.cars.push(bus,c)
    const n=create(25,vehicleLength(c)/2+.34,1)
    n.x=.21*s
    const path=[.16,.41,.89,1.52,2.1,3.8,5.7].map(d=>({x:bus.x+d,z:bus.z,yaw:bus.yaw}))
    relayYield(life,bus,p,path)
    assert.ok(n.evadeUntil>life.time)
    assert.ok(!c.manoeuvre||c.manoeuvre.dir>0)
    for(let i=0;i<13;i++){
      step()
      assert.ok(!insideCar(n,c,.32))
    }
    assert.ok(n.x*s>1.46)
    assert.ok(n.z>vehicleLength(c)*.5+.34)
    c.manoeuvre=null
    assert.ok(relayYield(life,bus,p,path))
    assert.ok(c.manoeuvre.dir<0)
  }
})

test('Продвижение на несколько миллиметров в заторе не сбрасывает просьбу автобуса уступить, красный свет сбрасывает',()=>{
  const {life,p}=footpath()
  const line={length:200,sections:[{x:0,z:100,start:0,len:200,u:0,v:-1}],stops:[]}
  const c={variant:4,transit:true,x:0,z:0,yaw:0,at:100,line,next:{at:176},speed:0,stuck:0,hp:100,
    nextLook:Infinity,offset:0,targetOffset:0,hold:0}
  life.cars.push(c)
  function tick(target){
    life.time+=dt
    c.target=target
    stepTransit(life,c,p,dt)
  }
  for(let i=0;i<165;i++)tick(i%20===4?.07:0)
  assert.ok(c.at>100&&c.at<100.04&&c.stuck<.76)
  assert.ok(c.relayAt>5)
  c.redHold=true
  tick(0)
  const old=c.relayAt
  assert.ok(!c.pinch)
  for(let i=0;i<153;i++)tick(0)
  assert.equal(c.relayAt,old)
  c.redHold=false
  for(let i=0;i<72;i++)tick(3.2)
  assert.ok(c.at>103&&!c.pinch)
})
