import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {makePerson,updatePerson} from '../src/life/people.js'
import {Online} from '../src/net/client.js'

function town(){
  const world=new World({bounds:[-240,-240,240,-240,240,240,-240,240],buildings:[],areas:[],
    roads:[{type:'secondary',width:10,p:[0,80,0,-80]}]})
  const life=new Life(world,{quality:0})
  life.player={x:0,z:0,yaw:0,speed:0,hp:100,ground:0}
  const add=(x,z,v,police=false)=>{
    const n=Object.assign(makePerson(life,world.segments[0],80,1,v,police),{x,z,yaw:Math.PI})
    life.people.push(n)
    return n
  }
  const a=add(5.8,-7,4),b=add(5.8,-21,6),c=add(-6,-82,3)
  const advance=seconds=>{
    for(let i=0;i<seconds*30;i++){
      life.time+=1/30
      for(const n of [a,b])updatePerson(life,n,life.player,1/30)
    }
  }
  return {a,b,c,life,add,advance}
}
test('An eyewitness dials while running, then resumes fleeing. A distant pedestrian stays calm.',()=>{
  const {a,b,c,life,advance}=town()
  life.report('shot',life.player,1)
  assert.ok(life.pending)
  advance(.5)
  assert.ok(a.speed>3.7)
  assert.ok(a.z< -7&&b.z< -21)
  assert.equal(c.alarm,undefined)
  advance(.6)
  assert.equal(a.gesture,'call')
  advance(1.3)
  assert.ok(a.speed>3.7)
})
test('Remote shots disperse bystanders and trigger one witness without blaming the viewer',()=>{
  const {a,b,c,life,add,advance}=town()
  const officer=add(6,7,5,true)
  const g={life,player:life.player,sound:{fx(){}},effects:[],t:1}
  const net=g.net=new Online(g,{}, {name:'Гость',team:'r'})
  net.lastImpact=Infinity
  const shot={id:3,room:'',x:0,z:-2,weapon:'1',fire:true,y:0,yaw:0,team:'s'}
  net.syncEntities({players:[{...shot,room:'10:1'}],cops:[]})
  assert.equal(a.alarm,undefined)
  net.syncEntities({players:[shot],cops:[]})
  advance(.4)
  assert.ok(a.speed>3.7)
  assert.ok(b.speed>3.7)
  assert.equal([a,b].filter(p=>p.call>life.time).length,1)
  assert.equal(officer.alarm,undefined)
  assert.equal(c.alarm,undefined)
  assert.equal(life.wanted,0)
  assert.ok(!life.pending)
})
