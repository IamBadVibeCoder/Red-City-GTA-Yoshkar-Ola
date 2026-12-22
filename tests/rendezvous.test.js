import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crewVariant,leaveScene,meetCrew,planMeeting} from '../src/rendezvous.js'
import {streetBodies} from '../src/life/math.js'
import {shielding,clearView} from '../src/fighting.js'

function encounter(){
  const goal={id:'d52-g2',x:-2291.7,z:-2847.9}
  const group=[0,1,2,3].map(i=>({x:i-1.5,z:-11,roadRole:true,hp:100,variant:crewVariant(i,goal)}))
  const observer={x:3,z:-2,hp:98}
  const life={time:1,people:[observer,...group],cars:[{x:0,z:-5,variant:4,shortBus:true,yaw:Math.PI/2}]}
  const g={life,player:{x:0,z:0},world:{solid(){return false}},goal,campaign:{meetingAhead:{goal}}}
  planMeeting(g)
  g.crowd.actors=group
  return {g,life,group,observer}
}
test('Компания за автобусом остаётся в кадре при переходе из разговора в бой',()=>{
  const {g,life,group,observer}=encounter()
  const before=group.map(n=>[n.x,n.z,n.variant])
  assert.ok(group.every(n=>shielding(g,n,g.player,false)?.car===life.cars[0]))
  const crew=meetCrew(g,()=>true,clearView)
  assert.deepEqual(life.people,[observer])
  assert.deepEqual(crew.map(n=>[n.x,n.z,n.variant]),before)
  assert.ok(crew.every((n,i)=>n===group[i]&&!n.roadRole))
  assert.equal(g.crowd,null)
  g.enemies=life.rivals=crew
  const rider={x:-3,z:2}
  life.meeting={person:rider}
  const bodies=streetBodies(life)
  assert.equal(streetBodies(life),bodies)
  assert.deepEqual(bodies,[observer,...crew,rider])
  const down=crew[1]
  down.hp=0;down.hostile=true;down.ragdoll={weight:.83}
  leaveScene(g)
  assert.equal(down.ragdoll.weight,.83)
  assert.equal(down.hostile,false)
  assert.ok(down.removeAt>life.time)
  assert.deepEqual(streetBodies(life),[observer,down,rider])
})
test('Если кто-то ранен или перепуган, он может укрыться и не превращается в соперника',()=>{
  const {g,group,life}=encounter()
  group[0].hp=30
  group[1].alarm=30
  group[2].ride={}
  const crew=meetCrew(g,()=>true,clearView)
  assert.deepEqual(crew,[null,null,null,group[3]])
  assert.ok(group.slice(0,3).every(n=>life.people.includes(n)&&!n.roadRole))
})
