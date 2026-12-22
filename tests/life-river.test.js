import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {stage,stageAt,stageLocal} from '../src/geo/landing-stage.js'
import {Life} from '../src/life/index.js'
import {besideRoad} from '../src/life/people.js'
import {assignVehicle,outfit,engage} from '../src/life/response.js'
import {eyeHeight,inReach,obstruction,sees} from '../src/life/perception.js'
import {followDeck} from '../src/life/river-pursuit.js'
import {atPier,onSlope,pierSurface} from '../src/life/pier.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {gap,yawTo} from '../src/life/math.js'
import {matchDeck} from '../src/vehicles/deck.js'
import {bridgeTrial} from '../tools/vehicles-river.mjs'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map)
const bridges=world.sites.riverBridges.filter(b=>b.walk)
const dt=1/30

function point(q,yaw=0){
  return {...q,yaw,speed:0,hp:100,ground:world.floor(q.x,q.z)}
}
function officer(life,q,target){
  const n=Object.assign(besideRoad(life,q,2,true),point(q,yawTo(q,target)),{rank:0})
  life.people.push(n)
  outfit(life,n)
  return n
}

test('Both faces of each river bridge can be approached, searched and left without visual pop or body overlap',()=>{
  assert.equal(bridges.length,3)
  for(const b of bridges)for(const dir of [1,-1]){
    for(const mode of ['moving','side','return','radio','search']){
      const r=bridgeTrial(world,b,dir,mode)
      const msg=JSON.stringify(r)
      assert.equal(r.invalid+r.overlap+r.pop+r.noEyes,0,msg)
      assert.ok(r.height<=.003&&r.grade<=.003&&r.above<=.003&&r.jump<.55,msg)
      assert.equal(r.outcome,mode==='return'?'aboard':mode==='search'?'escaped':'arrest',msg)
      if(mode==='moving')assert.ok(r.carSteps>80&&r.walkSteps>16&&r.seen>0,msg)
      if(mode==='side'||mode==='radio')assert.ok(r.walkSteps>24,msg)
    }
  }
})

test('Axle checks stay local to elevated bridges and stop when a cruiser waits',()=>{
  let probes=0
  const w=Object.create(world)
  w.walkSpan=(x,z)=>{probes++;return world.walkSpan(x,z)}
  const b=bridges[0],car={variant:2,police:true,yaw:Math.atan2(b.c,-b.s)}
  for(let i=0;i<5000;i++){
    Object.assign(car,{x:-5000+i,z:120})
    followDeck(w,car)
  }
  assert.equal(probes,0)
  Object.assign(car,b.at(-6))
  for(let i=0;i<1000;i++)followDeck(w,car)
  assert.equal(probes,2)
  assert.ok(car.ground>.48&&car.grade>.11)
  const ref={...car}
  matchDeck(world,ref)
  assert.equal(ref.grade,car.grade)
  Object.assign(car,b.at(-28))
  followDeck(w,car)
  assert.equal(car.ground+car.grade,0)
  assert.equal(probes,2)
})

test('Raised vehicles obstruct a view across a span and gunfire is placed in world coordinates',()=>{
  const b=bridges[0],t=b.length*.5,yaw=Math.atan2(b.c,-b.s)
  const hits=[]
  const life=new Life(world,{policeShot:(n,q,hit)=>{if(hit)hits.push(q)}})
  const p={...point(b.at(t+8),yaw),armed:true}
  p.car={...p,variant:0,driven:true}
  matchDeck(world,p.car)
  life.cars.push(p.car)
  life.report('mission',p,4)
  const n=officer(life,b.at(t-8),p)
  assert.ok(sees(life,n,p))
  assert.ok(eyeHeight(p)>3)
  const van={...point(b.at(t),yaw),variant:2,parked:true}
  matchDeck(world,van)
  life.cars.push(van)
  assert.equal(obstruction(life,n,p)?.car,van)
  assert.equal(sees(life,n,p),false)
  life.cars.pop()
  life.random=()=>.12
  for(let i=0;i<50;i++){
    life.time+=dt
    engage(life,n,p,dt)
  }
  assert.ok(hits.length)
  assert.ok(hits.every(hit=>hit.y>p.ground+.24&&hit.y<p.ground+1.4))
  assert.ok(p.car.dents.every(d=>d.y>.22&&d.y<1.38))
})

test('The floating walk and both gangways use their own level on the first frame and at rest',()=>{
  let observed=0,floating=0
  for(const quality of [0,2])for(const u of [-12,6]){
    const life=new Life(world,{quality})
    const p=point(stageAt(u,-8.6),stage.angle)
    for(let i=0;i<124;i++){
      life.update(dt,p)
      for(const n of life.people){
        if(!atPier(world,n.x,n.z))continue
        observed++
        const pos=stageLocal(n.x,n.z)
        const height=world.floor(n.x,n.z)
        assert.ok(!onSlope(world,n.x,n.z))
        assert.ok(Math.abs(height-n.ground)<.001,JSON.stringify([pos,height,n.ground]))
        if(pos.d< -7.56){
          floating++
          assert.equal(n.ground,stage.floating)
        }
      }
    }
  }
  assert.ok(observed>230&&floating>120)
  const step=(stage.high-stage.foot)/stage.steps
  for(let i=0;i<stage.steps;i++){
    const q=stageAt(0,stage.foot+step*(i+.33))
    assert.ok(Math.abs(pierSurface(q.x,q.z)-stage.bottom*(1-(i+1)/stage.steps))<.001)
  }
})

test('Officers descend via a gangway and return to the same patrol without driving onto the pontoon',()=>{
  for(const u of [-18,0,18]){
    const life=new Life(world,{quality:0}),p=point(stageAt(u,-8.6))
    life.report('mission',p,2)
    life.refreshAt=life.dispatchAt=Infinity
    const site=stageAt(0,30)
    const car=assignVehicle(life,{...point(site,yawTo(site,stageAt(0,0))),speed:4,siren:true},0)
    life.cars.push(car)
    let n,gangways=0,steps=0
    const sample=()=>{
      life.update(dt,p)
      n??=life.people.find(a=>a.patrol===car)
      if(!n)return
      assert.equal(world.blocked(n.x,n.z,.29,n.ground),false)
      assert.ok(Math.abs(n.ground-world.floor(n.x,n.z,n.ground))<.001)
      assert.equal(onSlope(world,n.x,n.z),false)
      const {d}=stageLocal(n.x,n.z)
      if(d<stage.back&&d> -7.56)gangways++
      if(d>stage.foot&&d<stage.high)steps++
    }
    for(let i=0;i<900&&life.arrest<1;i++)sample()
    assert.equal(life.arrest,1)
    assert.ok(gap(n,p)<1.9&&gangways>10&&steps>40)
    assert.ok(stageLocal(car.x,car.z).d>stage.high+3)
    life.dismiss()
    assert.ok(car.uncrewed)
    for(let i=0;i<1200&&!n.boarded;i++)sample()
    assert.ok(n.boarded)
    assert.equal(car.uncrewed,false)
    assert.ok(gap(n,car)<2.3)
  }
  const life=new Life(world)
  life.wanted=2
  const p=point(stageAt(23.42,1.52)),n=officer(life,stageAt(17.2,1.52),p)
  assert.equal(sees(life,n,p),false)
  assert.equal(inReach(life,n,p),false)
})

test('Manual two-wheel vehicles stay mounted and both wheels follow the pier slope',()=>{
  for(const model of ['go','city','trail','classic']){
    const life=new Life(world,{quality:0})
    const q=stageAt(0,stage.high+1.5)
    const p=point(q,yawTo(q,stageAt(0,0)))
    life.player=p
    life.cars.length=0
    const s=blankScooter(p,'probe',model)
    life.scooters.push(s)
    link(s,p)
    let ridden=0
    for(let i=0;i<370&&s.rider;i++){
      life.time+=dt
      life.rideScooter(p,{gas:1},dt)
      if(s.ground<-.5&&s.ground> -1.8){
        assert.ok(!s.walking&&s.mount===1)
        assert.ok(s.grade<-.14&&Number.isFinite(s.rimLift))
        ridden++
      }
    }
    assert.ok(ridden>5&&s.ground<=stage.bottom+.02,model+' '+ridden+' '+s.ground)
  }
})

test('A crowd makes room on the gangways and keeps its footing through sharp player turns',async()=>{
  const {walkThrough,pierPath}=await import('../tools/vehicles-walk.mjs')
  for(const [quality,speed,rain] of [[0,6.25,0],[2,3.85,.65]]){
    // Traffic light phases also affect which passers-by have reached
    // the gangway. Require a real crowd in at least one of two starts
    // and continuous, collision-free footing in both.
    const samples=[0x121026,0x121026+371].map(seed=>walkThrough(world,pierPath,{quality,speed,rain,seed}))
    assert.ok(samples.some(s=>s.near>2&&s.moved>2),JSON.stringify(samples))
    for(const sample of samples){
      assert.ok(sample.near&&sample.moved,JSON.stringify(sample))
      assert.ok(sample.maxStep<=.102&&sample.low>.52,JSON.stringify(sample))
      assert.equal(sample.invalid+sample.unlevel,0)
    }
  }
})

test('Giving way uses displacement, ignores vehicles and does not hijack a crossing or scene',async()=>{
  const {stepAside,footTraffic}=await import('../src/life/personal-space.js')
  const life=new Life(world),p=point(stageAt(0,1))
  const n=Object.assign(besideRoad(life,p,8),point(stageAt(1.33,1)),{rest:16})
  footTraffic(life,p,dt)
  Object.assign(p,stageAt(.17,1))
  footTraffic(life,p,dt)
  const input={...n,walk:null}
  const move=(life,n,p,dt,bearing,speed)=>{
    n.x+=Math.sin(bearing)*speed*dt
    n.z-=Math.cos(bearing)*speed*dt
  }
  for(const skip of [{crossing:{phase:2}},{interview:true},{appearance:'Соня'},{police:true},{errand:{}}]){
    assert.equal(stepAside(life,{...input,...skip},p,dt,()=>true,move),false)
  }
  assert.ok(stepAside(life,n,p,dt,()=>true,move))
  assert.ok(gap(input,n)<.1&&gap(input,n)>.03)
  const q=stageLocal(n.x,n.z)
  assert.ok(Math.abs(q.d-1)>.03&&Math.abs(q.u-1.33)<.0001)
  Object.assign(p,stageAt(.34,1),{car:{}})
  footTraffic(life,p,dt)
  assert.equal(stepAside(life,n,p,dt,()=>true,move),false)
  Object.assign(p,stageAt(4,1),{car:null})
  footTraffic(life,p,dt)
  assert.equal(life.flow.speed,0)
})
