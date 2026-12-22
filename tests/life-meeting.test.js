import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {gap,insideCar,streetBodies} from '../src/life/math.js'
import {Life} from '../src/life/index.js'
import {moveCar} from '../src/life/traffic.js'
import {makePerson} from '../src/life/people.js'
import {driveCar} from '../src/vehicles/handling.js'
import {engage} from '../src/life/response.js'
import {Campaign} from '../src/story/driver.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map),dt=1/30
function load(data){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{story:data})
  return g
}
function tick(g,n){for(let i=0;i<n;i++)g.step(dt,{})}
function arrive(id,title,reverse=false,errand=true){
  const line=new Campaign()
  while(!line.done&&line.goal?.id!==id){
    if(line.goal)line.complete()
    else line.next(line.dialogue.choice?0:undefined)
  }
  const {x,z}=line.goal
  const road=world.nearest(x,z,45).s
  const yaw=Math.atan2(road.dx,-road.dz)+(reverse?Math.PI:0)
  const g=load({campaign:line.snapshot(),car:{x,z,yaw},driving:true,passengers:1,fares:[title]})
  assert.equal(g.goal.id,id)
  tick(g,1)
  if(id==='d41-g3'&&errand){
    // The next conversation follows an indoor errand.
    const n=g.life.meeting?.person
    assert.equal(n.appearance,title)
    assert.equal(g.partner,null)
    tick(g,65)
    assert.equal(g.goal.kind,'enter')
    g.advance()
    while(g.dialogue)g.advance()
    assert.equal(g.goal.id,'d42-g1')
    assert.equal(g.partner,n)
  }
  return g
}
const roster=[['d31-g3','Соня'],['d38-g3','Витя Плюс'],['d41-g3','Соня']]
function check(g,n){
  assert.equal(g.partner,n)
  assert.equal(g.life.meeting.person,n)
  assert.equal(g.life.people.filter(o=>o.appearance===n.role).length,0)
  assert.equal(g.fares.length,0)
  if(g.goal)assert.ok(gap(g.guidance,n)<.001)
}

test('At the former checkpoint, on Stroiteley and near the bridal store the rider becomes the same conversation partner',()=>{
  for(const [id,title] of roster)for(const reverse of [false,true]){
    const g=arrive(id,title,reverse)
    const n=g.partner
    assert.equal(g.goal.kind,'talk')
    assert.equal(n.appearance,title)
    assert.ok(gap(n,g.goal)>3)
    check(g,n)
    g.ride()
    let last={x:n.x,z:n.z}
    for(let i=0;i<510&&gap(g.goal,n)>.39;i++){
      tick(g,1)
      const label=id+' '+reverse+' '+i
      assert.ok(gap(last,n)<.077,label+' jump')
      assert.ok(!world.blocked(n.x,n.z,.18),label+' wall')
      if(!n.ride)assert.ok(!insideCar(n,g.car,.184),label+' cab')
      last={x:n.x,z:n.z}
      check(g,n)
    }
    assert.ok(gap(n,g.goal)<.51,id+' '+reverse+' remaining '+gap(n,g.goal))
    assert.ok(!n.ride&&!g.car.pickupDoors.some(Boolean))
    Object.assign(g.player,{x:n.x+.81,z:n.z+.42})
    assert.equal(g.interaction[1],'mission')
    g.action()
    let turns=0
    while(g.dialogue?.actor===title){
      check(g,n)
      assert.equal(n.speaking,g.dialogue.speaker===title)
      g.advance()
      turns++
    }
    assert.ok(turns>=3)
    assert.ok(!g.life.meeting)
    assert.equal(g.life.people.filter(p=>p===n).length,1)
  }
})

test('Saving during the cab exit and while walking resumes at the same meeting without serialising the scene',()=>{
  for(const [id,title] of roster.slice(0,2))for(const frames of [0,14,64]){
    const g=arrive(id,title)
    tick(g,frames)
    const n=g.partner
    g.save()
    const saved=JSON.parse(JSON.stringify(g.runs.story))
    assert.ok(JSON.stringify(saved.meeting).length<280)
    const next=load(saved)
    check(next,next.partner)
    assert.equal(next.partner.appearance,title)
    assert.ok(gap(next.partner,n)<.03)
    if(n.ride){
      assert.ok(next.partner.ride?.car===next.car)
      assert.ok(Math.abs(next.partner.ride.progress-n.ride.progress)<.021)
    }
    tick(next,420)
    assert.ok(!next.partner.ride)
    assert.ok(gap(next.partner,next.goal)<.5,id+' '+frames+' remaining '+gap(next.partner,next.goal))
    assert.ok(!next.car.pickupDoors?.some(Boolean))
  }
})

// Use an empty part of the boulevard to test both directions without
// moving the actual mission markers or adding ambient traffic.
function crossing(speed){
  const life=new Life(world)
  const c={x:2450.92,z:-480.78,yaw:1.894,speed,variant:0,hp:100,driven:true}
  const location=(front,side=0)=>({x:c.x+Math.sin(c.yaw)*front+Math.cos(c.yaw)*side,
    z:c.z-Math.cos(c.yaw)*front+Math.sin(c.yaw)*side})
  const p={...c,car:c}
  const start=location(speed<0?-5:5)
  const road=world.nearest(c.x,c.z,40)
  const n=makePerson(life,road.s,road.t,1,13)
  Object.assign(n,start,{appearance:'Соня',yaw:c.yaw-Math.PI})
  life.cars=[c]
  life.player=p
  life.people.push(n)
  life.meetPartner({...start,actor:'Соня'})
  life.refreshAt=life.lotNext=Infinity
  return {life,c,n,p,location}
}

test('A protected partner is physical for crossing traffic and the driver while walking to the meeting',()=>{
  for(const speed of [0,6.6,18,-6.27]){
    const {life,c,p,n}=crossing(speed)
    assert.equal(streetBodies(life)[0],n)
    assert.equal(life.people.length,0)
    const probe={...c}
    assert.equal(moveCar(life,probe,p,dt,speed<0?-90:90,0),false)
    let braked=false,cleared=false
    const start={x:n.x,z:n.z}
    for(let i=0;i<165;i++){
      const impact=driveCar(c,{gas:speed<0?-1:1,steer:0},dt,world,life)
      assert.equal(impact,0)
      braked||=c.brake
      Object.assign(p,{x:c.x,z:c.z,speed:c.speed})
      life.update(dt,p)
      assert.ok(!insideCar(n,c,.22),speed+' touched at '+i)
      assert.equal(life.wanted,0)
      assert.equal(n.hp,100)
      if(gap(n,start)>1.3)cleared=true
      if(cleared&&gap(c,start)>5)break
    }
    assert.ok(braked&&cleared&&gap(c,start)>5,speed+' blocked '+gap(n,start)+' '+gap(c,start))
    c.speed=0
    for(let i=0;i<140;i++)life.update(dt,p)
    assert.ok(gap(n,start)<.4,speed+' did not come back')
    assert.ok(!life.people.includes(n))
    life.meetPartner(null)
    assert.deepEqual(streetBodies(life),[n])
  }
})

test('Police hold fire across a partner, and a nearby shot causes one reaction without losing the meeting',()=>{
  const {life,c,p,n,location}=crossing(0)
  const officer={...location(10),hp:100,weapon:1,focus:true,readyAt:0,rounds:7,rank:1,
    crouch:0,flank:1,burst:0,unit:'patrol'}
  life.wanted=3
  p.armed=true
  assert.ok(engage(life,officer,p,dt))
  assert.equal(officer.rounds,7)
  Object.assign(officer,location(10,1.8))
  assert.ok(engage(life,officer,p,dt))
  assert.equal(officer.rounds,6)
  life.wanted=0
  let warnings=0
  life.hooks.say=(speaker,line)=>{
    if(speaker===n&&line.event==='danger')warnings++
  }
  for(let i=0;i<6;i++)life.update(dt,p)
  assert.ok(n.crouch>.23)
  assert.equal(warnings,1)
  assert.equal(life.meeting.person,n)
  assert.equal(life.wanted,0)
  for(let i=0;i<60;i++)life.update(dt,p)
  assert.equal(n.crouch,0)
  assert.equal(warnings,1)
  assert.ok(gap(c,n)>3)
})

test('The bride waits in the courtyard while the marker stays at the shop, including reload and a call',()=>{
  let g=arrive('d41-g3','Соня',true,false)
  for(const time of [14,120,810]){
    tick(g,time)
    const n=g.life.meeting.person
    assert.equal(g.goal.id,'d41-g4')
    assert.equal(n.appearance,'Соня')
    assert.equal(g.partner,null)
    assert.equal(g.guidance,g.goal)
    assert.equal(g.life.people.find(p=>p.appearance===n.appearance),undefined)
    assert.ok(gap(n,g.goal)>10)
    if(time>400)assert.ok(gap(g.life.meeting.target,n)<.4)
    if(g.player.car)g.ride()
    g.save()
    g=load(JSON.parse(JSON.stringify(g.runs.story)))
    assert.equal(g.partner,null)
    assert.equal(g.guidance.id,'d41-g4')
    assert.ok(gap(n,g.life.meeting.person)<.03)
  }
  const n=g.life.meeting.person
  g.advance()
  while(g.dialogue){
    assert.equal(g.partner,null)
    assert.equal(g.life.meeting.person,n)
    g.advance()
  }
  assert.equal(g.guidance.id,'d42-g1')
  check(g,n)
})
