import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {makePerson} from '../src/life/people.js'
import {invitePhoto} from '../src/life/photo-pair.js'
import {angle,gap,yawTo} from '../src/life/math.js'
import {npcLine} from '../src/story/street.js'
import map from '../public/data/world.json' with {type:'json'}
import scenes from '../src/photo-spots.json' with {type:'json'}
import contest from '../src/postcard-spots.json' with {type:'json'}

const w=new World(map),dt=1/30
function shoot(){
  const p={x:5208,z:-2288,yaw:0,hp:100,speed:0},fixtures=new Fixtures(w),spoken=[]
  fixtures.refresh(p)
  const life=new Life(w,{fixture:(x,z,d)=>fixtures.at(x,z,d),say:(n,l)=>spoken.push({...l,at:life.time})})
  Object.assign(life,{rain:0,minutes:997,player:p,refreshAt:Infinity})
  function at(x,z,v){
    const {s,t}=w.nearest(x,z,24,s=>s.r.waterTower)
    const n=makePerson(life,s,t,1,v)
    Object.assign(n,{x,z})
    life.people.push(n)
    return n
  }
  const m=at(5203.2,-2278.2,2),a=at(5204.9,-2279,3)
  return {p,m,a,life,fixtures,spoken}
}
test('Пара прохожих в сквере Семёновки сама находит место, фотографирует, убирает телефон и продолжает прогулку',()=>{
  for(let i=0;i<3;i++){
    const {life,m,a,p,spoken}=shoot()
    assert.ok(invitePhoto(life,m,a,p,i))
    const {photo}=m.chat
    let steps=0,held=false
    for(let frame=0;frame<342;frame++){
      const before={x:a.x,z:a.z}
      life.update(dt,p)
      assert.ok(gap(a,before)<.156)
      if(!m.chat)break
      if(a.speed>.4)steps++
      if(photo.shutter&&a.snapshot>.95&&m.cameraLift>.96){
        assert.ok(m.reading)
        assert.ok(Math.abs(angle(m.yaw-yawTo(m,a)))<.11)
        assert.ok(Math.abs(angle(a.yaw+a.glance-yawTo(a,m)))<.115)
        assert.ok(gap(m,a)>3.11&&gap(m,a)<3.54)
        held=true
      }
    }
    assert.ok(steps>24&&held)
    assert.equal(life.people.length,2)
    assert.ok(!m.chat&&!a.chat&&!a.snapshot&&!m.cameraLift&&!m.reading)
    assert.ok(!invitePhoto(life,m,a,p,i))
    assert.deepEqual(spoken.map(l=>[l.event,l.gender,l.index]),[['photoPose','f',i],['photoPose','m',i]])
    for(const l of spoken)assert.ok(npcLine(l.event,l.gender,l.index).voice)
    const diff=spoken[1].at-spoken[0].at-[2.04,1.848,1.416][i]
    assert.ok(diff>.244&&diff<.457)
  }
})
test('Если кто-то перекрыл кадр, прохожие ждут. При угрозе немедленно прерываются',()=>{
  const {life,m,a,p}=shoot()
  assert.ok(invitePhoto(life,m,a,p,1))
  const {photo}=m.chat
  for(let i=0;i<102;i++)life.update(dt,p)
  const {x,z}=p
  p.x=(m.x+a.x)*.5
  p.z=(m.z+a.z)*.5
  for(let i=0;i<38;i++)life.update(dt,p)
  assert.ok(!photo.shutter&&m.reading)
  p.x=x;p.z=z
  for(let i=0;i<7;i++)life.update(dt,p)
  assert.ok(photo.shutter&&a.snapshot>.85)
  life.shots={x:m.x,z:m.z,until:life.time+3}
  for(let i=0;i<16;i++)life.update(dt,p)
  assert.ok(!m.chat&&!a.chat&&!m.reading&&!a.snapshot&&!m.cameraLift)
  assert.ok(m.gesture==='flee'&&a.gesture==='flee')
})
test('Съёмка не мешает заказам, заданиям фотоконкурса и сюжетным ракурсам',()=>{
  const {p,m,a,life}=shoot()
  life.hooks.busy=()=>true
  assert.ok(!invitePhoto(life,m,a,p,2))
  life.hooks.busy=()=>false
  life.rain=.42
  assert.ok(!invitePhoto(life,m,a,p,2))
  life.rain=0
  for(const spot of [...Object.values(scenes),...Object.values(contest).map(c=>c.spot)]){
    Object.assign(m,spot)
    a.x=m.x+1.25;a.z=m.z
    assert.ok(!invitePhoto(life,m,a,p,2))
  }
})
test('В сквере работают скамейки и прогулки по тропам, персонажи уступают друг другу',()=>{
  const {p,life,fixtures}=shoot()
  life.reset()
  life.quality=2
  const parking=new Parking(),lanes=new Set(),people=new Set(),sat=new Set()
  let contact=0,talk=0
  for(let i=0;i<30*18;i++){
    parking.update(life,p,localModel)
    life.update(dt,p)
    if(i%4)continue
    for(const n of life.people){
      if(!n.walk?.segment?.r.waterTower)continue
      people.add(n);lanes.add(n.walk.segment)
      if(n.bench&&n.seated)sat.add(n)
      if(n.chat)talk++
      if(!n.bench&&!n.scooter&&(w.blocked(n.x,n.z,.19)||fixtures.at(n.x,n.z,.19)))contact++
    }
  }
  assert.ok(people.size>=13&&sat.size>=2&&lanes.size>=18&&talk>0)
  assert.equal(contact,0)
})
