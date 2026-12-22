import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life/index.js'
import {World} from '../src/geo/index.js'
import {heavySpecs} from '../src/vehicles/heavy-spec.js'
import {makeCar,moveCar} from '../src/life/traffic.js'
import {makePerson} from '../src/life/people.js'
import {gap,insideCar} from '../src/life/math.js'

function town({foot=false,driver=false,busy=false}={}){
  const world=new World({
    bounds:[-400,-900,400,-900,400,400,-400,400],buildings:[],areas:[],lights:[],
    roads:[{type:'secondary',width:13.4,p:[0,300,0,-800]},
      {type:'footway',width:2.4,p:[7.8,300,7.8,-800]}],
  })
  const tickets=[],lines=[],notes=[]
  const life=new Life(world,{quality:0,busy:()=>busy,ticket:(...args)=>tickets.push(args),
    say:(n,s)=>lines.push(s),notify:t=>notes.push(t)})
  life.refreshAt=Infinity
  const road=world.segments[0]
  const p={x:driver?4.7:7.6,z:0,speed:0,yaw:0,hp:100}
  if(driver){
    p.car={...p,variant:0,driven:true,owned:true}
    life.cars.push(p.car)
  }
  let patrol
  if(foot){
    patrol=makePerson(life,world.segments[1],288,1,2,true)
    Object.assign(patrol,{x:7.7,z:12,unit:'dps'})
    life.people.push(patrol)
  }else{
    patrol=makeCar(life,road,284,1,3)
    patrol.speed=6.9
    life.cars.push(patrol)
  }
  life.player=p
  function frame(dt=1/30){
    life.update(dt,p)
    const n=life.inspection?.officer
    if(n)for(const car of life.cars)assert.ok(!insideCar(n,car,.16),'inspector inside a car')
  }
  function wait(seconds,check){
    for(let i=0;i<Math.round(30*seconds);i++){frame();if(check?.())return true}
    return false
  }
  const offer=()=>wait(23,()=>life.inspection?.phase==='offer')
  const where={x:driver?6.6:8,z:.09,yaw:0,hp:0}
  const hit=(kind,force=false)=>life.report('hit',{...where,kind},1,force)
  const move=speed=>{
    p.speed=speed
    p.z-=speed/30
    if(p.car){p.car.speed=p.speed;p.car.z=p.z}
    frame()
  }
  return {world,life,p,patrol,tickets,notes,lines,where,hit,wait,offer,frame,move}
}

test('A warning covers neighbouring fence panels, the next minor incident can lead to a conversation',()=>{
  const {life,p,lines,hit,wait}=town({foot:true})
  assert.equal(hit('picket'),false)
  assert.equal(hit('picket'),false)
  assert.equal(hit('chain'),false)
  assert.deepEqual(lines.map(s=>s.event),['caution'])
  assert.equal(life.wanted,0)
  assert.equal(life.pending,null)
  assert.equal(life.inspection,null)
  wait(2.4)
  assert.equal(hit('bin'),false)
  assert.equal(life.inspection.phase,'stop')
  assert.equal(life.inspection.amount,80)
  assert.equal(life.answerInspection(p),false)
  assert.deepEqual(lines.map(s=>s.event),['caution','papers'])
})

for(const driver of [true,false])test('A real patrol brakes, approaches the '+(driver?'cab':'pedestrian')+', checks papers, then leaves',()=>{
  const {life,p,patrol,tickets,notes,lines,hit,wait,offer,frame}=town({driver})
  const z=patrol.z
  const speed=patrol.speed
  hit('glass')
  assert.equal(life.inspection?.car,patrol)
  assert.equal(life.inspection?.officer,null)
  assert.equal(life.answerInspection(p),false)
  frame()
  assert.ok(patrol.z<z&&patrol.speed<speed&&patrol.speed>0&&patrol.brake)
  assert.ok(offer())
  const n=life.inspection.officer
  assert.ok(life.people.includes(n))
  assert.equal(n.patrol,patrol)
  assert.equal(n.weapon,0)
  assert.ok(gap(n,p)<=2.7)
  assert.equal(life.talk(n),false)
  assert.equal(life.inspection.left,25)
  assert.equal(n.atWindow,driver?1:0)
  if(driver)assert.equal(p.car.inspectorSide,Math.sign(n.x-p.x))
  assert.equal(life.answerInspection(p),true)
  assert.equal(life.answerInspection(p),false)
  wait(1.9)
  if(driver)assert.ok(p.car.passingCard>.85)
  assert.equal(n.reading,true)
  assert.equal(n.atWindow,0)
  assert.equal(tickets.length,0)
  wait(.7)
  assert.equal(life.inspection,null)
  assert.equal(life.answerInspection(p),false)
  if(driver){
    assert.equal(p.car.inspectorSide,0)
    assert.equal(p.car.passingCard,0)
  }
  assert.deepEqual(tickets,[[80,'Разбита витрина']])
  assert.deepEqual(lines.map(s=>s.event),['papers','cleared'])
  assert.ok(lines.every(s=>s.gender==='m'&&s.index>=0&&s.index<=2))
  assert.equal(life.wanted,0)
  assert.ok(wait(25,()=>!life.people.includes(n)))
  assert.equal(patrol.uncrewed,false)
  assert.equal(patrol.parked,false)
  assert.equal(patrol.hazard,0)
  wait(.8)
  assert.equal(tickets.length,1)
  assert.ok(!notes.some(t=>t.includes('★')))
})

test('The partner stays in the car as the inspector approaches the fronts of high cabs',()=>{
  for(const model of ['lorry','bread','tipper']){
    const {life,p,patrol,tickets,where,hit,wait,offer,frame}=town({driver:true})
    Object.assign(p.car,{variant:2,model})
    where.z=4.02 // just behind the cargo box, visible to the patrol
    hit('glass')
    assert.ok(wait(9,()=>life.inspectionDoor?.box))
    assert.ok(offer(),model)
    const n=life.inspection.officer
    const {width,eye}=heavySpecs[model]
    assert.ok(Math.abs(n.z-eye[2]+.126)<.125,model)
    assert.ok(Math.abs(n.x-p.x)-width/2>(model==='tipper'?.89:.33))
    assert.equal(n.atWindow,0)
    assert.ok(n.papers&&n.headPitch>0)
    assert.ok(patrol.pair&&patrol.uncrewed)
    assert.equal(patrol.policeAboard,n.key?1:2)
    assert.equal(n,life.inspectionDoor.officer)
    assert.ok(life.answerInspection(p))
    wait(.64)
    assert.ok(n.reading&&n.headPitch>0)
    assert.equal(n.checkLean,0)
    wait(2)
    assert.ok(!n.reading&&!n.papers&&!n.headPitch)
    assert.ok(wait(25,()=>!life.people.includes(n)))
    frame()
    assert.ok(patrol.pair&&!patrol.parked&&!patrol.uncrewed)
    assert.equal(life.inspectionDoor,null)
    assert.equal(p.car.inspectorSide,0)
    assert.equal(tickets.length,1)
  }
})

test('Passing traffic preserves the gap at an open patrol door, but can leave an occupied space',()=>{
  for(const bike of [false,true]){
    const {life,p}=town()
    const c={x:-3,z:4,bike,yaw:0,speed:5.7,variant:0}
    const space={x:-3,z:0,car:life.cars[0]}
    life.inspectionDoor=space
    const step=()=>moveCar(life,c,p,1/30,5.7,0)
    for(let i=0;i<30&&step();i++)assert.ok(!insideCar(space,c,.6))
    assert.ok(c.brake&&c.speed===0&&c.z>0)
    life.inspectionDoor=null
    assert.ok(step()&&insideCar(space,c,.6))
    life.inspectionDoor=space
    for(let i=0;i<34;i++)assert.ok(step())
    assert.ok(c.z<0&&!insideCar(space,c,.6))
  }
})

test('Idle timeout, cancelled interaction or a blocked approach cannot generate a fine or star',()=>{
  for(const action of ['idle','wall','disappear','change','room','cut','reset']){
    const {world,life,p,tickets,hit,offer,wait}=town({foot:true})
    hit('stop')
    if(action==='wall'){
      world.blocked=(x,z)=>z>4&&z<5
    }else{
      assert.ok(offer())
      if(action==='idle'){
        wait(24)
        assert.ok(life.inspection.left>0&&life.inspection.left<1.1)
      }else{
        assert.ok(life.answerInspection(p))
        if(action==='disappear')life.people.length=0
        if(action==='room')life.shelter(1/30,p)
        if(action==='cut')life.hooks.busy=()=>true
        if(action==='change'){p.x+=4}
        if(action==='reset')life.reset()
      }
    }
    if(action!=='reset')wait(28)
    assert.equal(life.inspection,null,action)
    assert.equal(life.wanted,0,action)
    assert.equal(tickets.length,0,action)
  }
})

test('Only visible, sustained departure after the order earns one star',()=>{
  for(const scenario of ['drive','short','hidden','push']){
    const {life,p,hit,offer,move,wait}=town({driver:true})
    hit('glass')
    assert.ok(offer())
    if(scenario==='hidden')p.hidden=true
    if(scenario==='push'){
      p.z=p.car.z=-28
      wait(3)
    }else{
      for(let i=0;i<(scenario==='short'?34:92);i++)move(9)
    }
    assert.equal(life.wanted,scenario==='drive'?1:0,scenario)
    assert.equal(life.arrest,0)
  }
})

test('Crimes, threats and story objectives keep the original dispatch behaviour',()=>{
  for(const mode of ['shot','theft','pedestrian','force','mission','alarm','busy','weapon']){
    const {life,p,where,hit,tickets,wait}=town({foot:true,busy:mode==='busy'})
    if(mode!=='weapon'&&mode!=='busy'&&mode!=='force')hit('glass')
    if(mode==='weapon')p.armed=true
    if(mode==='shot')life.report('shot',p,2)
    if(mode==='theft')life.report('theft',where,1)
    if(mode==='pedestrian')life.report('hit',{...where,variant:2})
    if(mode==='alarm')life.alarmAt(where,2)
    if(mode==='mission')life.report('mission',where,4)
    if(mode==='weapon'||mode==='busy'||mode==='force')hit('bin',mode==='force')
    wait(.2)
    assert.equal(life.inspection,null,mode)
    assert.equal(tickets.length,0,mode)
    if(mode==='weapon'||mode==='busy'){
      assert.ok(!life.wanted&&!life.pending&&!life.alarm,mode)
    }else assert.ok(life.wanted>0||life.pending||life.alarm,mode)
  }
})

test('The officer has to see the damage and the player. A stolen police car is not a witness',()=>{
  for(const mode of ['borrowed','wall','behind','absent','box']){
    const {life,world,patrol,hit,lines,p}=town({driver:mode==='box'})
    if(mode==='box')Object.assign(p.car,{variant:2,model:'tipper'})
    if(mode==='borrowed')patrol.borrowed=true
    if(mode==='wall')world.blocked=(x,z)=>z>6&&z<8
    if(mode==='behind')patrol.yaw=Math.PI
    if(mode==='absent')life.cars.length=0
    hit('glass')
    assert.equal(life.inspection,null,mode)
    assert.equal(life.wanted,0,mode)
    assert.equal(lines.length,0)
    assert.equal(life.pending,null,mode)
  }
})
