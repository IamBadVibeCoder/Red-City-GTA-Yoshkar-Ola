import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {Cast} from '../src/render/people.js'
import {busLayout,busPeople,disposeBusPeople} from '../src/vehicles/bus-people.js'
import {makeCar,poseCar,disposeCar,cabinEye} from '../src/vehicles/index.js'
import {ridersState,riderEntry,stepRiders} from '../src/life/bus-riders.js'
import {transitDoors} from '../src/life/transit-doors.js'
import {Life} from '../src/life/index.js'
import {npcLine} from '../src/story/street.js'

const library=JSON.parse(readFileSync(new URL('../public/actors-v6.json',import.meta.url)))
const cast=new Cast(library)
const origin={x:42,z:15,yaw:.52,hp:100,role:'Даня'}
cast.player=origin
const models=['vector','vega','nefaz','trolley','lineCab','stepCab','midCab']
function vehicle(id='vector',count=9){
  const bus=id!=='trolley'
  return {variant:4,transit:true,bus,shortBus:bus&&id!=='nefaz'&&id!=='midCab',x:42,z:15,yaw:.52,
    hp:100,speed:7,at:0,line:{length:710},next:{name:'Центральный рынок',at:320},
    routeNumber:!bus?'М11':id==='lineCab'?'17К':(id==='stepCab'||id==='midCab')?'22К':id==='vector'?'3-П':'24-П',
    riders:Array.from({length:count},(_,i)=>({variant:[2,5,0,9,16,19,21,6,11][i],hp:100,stops:i+1}))}
}
function checkRig(g,record,seat){
  const {actor,n}=record
  const body=g.userData.vehicle.body
  const b=actor.userData.bones
  const pos=(bone,x=0,y=0,z=0)=>body.worldToLocal(bone.localToWorld(new T.Vector3(x,y,z)))
  const head=pos(b.head),hip=pos(b.torso)
  assert.ok(head.y>1.59&&head.y<2.1,n.variant+' head '+head.y)
  assert.ok(Math.abs(head.x)<1.132,n.variant+' x '+head.x)
  assert.ok(Math.abs(hip.y-seat.y-.08*seat.scale)<.001)
  for(const s of [-1,1]){
    const side=s<0?'L':'R'
    const foot=pos(b['foot'+side])
    assert.ok(foot.y>seat.floor&&foot.y<seat.floor+.212)
    assert.ok(foot.z<hip.z-.19)
    const wrist=b['hand'+side]
    if(n.motorist){
      const [x,y,z,r,tilt,turn]=seat.wheel
      const a=(s===1?.286:Math.PI-.286)+turn
      const rim=new T.Vector3(x+r*Math.cos(a),y+Math.cos(tilt)*r*Math.sin(a),z+Math.sin(tilt)*r*Math.sin(a))
      assert.ok(rim.distanceTo(pos(wrist,0,-.071,-.011))<.055,n.variant+' steering '+side)
    }else{
      const knee=pos(b['shin'+side])
      assert.ok(pos(wrist).y>knee.y+.032,n.variant+' hand '+side)
    }
  }
}

test('Six bus interiors seat real-size people, with a rotating steering rim and a standing player',()=>{
  for(const name of models){
    const c=vehicle(name),g=makeCar(c)
    const player={...origin,passenger:c}
    const layout=busLayout(c)
    assert.ok(layout.seats.length>=9)
    assert.equal(layout.key,name)
    const d=g.userData.vehicle
    const state=busPeople(g,c,cast,0,.033,null,1,player)
    assert.equal(state.crew.size,c.riders.length+2)
    assert.equal(state.places.size,9)
    assert.equal(new Set(state.places.values()).size,9)
    assert.equal(d.driver.visible,false)
    const a=state.crew.get(player).actor
    assert.equal(a.userData.skin,'hero')
    assert.equal(cast.player,origin)
    for(const t of [.1,.2,.3]){
      c.yaw+=.021
      poseCar(g,c,t,.4)
      busPeople(g,c,cast,t,.1,null,1,player)
      g.updateMatrixWorld(true)
      assert.ok(Math.abs(state.pilot.wheel[5])>.09)
      assert.equal(state.rim.rotation.z,state.pilot.wheel[5])
      checkRig(g,state.crew.get(c),state.pilot)
      for(const rider of c.riders)checkRig(g,state.crew.get(rider),state.places.get(rider))
      const palm=d.body.worldToLocal(a.userData.bones.handL.getWorldPosition(new T.Vector3()))
      const rail=layout.hero.rail
      assert.ok(Math.hypot(palm.x-rail.x,palm.z-rail.z)<.09)
    }
    poseCar(g,c,.5,.5,true)
    busPeople(g,c,cast,.5,.1,null,1,player)
    assert.equal(state.crew.has(player),false)
    assert.equal(state.crew.size,10)
    assert.equal(d.driver.visible,false)
    assert.equal(a.parent,null)
    disposeCar(g)
    assert.equal(state.crew.size,0)
    assert.equal(state.rim.parent,null)
  }
})

test('Empty runs have a solitary driver, riders retain seats on exchange and unloading releases old actors',()=>{
  const c=vehicle('vega',0),g=makeCar(c),d=g.userData.vehicle
  const state=busPeople(g,c,cast,0,.01,null,0,origin)
  assert.equal(state.crew.size,1)
  c.riders=[{variant:4,hp:100},{variant:17,hp:92},{variant:22,hp:88}]
  busPeople(g,c,cast,.22,.11,null,0,origin)
  const [leaving,stay]=c.riders
  const removed=state.crew.get(leaving).actor
  const stable=state.crew.get(stay)
  c.riders.shift()
  busPeople(g,c,cast,.37,.11,null,0,origin)
  assert.equal(removed.parent,null)
  assert.equal(state.crew.get(stay),stable)
  assert.equal(state.places.get(stay),stable.seat)
  c.riders.push({variant:15,hp:91})
  busPeople(g,c,cast,.45,.08,null,0,origin)
  assert.equal(state.crew.get(c.riders.at(-1)).n.variant,15)
  assert.equal(state.crew.size,4)
  const camera=new T.PerspectiveCamera()
  camera.position.set(c.x,1.56,c.z+23)
  busPeople(g,c,cast,.53,.08,camera,0,origin)
  assert.ok(state.low?.geometry)
  assert.equal(state.crew.size,0)
  assert.equal(d.driver.visible,false)
  const batch=state.low.geometry
  let freed=false
  batch.addEventListener('dispose',()=>{freed=true})
  camera.position.z=c.z+112
  busPeople(g,c,cast,.61,.08,camera,0,origin)
  assert.equal(d.busPeople,null)
  assert.equal(freed,true)
  assert.equal(d.driver.visible,true)
  disposeBusPeople(g)
  disposeCar(g)
})

test('The cabin camera culls absent riders and the phone never requests a detailed face',()=>{
  for(const name of models){
    const c=vehicle(name),g=makeCar(c),player={...origin,passenger:c}
    const camera=new T.PerspectiveCamera(63,1.973,.07,500)
    cabinEye(c,camera.position)
    poseCar(g,c,.1,.3,true,660)
    for(const offset of [0,.9,-1.23]){
      const yaw=c.yaw+offset
      camera.lookAt(camera.position.clone().add(new T.Vector3(Math.sin(yaw),-.113,-Math.cos(yaw))))
      camera.updateMatrixWorld(true)
      const state=busPeople(g,c,cast,.1,.04,camera,0,player)
      const seen=[...state.crew.values()].filter(p=>p.actor.visible)
      assert.ok(seen.length>=1&&seen.length<10,name+' count '+seen.length)
      assert.ok(seen.every(p=>p.n.seatLOD>=1))
      assert.equal(state.crew.has(player),false)
    }
    disposeCar(g)
  }
})

test('Passengers cross the selected door, sit, leave via the rear and are removed exactly once',()=>{
  for(const name of models){
    const c=vehicle(name,1),g=makeCar(c),rider=c.riders[0]
    const [front,,back]=transitDoors(c)
    const entry={x:c.x+front*Math.sin(c.yaw),z:c.z-front*Math.cos(c.yaw)}
    const life={time:1,hooks:{}}
    riderEntry(c,rider,entry,1)
    function step(time){
      life.time=time
      stepRiders(life,c,origin)
      return busPeople(g,c,cast,time,.1,null,1,origin)
    }
    let state=step(1)
    const record=state.crew.get(rider)
    assert.equal(record.n.variant,rider.variant)
    assert.ok(record.actor.position.x>1.7)
    assert.ok(Math.abs(record.actor.position.z+front)<.002)
    step(8)
    assert.equal(record.n.seated,.47)
    c.at=c.next.at-.05
    step(14)
    assert.equal(ridersState(c).leaving,rider)
    assert.equal(record.n.seated,0)
    c.doorsOpen=true
    c.exchangeAt=15.1
    step(15.09)
    assert.ok(record.actor.position.x>1.621)
    assert.ok(Math.abs(record.actor.position.z+back)<.01)
    c.riders.shift()
    c.exchangeAt=Infinity
    step(15.11)
    assert.equal(record.actor.parent,null)
    assert.equal(state.crew.size,1)
    disposeCar(g)
  }
})

test('Voiced conversations wait for a quiet ride, use matching speakers and end when the player gets off',()=>{
  const c=vehicle('nefaz',3),player={...origin,passenger:c}
  const out=[]
  let busy=true
  const life=new Life({}, {busy:()=>busy,say:(n,line)=>out.push({...line,variant:n.variant})})
  life.player=player
  const step=t=>{life.time=t;stepRiders(life,c,player)}
  step(1);step(24)
  assert.deepEqual(out,[])
  busy=false
  step(25);step(32)
  assert.equal(out.length,1)
  assert.equal(out[0].event,'commute')
  assert.equal(out[0].index,1)
  assert.equal(out[0].variant,c.riders[0].variant)
  step(34.85)
  assert.equal(out.length,2)
  assert.equal(out[1].gender,'f')
  assert.equal(out[1].index,out[0].index)
  assert.equal(out[1].variant,c.riders[1].variant)
  for(const event of out){
    const line=npcLine(event.event,event.gender,event.index)
    assert.ok(line.text&&line.voice)
  }
  player.passenger=null
  step(35);step(145)
  assert.equal(out.length,2)
  assert.equal(ridersState(c).chat,null)
})
