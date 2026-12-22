import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Kit} from '../src/indoors/kit.js'
import {readyAim,sightPerson,armedRoom,demand} from '../src/hold-up.js'
import {venue} from '../src/indoors/venues.js'
function shop(){
  const tenant={type:'bank'},kit=new Kit()
  const room={shop:venue(tenant),door:{id:42},clerk:{x:0,z:-5,variant:1},visitors:[{x:1.75,z:0}],
    guards:[],screens:kit.screens,react(){this.alarm=true}}
  const g={kit,room,tenant,door:room.door,player:{x:0,z:0,ground:0},t:30,life:{alarmAt(){return true}},
    mobile:true,settings:{aim:true},weapon:1,highest:3,aiming:true,lockAim:true,cameraYaw:0,pitch:.03,
    save(){},line(){},hint(){}}
  return g
}
test('A shelf screens the sightline. Counters and low displays leave the line clear',()=>{
  const g=shop()
  g.kit.box(0,0,.57,-1,2,1.14,.6)
  assert.equal(sightPerson(g).n,g.room.clerk)
  g.kit.box(0,0,1.1,-3,3,2.2,.6,.81)
  assert.equal(sightPerson(g),undefined)
  demand(g)
  assert.equal(g.raid,undefined)
  g.cameraYaw=1.57
  assert.equal(sightPerson(g).n,g.room.visitors[0])
  assert.equal(g.raid,undefined)
  demand(g)
  assert.equal(g.weapon,1)
  assert.equal(g.raid.wanted,2)
  assert.ok(g.room.alarm)
})
test('Mobile aim can line up a target, never through a shelf and never by itself in manual mode',()=>{
  const g=shop()
  g.cameraYaw=-.56;g.settings.aim=false
  readyAim(g)
  assert.equal(g.cameraYaw,-.56)
  g.settings.aim=true
  readyAim(g)
  assert.equal(g.cameraYaw,0)
  assert.equal(sightPerson(g).n,g.room.clerk)
  assert.equal(g.raid,undefined)
  g.kit.box(0,0,1,-1.7,1,2,.4)
  g.cameraYaw=-.56;readyAim(g)
  assert.equal(g.cameraYaw,-.56)
  g.room.home={}
  assert.equal(armedRoom(g),false)
})
test('Guard, customer and cashier share alignment checks. No action when aiming away, reloading or downstairs',()=>{
  const g=shop(),n={x:0,z:-2.34}
  g.room.guards.push(n)
  assert.equal(sightPerson(g).n,n)
  for(const key of ['emptyTill','reloadUntil','aiming','weapon','pitch','cameraYaw']){
    const tmp=g[key]
    g[key]=({emptyTill:true,reloadUntil:31,aiming:false,weapon:0,pitch:-.91,cameraYaw:-1.791})[key]
    demand(g)
    assert.equal(g.raid,undefined,key)
    g[key]=tmp
  }
  g.player.ground=2.7
  assert.equal(sightPerson(g),undefined)
  g.player.ground=0
  demand(g)
  assert.equal(g.raid.wanted,3)
  assert.equal(g.raid.target,n)
})
