import test from 'node:test'
import assert from 'node:assert/strict'
import {rideLines} from '../src/story/rides.js'
import {driverBeats} from '../src/story/driver.js'
import {seatedFares} from '../src/fares.js'
import {rideChat,talkOnRoad} from '../src/ride-talk.js'

function simulated(id='d07-g1'){
  const c={hp:100,speed:14,waitingPassengers:0,pendingSeats:0}
  const roster=seatedFares([],driverBeats.find(q=>q.id===id))
  const played=[]
  return {player:{car:c},fareCar:c,rideChat:rideChat(id),t:0,life:{},passengers:roster.length,
    sound:{stopVoice(){this.stopped=true}},roster,played,
    line(_,q){this.subtitle={...q};played.push(q)},
    tick(sec){
      for(let f=0;f<Math.round(sec*30);f++){
        this.t+=1/30
        if(this.subtitle?.end<this.t)this.subtitle=null
        talkOnRoad(this,1/30)
      }
    }}
}
test('A running ride conversation uses the actual passengers on each branch and cannot monopolise the radio',()=>{
  let total=0
  for(const [id,lines] of Object.entries(rideLines)){
    const g=simulated(id)
    assert.ok(g.passengers>0)
    g.tick(21)
    assert.deepEqual(g.played.map(v=>v.id),lines.map(v=>v.id),id)
    assert.ok(!g.rideChat&&!g.subtitle)
    for(const line of g.played){
      if(line.seat===-1)assert.equal(line.speaker,'Даня')
      else{
        const person=g.roster[line.seat]
        assert.ok(person!=null,id)
        if(typeof person==='string')assert.equal(line.speaker,person)
      }
      total++
    }
  }
  assert.equal(total,50)
})
test('Passing traffic, boarding and calls do not start a conversation intended for the player’s fare',()=>{
  const g=simulated()
  g.player.car.waitingPassengers=1
  g.tick(4)
  g.player.car.waitingPassengers=0
  g.player.car.speed=0
  g.tick(4)
  g.player.car.speed=11
  g.sound.speaking=true
  g.tick(4)
  g.sound.speaking=false
  g.life.pending={}
  g.tick(4)
  assert.equal(g.played.length,0)
  g.life.pending=null
  g.tick(.2)
  assert.equal(g.played.length,1)
  g.life.wanted=1
  g.tick(4)
  assert.ok(!g.subtitle&&g.sound.stopped)
  g.life.wanted=0
  g.rideChat=rideChat(g.rideChat.id,g.rideChat.cursor)
  g.tick(1.25)
  assert.equal(g.played[1].speaker,'Даня')
  g.player.car=null
  g.tick(6)
  assert.equal(g.played.length,2)
  g.passengers=0
  g.tick(1)
  assert.equal(g.rideChat,null)
  for(const invalid of ['constructor','__proto__',null,42,'d07-g2'])assert.equal(rideChat(invalid),null)
})
