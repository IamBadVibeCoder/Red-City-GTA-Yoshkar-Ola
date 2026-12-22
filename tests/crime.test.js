import test from 'node:test'
import assert from 'node:assert/strict'
import {Life} from '../src/life/index.js'
import {World} from '../src/geo/index.js'
import {damagedStreet,crashReport} from '../src/life/crime.js'
function town(){
  const w=new World({bounds:[-400,-400,400,-400,400,400,-400,400],buildings:[],areas:[],lights:[],
    roads:[{p:[0,300,0,-300],type:'secondary',width:10}]})
  const life=new Life(w,{quality:0})
  const a={x:0,z:0,hp:100,yaw:0,variant:0,driven:true}
  const b={x:0,z:-4.5,hp:90,yaw:0,variant:0}
  const officer={x:5,z:8,yaw:-.31,police:true,variant:2,hp:100}
  life.player={x:0,z:0,yaw:0,car:a,hp:100}
  life.cars=[a,b]
  return {life,a,b,officer,w}
}
test('Порча ограды не выдаёт координаты при поиске и не складывает звёзды',()=>{
  const {life,a,officer}=town()
  life.people.push(officer)
  for(const kind of ['picket','chain','fence','barrier','bin','lamp','standard','sign','bench']){
    assert.ok(!damagedStreet(life,{kind,x:0,z:-1}))
    life.time+=3
  }
  assert.ok(!life.wanted&&!life.inspection&&!life.pending)
  life.report('mission',a,1,true)
  const seen=life.lastSeen,contact=life.lastContact
  life.time+=19
  life.search=8
  for(const kind of ['picket','glass','stop','light'])damagedStreet(life,{kind,x:111,z:-53})
  assert.equal(life.wanted,1)
  assert.equal(life.lastSeen,seen)
  assert.equal(life.lastContact,contact)
  assert.equal(life.search,8)
})
test('Учитывается импульс машины игрока и возможность патруля увидеть удар',()=>{
  const {life,a,b,w,officer}=town()
  life.people.push(officer)
  a.hitCar=b
  for(const [speed,approach] of [[4,4],[8.6,8.6],[18,.05],[22,4]]){
    a.hitApproach=approach
    assert.ok(!crashReport(life,b,speed,a))
  }
  assert.ok(!life.wanted&&!life.pending)
  a.hitApproach=12
  const original=w.blocked
  w.blocked=()=>true
  assert.equal(crashReport(life,b,12,a),false)
  w.blocked=original
  assert.equal(crashReport(life,b,12,a),true)
  assert.equal(life.wanted,1)
})
test('Повторные касания не превращают погоню в пять звёзд. Нападение на патруль серьёзнее',()=>{
  const {life,a,b,officer}=town()
  b.police=true
  a.hitCar=b;a.hitApproach=4.8
  crashReport(life,b,4.8,a)
  assert.equal(life.wanted,0)
  a.hitApproach=10
  crashReport(life,b,10,a)
  assert.equal(life.wanted,1)
  for(let i=0;i<8;i++){
    life.time+=12
    crashReport(life,b,10,a)
    life.report('theft',a,1,true)
  }
  assert.equal(life.wanted,2)
  life.time+=10
  crashReport(life,officer,9,a,true)
  assert.equal(life.wanted,3)
  for(let i=0;i<3;i++){life.time+=10;life.report('assault',officer,3,true)}
  assert.equal(life.wanted,5)
})
