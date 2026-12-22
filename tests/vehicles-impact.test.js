import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {lineup} from '../tools/road-test.mjs'
import {vehicleLength,vehicleWidth} from '../src/life/math.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {driveCar} from '../src/vehicles/handling.js'
import {hurtCar,repairCar,tickDamage} from '../src/vehicles/damage.js'
import {impactEffects} from '../src/vehicles/impact.js'
import {deckLocal} from '../src/vehicles/deck.js'
import {attachPump,fillingStep,quoteService,pumpAt,buyService,level,travel,reservePower,leakRate} from '../src/vehicles/fuel.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const create=(entry,point={x:-71,z:63,yaw:.78})=>({...entry,...point,driven:true,hp:100,speed:0,litres:8})
const pump=c=>({world,settings:{fuel:true},player:{car:c},life:{},free:true,money:3000,sound:{fx(){}},hint(){},save(){}})
const point=world.sites.fuelStops[0].fuelPump
function strike(car,side,tail,height,amount=21,kind='crash'){
  const p=deckLocal({x:side*vehicleWidth(car)*.5,y:height,z:tail*vehicleLength(car)*.5},car)
  const u=Math.cos(car.yaw),v=Math.sin(car.yaw)
  return hurtCar(car,car.x+u*p.x-v*p.z,car.z+v*p.x+u*p.z,amount,kind,p.y+(car.ground||0))
}

test('22 cars, both rear corners, curved roads and sloping decks. Lens edges follow the body and shards stay behind',()=>{
  assert.equal(lineup.length,22)
  for(const entry of lineup)for(const side of [-1,1]){
    const c=create(entry)
    Object.assign(c,{speed:11,grade:.07,crossfall:-.036,ground:.46})
    const model=makeCar(c)
    const scene=new T.Scene(),camera=new T.PerspectiveCamera()
    scene.add(model)
    const data=model.userData.vehicle
    const render={q:side>0?0:2,cars:new Map([[c,model]]),camera,scene}
    const g={player:{car:c},t:0}
    function draw(dt=1/30){
      g.t+=dt
      camera.position.set(c.x,2,c.z+6)
      poseCar(model,c,g.t,.4)
      model.position.y+=c.ground
      model.rotation.set(c.grade,-c.yaw,c.crossfall,'YXZ')
      impactEffects(render,g,dt)
      return render.impact
    }
    assert.equal(draw(),undefined)
    const bit=side>0?3:2
    strike(c,side*.73,.998,.61)
    assert.equal(c.lightsOut,1<<bit)
    assert.ok(c.tankDamage>0)
    assert.equal(c.breakage.length,1)
    const pool=draw()
    assert.equal(c.breakage,null)
    assert.ok(pool.mesh.visible)
    const marks=data.lamps.fractures
    const heater=data.detailed.userData.heater
    if(heater){
      const [a,b]=heater,position=data.body.geometry.attributes.position
      for(let i=a+1;i<b;i++)assert.equal(position.getX(i),position.getX(a))
      assert.notEqual(data.detailed.attributes.position.getX(a),data.detailed.attributes.position.getX(a+1))
    }
    assert.ok(marks.centres[bit]&&marks.cracks.length>=9)
    assert.equal(marks.centres[bit===3?2:3],undefined)
    // Project the centre of every fracture from a following car. A bumper
    // with sparse vertices used to bury the entire lamp after a deep dent.
    const lensBody=data.body.children.find(n=>n.geometry===data.lamps.geometry)
    model.updateMatrixWorld(true)
    const ray=new T.Raycaster()
    function plateClear(eye,front=false){
      const plate=data.lamps.tailPlate-(front?4:0)
      const [a,b,d,f]=[0,1,2,3].map(i=>new T.Vector3().fromBufferAttribute(
        data.lamps.geometry.attributes.position,plate+i
      ))
      for(let j=1;j<=5;j++)for(let k=1;k<=3;k++){
        const u=j/6,v=k/4
        const local=u>v?a.clone().multiplyScalar(1-u).addScaledVector(b,u-v).addScaledVector(d,v):
          a.clone().multiplyScalar(1-v).addScaledVector(d,u).addScaledVector(f,v-u)
        const surface=local.applyMatrix4(data.body.matrixWorld)
        ray.far=eye.distanceTo(surface)-.0001
        ray.set(eye,surface.sub(eye).normalize())
        assert.equal(ray.intersectObject(data.body,false).length,0,[c.model||c.variant,side,j,k].join('/'))
      }
    }
    for(const angle of [1.41,0]){
      const eye=new T.Vector3(side*vehicleWidth(c)*.5*angle,1.34,vehicleLength(c)*.5+2.56)
        .applyMatrix4(data.body.matrixWorld)
      let visible=0
      for(const [a,b,d] of marks.cracks){
        const point=a.clone().add(b).add(d).multiplyScalar(1/3).applyMatrix4(data.body.matrixWorld)
        ray.far=eye.distanceTo(point)-.0001
        ray.set(eye,point.sub(eye).normalize())
        if(!ray.intersectObjects([data.body,lensBody],false).length)visible++
      }
      assert.ok(visible>=marks.cracks.length*.46,[c.model||c.variant,side,angle,visible].join('/'))
      plateClear(eye)
    }
    const n=pool.flying.length
    const fragment=pool.flying[0]
    assert.ok(n>6)
    assert.equal(pool.n/3,2*n+marks.cracks.length)
    assert.ok(Math.hypot(fragment.x-c.x,fragment.z-c.z)>1)
    const lens=()=>new T.Vector3().fromBufferAttribute(pool.points,pool.n-1)
    const start=lens()
    const old=fragment.x
    strike(c,side*.73,1,.61,2)
    assert.equal(c.breakage,null)
    c.x+=16
    draw()
    assert.ok(lens().x-start.x>15.7)
    assert.equal(fragment.x,old)
    assert.equal(pool.flying.length,n)
    for(let i=0;i<60;i++)draw()
    assert.equal(pool.flying.length,0)
    assert.ok(pool.n>0)
    repairCar(c)
    draw()
    assert.equal(pool.n,0)
    if(heater)assert.equal(data.body.geometry,data.detailed)
    assert.equal(pool.mesh.visible,false)
    const high=data.asset?data.asset.sill+.17:data.detailed.userData.sill+.17
    strike(c,side*.73,-.998,.61)
    draw()
    model.updateMatrixWorld(true)
    for(const angle of [1.41,0]){
      const eye=new T.Vector3(side*vehicleWidth(c)*.5*angle,1.34,-vehicleLength(c)*.5-2.56)
        .applyMatrix4(data.body.matrixWorld)
      plateClear(eye,true)
    }
    repairCar(c)
    draw(2)
    strike(c,0,-.87,high,22)
    assert.ok(c.glassOut&16)
    draw()
    assert.ok(pool.flying.length>=14)
    assert.equal(scene.children.length,2)
    assert.ok([...pool.points.array.slice(0,pool.n*3)].every(Number.isFinite))
    draw(2)
    assert.equal(pool.mesh.visible,false)
    disposeCar(model)
  }
})

test('Scrapes and shots to glass or tyres never start leaks, a damaged tank cancels filling before settlement',()=>{
  for(const entry of lineup){
    const c=create(entry,point),g=pump(c)
    const station=pumpAt(g)
    assert.ok(attachPump(g,station,'five'))
    fillingStep(g,g.filling.duration-.001,{})
    strike(c,.86,.992,.63,2)
    strike(c,.92,.87,1.34,11,'shot')
    strike(c,-.96,.584,.32,6,'shot')
    strike(c,.52,-1,.53,15,'shot')
    assert.equal(leakRate(c),0)
    c.armor=58
    strike(c,.12,1,.61,8,'shot')
    assert.equal(leakRate(c),0)
    c.armor=0
    strike(c,.12,1,.61,8,'shot')
    fillingStep(g,1/30,{})
    assert.equal(g.money,3000)
    assert.equal(g.filling,null)
    assert.equal(level(c),8)
    assert.equal(quoteService(g,'fill'),undefined)
    assert.equal(quoteService(g,'five'),undefined)
    assert.equal(attachPump(g,station,'five'),false)
    assert.equal(buyService(g,station,'fill'),false)
    const hp=c.hp,lamps=c.lightsOut
    c.punctures=3
    assert.ok(buyService(g,station,'tank'))
    assert.equal(g.money,2740)
    assert.equal(level(c),8)
    assert.equal(c.hp,hp)
    assert.equal(c.lightsOut,lamps)
    assert.equal(c.punctures,3)
    assert.equal(leakRate(c),0)
    assert.equal(buyService(g,station,'tank'),false)
    assert.ok(attachPump(g,station,'five'))
    fillingStep(g,10,{})
    assert.equal(level(c),13)
    assert.equal(g.money,2740-quoteService(g,'five').price)
  }
})

test('Leaks respect consumption mode and step size. Reserve is preserved and repairing resets the fault',()=>{
  const litres=[]
  for(const hz of [20,30,60]){
    const c=create(lineup[0]),g=pump(c),hints=[]
    g.hint=msg=>hints.push(msg)
    strike(c,-.58,.99,.49,34)
    g.settings.fuel=false
    for(let i=0;i<hz*2;i++)travel(g,c,1/hz)
    assert.equal(c.litres,8)
    g.settings.fuel=true
    for(let i=0;i<hz*16;i++)travel(g,c,1/hz)
    litres.push(c.litres)
    assert.ok(c.litres<7)
    assert.equal(hints.filter(msg=>msg.startsWith('Утечка')).length,1)
    for(let i=0;i<hz*120;i++)travel(g,c,1/hz)
    assert.equal(c.litres,0)
    assert.ok(reservePower(g,c))
    g.life.wanted=2
    assert.equal(reservePower(g,c),false)
    repairCar(c)
    assert.equal(leakRate(c),0)
    assert.equal(c.litres,0)
  }
  assert.ok(Math.max(...litres)-Math.min(...litres)<1e-8)
})

test('The car keeps its leak and static damage after loading, never replays an impact effect',()=>{
  const load=saved=>{
    const g=new Run({world,settings:{quality:0,fuel:true},sound:{fx(){},speak(){},stopVoice(){}},hint(){}})
    g.load(true,saved)
    return g
  }
  const car=create(lineup[0],point)
  const g=load({explore:{driving:true,car,money:2500}})
  strike(g.car,.77,.99,.48,31)
  g.save()
  const h=load(JSON.parse(JSON.stringify(g.runs)))
  assert.equal(h.car.tankDamage,g.car.tankDamage)
  assert.ok(h.car.lightsOut)
  assert.equal(h.car.breakage,undefined)
  assert.ok(buyService(h,pumpAt(h),'tank'))
  const j=load(JSON.parse(JSON.stringify(h.runs)))
  assert.equal(leakRate(j.car),0)
  assert.equal(j.money,2240)
  assert.equal(j.car.hp,g.car.hp)
})

test('Debris is bounded in a pile-up. The pooling mesh is skipped for an unseen or expired impact',()=>{
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),render={q:0,cars:new Map(),scene,camera}
  const g={player:{},t:1}
  for(const entry of lineup){
    const c=create(entry,{x:1,z:0,yaw:0})
    const model=makeCar(c)
    scene.add(model)
    render.cars.set(c,model)
    strike(c,.75,1,.63,20)
    tickDamage(c,.31)
    assert.equal(c.breakage,null)
  }
  camera.position.z=117
  impactEffects(render,g,.016)
  assert.equal(render.impact,undefined)
  camera.position.z=3
  for(const [c] of render.cars)strike(c,-.71,1,.62)
  impactEffects(render,g,.016)
  const pool=render.impact
  assert.equal(pool.flying.length,64)
  assert.equal(scene.children.length,lineup.length+1)
  assert.ok(pool.n<=pool.points.count)
  assert.ok([...pool.points.array].every(Number.isFinite))
  g.room={}
  impactEffects(render,g,.016)
  assert.equal(pool.flying.length,0)
  assert.equal(pool.mesh.visible,false)
  for(const model of render.cars.values())disposeCar(model)
})

test('Real driveCar impact distinguishes a hard rear-end collision from a parking nudge',()=>{
  const road={blocked:()=>false,nearest:()=>({d:0,s:{r:{width:11,surface:'asphalt'}}})}
  for(const speed of [3.3,25.1]){
    const a=create(lineup[0],{x:.58,z:3,yaw:0})
    const b={...create(lineup[1],{x:0,z:-2.2,yaw:0}),driven:false}
    a.speed=speed
    const life={cars:[a,b],rain:0}
    let hit=0
    for(let i=0;i<20&&!a.hitCar;i++)hit=Math.max(hit,driveCar(a,{gas:0,steer:0},1/30,road,life))
    assert.equal(!!leakRate(b),speed>10)
    if(speed>10){
      assert.ok(hit>20)
      assert.ok(b.breakage?.length)
      assert.equal(leakRate(a),0)
    }
  }
})

test('The empty-tank driver with no money can leave a real pump, summon a free car and retrieve the original tank state',()=>{
  const sound={fx(){},speak(){},stopVoice(){}}
  const run=new Run({world,settings:{quality:0,fuel:true},sound,hint(){}})
  const c={cab:true,variant:0,x:point.x,z:point.z,yaw:point.yaw,litres:0,hp:64,tankDamage:.76}
  run.load(true,{explore:{money:0,car:c,driving:true}})
  assert.equal(quoteService(run,'tank').price,260)
  assert.equal(buyService(run,pumpAt(run),'tank'),false)
  assert.ok(reservePower(run,run.car))
  run.ride()
  for(let i=0;i<80&&run.player.ride?.hero;i++)run.step(1/30,{})
  assert.equal(run.player.car,null)
  assert.ok(run.callCar('sedan'))
  assert.ok(level(run.car)>0)
  assert.ok(run.callCar('cab'))
  assert.equal(level(run.car),0)
  assert.equal(run.car.tankDamage,.76)
  assert.equal(run.money,0)
})

test('Glass falls against the local road plane on a tilted bridge and never follows the chassis',()=>{
  const c=create(lineup[0],{x:0,z:0,yaw:1.75})
  Object.assign(c,{speed:9,grade:.062,crossfall:.023,ground:1.21})
  const scene=new T.Scene(),camera=new T.PerspectiveCamera(),model=makeCar(c)
  scene.add(model)
  const g={player:{},t:0},render={scene,camera,q:1,cars:new Map([[c,model]])}
  strike(c,0,-1,1.05,15)
  poseCar(model,c,g.t)
  impactEffects(render,g,0)
  const pool=render.impact
  assert.ok(pool.flying.length>0)
  const part=pool.flying[0]
  g.t=part.hit+.29
  const road=new T.Matrix4().makeRotationFromEuler(new T.Euler(c.grade,-c.yaw,c.crossfall,'YXZ')).invert()
  c.x+=7
  poseCar(model,c,g.t)
  impactEffects(render,g,g.t)
  const p=new T.Vector3().fromBufferAttribute(pool.points,0)
  assert.ok(Math.abs(p.x)<4)
  p.y-=c.ground
  p.applyMatrix4(road)
  assert.ok(Math.abs(p.y-.029)<.004)
  disposeCar(model)
})


test('An empty wallet leaves regular campaign vehicles usable. A burned taxi can be reissued on reserve',()=>{
  const sound={fx(){},speak(){},stopVoice(){}}
  const run=new Run({world,settings:{quality:0,fuel:true},sound,hint(){}})
  const parked={variant:0,x:point.x,z:point.z,yaw:point.yaw,litres:0,hp:64,tankDamage:.76}
  run.load(false,{story:{car:{...parked,cab:false},money:0}})
  for(let n=0;run.dialogue&&n<20;n++)run.advance(run.dialogue.choice?0:undefined)
  assert.equal(run.currentCar,'sedan')
  assert.equal(reservePower(run,run.car),false)
  assert.ok(run.callCar('cab'))
  assert.ok(level(run.car)>0)
  assert.equal(run.money,0)
  assert.equal(run.garage.sedan.tankDamage,.76)
  run.load(true,{explore:{car:{...parked,cab:true,hp:0},money:0}})
  assert.ok(run.callCar('cab'))
  assert.equal(run.car.hp,100)
  assert.equal(run.car.fire,false)
  assert.equal(leakRate(run.car),0)
  assert.ok(reservePower(run,run.car))
  assert.equal(level(run.car),0)
  assert.equal(run.money,0)
})
