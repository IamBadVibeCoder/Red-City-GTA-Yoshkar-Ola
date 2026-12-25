import test from 'node:test'
import assert from 'node:assert/strict'
import {panicVisitors,tickVisitorPanic} from '../src/indoor-fight.js'
import {indoorShot} from '../src/indoor-gun.js'

function scene(){
  const guest={x:0,z:-3,yaw:0,phone:true,queueIndex:1}
  const guard={x:2,z:0,security:true,weapon:1}
  const clerk={x:1,z:-5}
  const seat={x:-3,z:2,seated:true,reading:true}
  const reports=[]
  const room={exit:{x:0,z:4},visitors:[guest],waiting:[seat],guards:[guard],clerk,
    blocked:(x,z,r)=>Math.abs(x)<1.17+r&&Math.abs(z)<.27+r}
  const g={room,t:10,player:{x:4,z:0,hp:100},life:{report:(...a)=>reports.push(a)},settings:{aim:false},
    hint(){},canAimInside:true,cameraYaw:Math.PI,weapon:1,clip:[0,12],effects:[],sound:{fx(){}}}
  function advance(seconds){
    for(let i=0;i<seconds*60;i++){
      g.t+=1/60
      tickVisitorPanic(g,1/60)
      assert.ok(!room.blocked(guest.x,guest.z,.26,guest.ground||0))
    }
  }
  return {g,room,guest,guard,clerk,seat,reports,advance}
}

test('A remote gunshot disperses shoppers around shelves without accusing a local player',()=>{
  const {g,room,guest,guard,clerk,seat,reports,advance}=scene()
  const bystander={x:-3,z:1,job:'customer',yaw:0}
  const staff={x:1,z:-4,job:'outlet'}
  room.visitors.push(bystander,staff)
  panicVisitors(g)
  const state=room.panic.get(guest)
  advance(.2)
  panicVisitors(g)
  assert.equal(room.panic.get(guest),state)
  advance(9)
  assert.ok(guest.offstage&&bystander.offstage)
  assert.ok(seat.handsUp>.8&&!seat.reading&&!guest.phone)
  assert.equal(seat.z,2)
  assert.deepEqual(clerk,{x:1,z:-5})
  assert.deepEqual(guard,{x:2,z:0,security:true,weapon:1})
  assert.deepEqual(staff,{x:1,z:-4,job:'outlet'})
  assert.ok(!room.brawl&&!room.alarm&&!g.raid)
  assert.deepEqual(reports,[])
})

test('Empty weapons do not frighten visitors. Local shots keep the normal crime response',()=>{
  const {g,room,guest,reports,advance}=scene()
  g.reload=()=>{}
  g.clip[1]=0
  indoorShot(g)
  assert.ok(!room.panic)
  g.clip[1]=1
  indoorShot(g)
  assert.equal(g.clip[1],0)
  assert.ok(room.brawl&&room.alarm)
  assert.equal(reports[0][0],'shot')
  advance(8)
  assert.ok(guest.offstage)
})

test('Gunfire during a robbery or guard response keeps the original raid target and status',()=>{
  for(const fire of ['guard','raid','patrol']){
    const {g,room,guest,guard,reports,advance}=scene()
    g.raid={target:guard,progress:.4,wanted:3,fired:fire==='raid'}
    if(fire==='guard')guard.trigger=.13
    if(fire==='patrol')room.responders=[{trigger:.09,police:true,weapon:1,x:-3,z:0}]
    advance(8)
    assert.ok(guest.offstage)
    assert.equal(g.raid.target,guard)
    assert.equal(g.raid.progress,.4)
    assert.equal(g.raid.wanted,3)
    assert.deepEqual(reports,[])
  }
})

test('Visitors descend a real slope before taking the exit on the lower floor',()=>{
  const {g,room,guest,advance}=scene()
  room.balcony={flights:[{x:0,start:1,end:-2,from:0,to:2}]}
  room.floor=(_x,z)=>Math.max(0,Math.min(2,(1-z)*2/3))
  room.blocked=(x,z,r,h)=>Math.abs(room.floor(x,z)-h)>.2
  guest.ground=2
  panicVisitors(g)
  advance(1)
  assert.ok(guest.ground>0&&guest.ground<2)
  advance(4)
  assert.ok(guest.offstage)
  assert.equal(guest.ground,0)
})

test('A long gallery can be evacuated past a person standing on the aisle axis',()=>{
  const {g,room,guest,advance}=scene()
  room.exit.z=39
  Object.assign(g.player,{x:0,z:13})
  panicVisitors(g)
  advance(26)
  assert.ok(guest.offstage)
})

test('Visitors take the nearest available street entrance, and fallen actors stay down',()=>{
  const {g,room,guest,advance}=scene()
  const injured={x:1,z:1,hp:0}
  room.visitors.push(injured)
  room.shopExit={x:1,z:-4}
  panicVisitors(g)
  advance(1)
  assert.ok(guest.offstage&&guest.z<0)
  assert.deepEqual(injured,{x:1,z:1,hp:0})
})
