import test from 'node:test'
import assert from 'node:assert/strict'
import { makeCar, poseCar, disposeCar, hurtCar, repairCar, driveCar } from '../src/vehicles/index.js'
import { imports } from '../src/vehicles/chassis.js'
import { localModel } from '../src/life/index.js'
import { specFor, specs, styleOf } from '../src/vehicles/handling.js'
import { assignVehicle } from '../src/life/response.js'

const options = [[0,'retro'],[1,'cross'],[2,'pickup'],[2,'patrolVan'],[0,'wagon'],[0,'liftback'],[0,'executive'],
  [1,'sport'],[1,'city'],[1,'touring']]
const vehicle = (variant,model) => ({x:0,z:0,yaw:0,speed:0,variant,model,hp:100,
  police:model==='patrolVan',siren:model==='patrolVan',driven:true,rain:.91})

test('Vehicle styles are optional and old or mismatched saves retain the original chassis',()=>{
  for(const [v,model] of options){
    const c=vehicle(v,model)
    assert.equal(styleOf(c),model)
    assert.equal(styleOf({...c,cab:true}),'')
    assert.equal(styleOf({...c,variant:3}),'')
    assert.equal(styleOf({...c,model:'other'}),'')
    assert.notEqual(specFor(c).mass,specs[v].mass)
    assert.equal(specFor({...c,model:undefined}),specs[v])
    const base=makeCar({...c,model:undefined})
    const saved=makeCar(JSON.parse(JSON.stringify(c)))
    assert.equal(saved.userData.vehicle.style,model)
    for(const level of ['body','roadside','far'])
      assert.notEqual(saved.userData.vehicle[level].geometry,base.userData.vehicle[level].geometry)
    disposeCar(base)
    disposeCar(saved)
  }
})

test('New civilian trims are repeatable in traffic and do not replace the protagonist or officers',()=>{
  for(const [variant,model] of options.slice(0,3)){
    let n=0
    const counts=new Map()
    for(let i=0;i<2000;i++){
      const c={variant,x:200.4+i*9.3,z:-482.33+i*.63},other={...c}
      localModel(c)
      localModel(other)
      assert.deepEqual(c,other)
      if(c.model){
        if(c.model===model)n++
        counts.set(c.model,(counts.get(c.model)||0)+1)
        assert.ok(imports[c.model]?.variant===variant||options.some(([v,key])=>v===variant&&key===c.model))
        assert.ok(Number.isInteger(c.color))
      }
    }
    assert.ok(n>280&&n<1350)
    for(const [v,key] of options)
      if(v===variant&&key!=='patrolVan')assert.ok(counts.get(key)>=50,key)
  }
  for(const c of [{variant:0,cab:true},{variant:2,police:true},{variant:4,transit:true}]){
    localModel(c)
    assert.equal(c.model,undefined)
  }
})

test('All trims have breakable windows, animated steering, working wipers and bounded LOD meshes',()=>{
  for(const [v,model] of options){
    const car=vehicle(v,model)
    const group=makeCar(car)
    const data=group.userData.vehicle
    poseCar(group,{...car,speed:13,wheelAngle:.26},.127,1)
    assert.ok(data.lamps.wipers.value>0)
    assert.ok(data.wheels.instanceMatrix.array.every(Number.isFinite))
    assert.ok(data.lamps.groups.some(g=>g.key==='head'&&g.on))
    for(const geometry of [data.detailed,data.roadside.geometry,data.far.geometry,data.lamps.geometry]){
      for(const field of ['position','normal','color','uv'])assert.ok(geometry.attributes[field].array.every(Number.isFinite))
    }
    for(const i of [0,1,2,3,4,5])assert.ok(data.detailed.userData.windows.some(w=>w.bit===i))
    const y=data.detailed.userData.sill+.23
    hurtCar(car,.91,-.7,12,'shot',y)
    poseCar(group,car,.32,1)
    assert.ok(data.fragments)
    repairCar(car)
    poseCar(group,car,.4,1)
    assert.ok(!data.fragments)
    assert.ok(data.far.geometry.index.count<3*202)
    assert.ok(data.roadside.geometry.index.count<3*2350)
    assert.ok(data.detailed.index.count>data.roadside.geometry.index.count)
    disposeCar(group)
  }
})

test('A patrol van has a light bar but never gains armour in a workshop',()=>{
  const ordinary=assignVehicle({wanted:3},vehicle(3),1)
  const special=assignVehicle({wanted:5},vehicle(3),2)
  assert.equal(ordinary.model,'patrolVan')
  assert.equal(ordinary.armor,0)
  assert.equal(special.armor,35)
  repairCar(ordinary)
  assert.equal(ordinary.armor,0)
  ordinary.siren=true
  const mesh=makeCar(ordinary)
  poseCar(mesh,ordinary,.2,.9)
  assert.ok(mesh.userData.vehicle.lamps.groups.some(g=>g.on&&g.key==='blue'))
  disposeCar(mesh)
})

test('A short-wheelbase utility car retains more acceleration on gravel than a road hatchback',()=>{
  function timeTrial(c,surface){
    const world={blocked:()=>false,nearest:()=>({d:0,s:{r:{width:8,surface}}})}
    for(let i=0;i<120;i++)driveCar(c,{gas:1,steer:0},1/30,world,{cars:[c],rain:.38})
    return -c.z
  }
  const advantage=c=>timeTrial({...c},'gravel')/timeTrial({...c},'asphalt')
  assert.ok(advantage(vehicle(1,'cross'))>advantage(vehicle(1)))
  assert.ok(advantage(vehicle(2,'pickup'))>advantage(vehicle(2)))
})

test('Four imports share the roads with local cars and only a small fraction are premium',()=>{
  let total=0,luxury=0
  const counts={}
  for(let i=0;i<24000;i++){
    const c={variant:[0,0,0,1,1,2][i%6],x:i*3.1891,z:Math.sin(i)*300}
    localModel(c)
    if(!imports[c.model])continue
    ++total
    if(c.model==='importLux')luxury++
    counts[c.model]=(counts[c.model]||0)+1
    assert.equal(specFor(c),imports[c.model])
  }
  assert.equal(Object.keys(counts).length,4)
  assert.ok(total>24000*.22&&total<24000*.39)
  assert.ok(luxury>64&&luxury<200)
})
