import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {standAt} from '../src/life/cycle-space.js'
import {blankScooter,link} from '../src/life/scooter-motion.js'
import {scooterLane,ridingZone} from '../src/life/scooter-map.js'
import {followPath} from '../src/life/scooter-traffic.js'
import {acknowledge,blocksFrontPath,beginVisit,gardenClear,gardenRoute,neighbours} from '../src/life/neighbours.js'
import {makePerson,updatePerson} from '../src/life/people.js'
import {makeView} from '../src/life/streaming.js'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {closedArm,gated} from '../src/life/junction.js'
import {moveCar} from '../src/life/traffic.js'
import {distance2,gap,point,yawTo} from '../src/life/math.js'
import map from '../public/data/world.json' with {type:'json'}

const world=new World(map)

test('opera service gate shared by two short segments blocks only the closed approach',()=>{
  const gate=world.sites.baton
  const fixtures=new Fixtures(world)
  fixtures.refresh(gate)
  const life=new Life(world,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const entry=world.segments.filter(s=>s.barrier&&distance2(gate,s.barrier)<.001)
  assert.equal(entry.length,2)
  const panel=fixtures.at(gate.x,gate.z,.13)
  assert.equal(panel.kind,'barrier')
  const player={x:100,z:80}
  const cars=[]
  for(const s of entry){
    assert.ok(gated(life,s))
    const dir=gap(s.a,gate)<.1?1:-1,node=dir===1?s.b:s.a
    for(const next of node.links){
      if(!next.r.drive||next===s)continue
      // The service lane at the far end also has its own surveyed
      // barrier. It must not be mistaken for the opera's conductor.
      const other=next.liftGates?.find(q=>q.osm===9739268661)
      if(other){
        assert.ok(gap(other,node)>11)
        assert.ok(gap(other,gate)>13)
        assert.equal(fixtures.at(other.x,other.z,.13)?.osm,other.osm)
      }
      assert.equal(gated(life,next),!!other)
      for(let t=0;t<=Math.min(next.len,9);t+=.16){
        const p=point(next,next.a===node?t:next.len-t)
        const yaw=Math.atan2(next.dx,-next.dz)
        const c={...p,x:p.x+next.dx*.04,z:p.z+next.dz*.04,yaw,variant:0}
        assert.equal(closedArm(life,c,p,yaw),false,'adjacent '+next.id)
      }
    }
    const p=point(s,dir===1?2.36:s.len-2.36)
    const car={...p,yaw:yawTo(p,gate),variant:0,speed:5}
    assert.equal(moveCar(life,car,player,1/30,5,0),false)
    assert.equal(gap(p,car),0)
    cars.push(car)
  }
  fixtures.damage(panel,999,{x:1,z:0})
  for(const s of entry)assert.equal(gated(life,s),false)
  for(const c of cars)assert.ok(moveCar(life,c,player,1/30,5,0))
})

const dt=1/30

test('Both motorcycle directions open the arm for a mounted rider, not for a vacant stand or an idle cyclist',()=>{
  const gate=world.sites.baton
  for(const driver of ['npc','hero'])for(const sign of [-1,1]){
    const fixtures=new Fixtures(world)
    fixtures.refresh(gate)
    const panel=fixtures.at(gate.x,gate.z,.13)
    const yaw=gate.angle+(sign<0?Math.PI:0)
    const p={x:gate.x-5.8*Math.sin(yaw),z:gate.z+5.8*Math.cos(yaw),yaw,hp:100}
    const m=blankScooter(p,'motor','classic')
    const bike=blankScooter(p,'pedal','city')
    link(bike,{...p},ridingZone(world,bike))
    const life={world,people:[],cars:[],scooters:[m,bike]}
    for(let i=0;i<35;i++)fixtures.senseLifts(dt,life)
    assert.equal(panel.lift,0)
    link(m,p,ridingZone(world,m))
    if(driver==='hero'){life.player=p;life.scooters=[bike]}
    else life.people.push(p)
    for(let i=0;i<35;i++)fixtures.senseLifts(dt,life)
    assert.equal(panel.lift,1)
    assert.equal(fixtures.at(gate.x,gate.z,.22),null)
    Object.assign(m,{parked:true,rider:null})
    Object.assign(p,{scooter:null})
    for(let i=0;i<128;i++)fixtures.senseLifts(dt,life)
    assert.equal(panel.lift,0)
    assert.equal(fixtures.at(gate.x,gate.z,.22),panel)
  }
})

function yard(id=76,quality=1){
  const b=world.buildings.find(o=>o.id===id)
  const route=gardenRoute(world,b)
  const {s,t,curb,gate}=route
  const fixtures=new Fixtures(world)
  fixtures.refresh(curb)
  const life=new Life(world,{quality,fixture:(x,z,d)=>fixtures.at(x,z,d)})
  const p=life.player={x:curb.x-s.dx*7,z:curb.z-s.dz*7,hp:100,speed:0}
  p.yaw=yawTo(p,gate)
  life.minutes=1011
  life.view=makeView(life,p,true)
  const add=(q=curb,variant=2)=>{
    const n=makePerson(life,s,t,1,variant)
    Object.assign(n,q,{yaw:yawTo(q,gate),ground:world.floor(q.x,q.z)})
    n.walk.offset=route.offset
    life.people.push(n)
    return n
  }
  const step=(n,frames=1)=>{
    for(let i=0;i<frames;i++){
      const before={x:n.x,z:n.z}
      life.time+=dt
      updatePerson(life,n,p,dt)
      if(n.hello)acknowledge(life,n)
      assert.ok(gap(before,n)<.16)
      assert.ok(!world.blocked(n.x,n.z,.29)&&!fixtures.at(n.x,n.z,.253))
    }
  }
  return {life,p,b,route,add,step}
}

test('Хозяин доходит от тротуара до своего крыльца через калитку и обратно',()=>{
  for(const id of [76,3676,19420,26177]){
    const {life,b,route,add,step}=yard(id)
    assert.ok(b.plot.home&&gardenClear(life,route))
    const n=add()
    beginVisit(life,n,route,false,true,4)
    assert.equal(n.shopping,2)
    let inside=false,stopped=false,out=false
    const front=(route.gate.x-b.plot.x)*Math.cos(b.plot.angle)+
      (route.gate.z-b.plot.z)*Math.sin(b.plot.angle)
    assert.ok(Math.abs(front)<.001)
    for(let f=0;f<2400&&n.errand;f++){
      step(n)
      if(gap(n,route.gate)<.24){
        if(!stopped)inside=true
        else out=true
      }
      if(gap(n,route.door)<.21&&n.gesture==='call')stopped=true
    }
    assert.ok(inside&&stopped&&out)
    assert.equal(n.errand,null)
    assert.ok(gap(n,route.curb)<.21)
    assert.equal(n.walk.segment,route.s)
    assert.equal(life.people[0],n)
  }
})

test('У ворот оставляют проход игроку, обходят собеседников и пропускают припаркованных',()=>{
  const {life,route,add,step}=yard(3676)
  assert.ok(gardenClear(life,route))
  life.cars.push({...route.gate,variant:1,yaw:0,speed:0,parked:true})
  assert.equal(gardenClear(life,route),false)
  life.cars.length=0
  const n=add()
  beginVisit(life,n,route,true,true,4)
  const home=route.curb
  const other=add(home)
  other.rest=life.time+110
  for(let f=0;f<620&&n.errand;f++){
    step(n)
    assert.ok(gap(n,other)>.68)
  }
  assert.equal(n.errand,null)
  assert.ok(gap(n,home)>.86)
  assert.ok(gap(n,route.curb)<.24)
  assert.equal(n.walk.offset,route.offset)
})

test('Знакомые машут друг другу на ходу, при опасности прекращают и разбегаются',()=>{
  const {life,route,add,step}=yard()
  const n=add(),q=add({...route.curb,x:route.curb.x+.68},3)
  beginVisit(life,n,route,true,true,4)
  q.yaw=yawTo(q,route.gate)
  for(let i=0;i<330&&!n.hello;i++)step(n)
  assert.equal(n.hello?.other,q)
  assert.equal(q.hello?.other,n)
  step(n,6)
  acknowledge(life,q)
  assert.equal(n.gesture,'wave')
  assert.notEqual(q.gesture,'wave')
  step(n,14)
  acknowledge(life,q)
  assert.equal(q.gesture,'wave')
  life.shots={...route.gate,until:life.time+2.6}
  n.noticeAt=q.noticeAt=0
  step(n);step(q)
  assert.equal(n.errand,null)
  for(const actor of [n,q]){
    assert.equal(actor.hello,null)
    assert.equal(actor.glance,0)
    assert.equal(actor.gesture,'flee')
  }
})

test('Выходы со двора занимают обычные места прохожих и начинаются вне текущего кадра',()=>{
  for(const quality of [0,1,2]){
    const {life,p,route,add}=yard(76,quality)
    for(let i=0;i<4;i++)add({...route.curb,x:900+i,z:-810})
    const seed=life.seed
    const count=life.people.length
    const positions=()=>life.people.map(n=>[n.x,n.z])
    const original=positions()
    life.minutes=80
    neighbours(life,p,0)
    assert.deepEqual(positions(),original)
    life.minutes=484
    life.nextYard=0
    life.rain=.94
    neighbours(life,p,0)
    assert.deepEqual(positions(),original)
    life.nextYard=life.rain=0
    life.hooks.busy=()=>true
    neighbours(life,p,0)
    assert.deepEqual(positions(),original)
    life.nextYard=0
    life.hooks.busy=()=>false
    neighbours(life,p,life.people.length)
    assert.deepEqual(positions(),original)
    life.nextYard=0
    neighbours(life,p,0)
    const active=life.people.filter(n=>n.errand?.yard)
    assert.ok(active.length>0&&active.length<=quality+1)
    assert.equal(life.people.length,count)
    assert.equal(life.seed,seed)
    assert.ok(life.people.filter(n=>n.shopping).length<=(quality===2?2:1))
  }
})

test('Прокат оставляет подход к калитке, при занятом тротуаре обходят технику со стороны дома',()=>{
  const {route}=yard()
  for(const q of [route.curb,route.gate,route.door])assert.ok(blocksFrontPath(world,q))
  const map=new World({bounds:[-120,-120,120,-120,120,120,-120,120],buildings:[],areas:[],
    roads:[{p:[0,80,0,-80],type:'residential',name:'А',width:7.6}]})
  for(const model of ['go','city','road'])for(const dir of [-1,1]){
    const life=new Life(map)
    const p=life.player={x:22,z:7,speed:0}
    const s=map.segments[0]
    const n=makePerson(life,s,80-dir*6,dir,6)
    Object.assign(n,{x:4.83,shopping:2})
    n.walk.offset=n.x
    life.people.push(n)
    life.scooters.push(blankScooter({x:4.83,z:0,yaw:.246},1,model))
    if(model==='go')life.scooters.push(blankScooter({x:4.83,z:1.55,yaw:.246},2,model))
    let farthest=n.x
    for(let i=0;i<630&&n.z*dir>-4;i++){
      life.time+=dt
      updatePerson(life,n,p,dt)
      assert.ok(n.x>4.18,'уступил в сторону дома')
      assert.equal(standAt(life,n,null,.26),null)
      farthest=Math.max(n.x,farthest)
    }
    assert.ok(n.z*dir<=-4&&farthest>5.47,model+' '+dir+' на '+n.z)
  }
})

test('Дорожки у Вечного огня в Медведеве остаются связными, велосипед провозят в руках в стороне от огня',()=>{
  const junction=world.segments[73775].b
  assert.equal(junction,world.segments[73776].a)
  assert.equal(junction.footIsland.radius,2.4)
  const fixtures=new Fixtures(world)
  fixtures.refresh(junction)
  for(const dir of [1,-1])for(const kind of [null,'go','trail'])for(const side of (kind?[1]:[-1,1])){
    const life=new Life(world,{fixture:(x,z,d)=>fixtures.at(x,z,d)})
    const p=life.player={x:junction.x+8,z:junction.z,yaw:0,speed:0}
    const s=world.segments[dir===1?73775:73776],t=dir===1?1:s.len-1
    const n=makePerson(life,s,t,dir,4)
    if(kind)n.walk=scooterLane(world,s,t,dir)
    else n.walk.offset=side*.342
    Object.assign(n,point(s,t,n.walk.offset))
    life.people.push(n)
    let bike
    if(kind){
      bike=blankScooter(n,1,kind)
      link(bike,n,ridingZone(world,n))
      life.scooters.push(bike)
      bike.ai={cruise:4.48}
      bike.speed=4.2
    }
    let closest=99
    for(let i=0;i<650&&(n.z-junction.z)*dir<6;i++){
      life.time+=dt
      const old={x:n.x,z:n.z}
      if(kind)followPath(life,bike,dt)
      else updatePerson(life,n,p,dt)
      const d=gap(n,junction)
      closest=Math.min(closest,d)
      if(kind&&d<3.12)assert.equal(bike.mount,0)
      assert.ok(gap(old,n)<(kind?.166:.06))
    }
    assert.ok(closest>=2.4&&closest<2.61)
    assert.ok((n.z-junction.z)*dir>5.99)
  }
})
