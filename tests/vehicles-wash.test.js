import {test} from 'node:test'
import assert from 'node:assert/strict'
import {washStep,startWash,washPrompt,passTime,alignment,roadSpray,transmission} from '../src/vehicles/wash.js'
import {vehicleEntry,catalogue} from '../src/garage.js'
import {makeCar,poseCar,disposeCar} from '../src/vehicles/index.js'
import {paintMat} from '../src/vehicles/materials.js'
import {World} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import data from '../public/data/world.json' with {type:'json'}

const bay={x:1086,z:-340,yaw:.375,radius:1.75,width:4.7,length:8.14}
const car=(name='cab',yaw=bay.yaw)=>({x:bay.x,z:bay.z,yaw,hp:79,lightsOut:2,speed:0,mud:.9,driven:true,...vehicleEntry(name).shape})
function fixture(){
  return {money:560,world:{doors:[{carWash:bay}]},player:{car:car()},life:{},inventory:{},hint(){},sound:{fx(){}},save(){this.saved=(this.saved||0)+1}}
}
function cycle(g){
  for(let i=0;i<252;i++)washStep(g,1/30,{})
}
test('An approaching vehicle can enter nose first or reverse, corrections point the right way',()=>{
  for(const entry of catalogue){
    for(const dir of [1,-1]){
      const c=car(entry.key,bay.yaw+(dir>0?0:Math.PI))
      if(['lorry','bread','tipper'].includes(entry.key)){
        assert.match(alignment(c,bay),/легковая/);continue
      }
      assert.equal(alignment(c,bay),'')
      for(const d of [1,-1]){
        c.x=bay.x-Math.sin(c.yaw)*d*2.7
        c.z=bay.z+Math.cos(c.yaw)*d*2.7
        assert.match(alignment(c,bay),d>0?/Вперёд/:/Назад/)
      }
    }
  }
  assert.match(alignment(car('cab',.95),bay),/Выровняйте/)
  assert.match(alignment({...car(),speed:.7},bay),/Остановитесь/)
})
test('Finishing a wash charges once, leaves damage intact and removes one bottle only at settlement',()=>{
  for(const qty of [0,1,2]){
    const g=fixture(),c=g.player.car
    if(qty)g.inventory['Автошампунь']=qty
    const price=qty?130:290
    g.money=price-1
    startWash(g);assert.ok(!g.wash)
    g.money=price
    assert.match(washPrompt(g)[0],new RegExp(price+' ₽'))
    startWash(g);startWash(g)
    washStep(g,3.8,{})
    const t=passTime(g.wash)
    assert.ok(t.z>2.2&&t.rinse>2.2&&t.wet>.91)
    assert.equal(g.money,price)
    assert.equal(washPrompt(g)[1],'wash-stop')
    cycle(g);cycle(g);startWash(g)
    assert.ok(!g.wash)
    assert.equal(g.money,0)
    assert.equal(g.inventory['Автошампунь']||0,Math.max(0,qty-1))
    assert.equal(c.mud,0);assert.equal(c.hp,79);assert.equal(c.lightsOut,2)
    assert.equal(g.saved,1)
  }
})
test('A chase, impact, switching cars or accelerating safely interrupt without a charge',()=>{
  for(const action of ['chase','impact','switch','gas','fire','report','walk']){
    const g=fixture(),c=g.player.car
    g.inventory['Автошампунь']=1
    startWash(g)
    assert.ok(g.wash)
    washStep(g,7.99,{})
    if(action==='chase')g.chase={active:true}
    if(action==='impact')c.z+=.42
    if(action==='switch')g.player.car=car()
    if(action==='fire')c.fire=true
    if(action==='report')g.life.wanted=1
    if(action==='walk')g.player.car=null
    washStep(g,.01,{gas:action==='gas'?-1:0})
    cycle(g)
    assert.equal(g.wash,null);assert.equal(g.money,560)
    assert.equal(g.inventory['Автошампунь'],1)
    assert.equal(c.mud,.9)
  }
})
test('Mud buildup follows distance and surface, remains bounded and dims the dipped beam',()=>{
  const results=[]
  for(const rough of [false,true])for(const rain of [0,1]){
    let reference
    for(const dt of [1/20,1/60]){
      const c={speed:0,rough,mud:0}
      roadSpray(c,100,rain,rain)
      assert.equal(c.mud,0)
      c.speed=dt===1/60?-12:12
      for(let i=0;i<60/dt;i++)roadSpray(c,dt,rain,rain)
      if(reference!=null)assert.ok(Math.abs(c.mud-reference)<.001)
      reference=c.mud
      assert.ok(transmission(c)<1&&transmission(c)>=.72)
    }
    results.push(reference)
  }
  assert.ok(results.slice(1).every((n,i)=>n>results[i]),JSON.stringify(results))
})
test('Finish is isolated per vehicle, does not recompile the paint shader and releases private materials',()=>{
  const a=car(),b=car()
  a.hp=b.hp=100
  b.mud=.01
  const ga=makeCar(a),gb=makeCar(b)
  poseCar(ga,a,11,0,false,0,{car:a,time:3.85})
  poseCar(gb,b,11)
  const A=ga.userData.vehicle,B=gb.userData.vehicle
  assert.notEqual(A.finish,B.finish)
  assert.equal(A.body.geometry,B.body.geometry)
  assert.equal(A.body.material.customProgramCacheKey(),paintMat.customProgramCacheKey())
  assert.equal(A.finish.film.value.w,1)
  assert.equal(B.finish.film.value.w,0)
  assert.equal(B.finish.film.value.x,b.mud)
  assert.equal(A.roadside.material,A.body.material)
  let freed=0
  for(const mat of [A.finish.paint,A.finish.glass,A.finish.rims,B.finish.paint,B.finish.glass,B.finish.rims])
    mat.addEventListener('dispose',()=>freed++)
  disposeCar(ga);disposeCar(gb)
  assert.equal(freed,6)
})
test('The action, money and mud persist through a real Run save without selling the same wash twice',()=>{
  const world=new World(data)
  world.doors[14].carWash=bay
  world.sites.carWashes.push(world.doors[14])
  const newGame=saved=>{
    const g=new Run({world,mobile:true,settings:{quality:0,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.load(true,saved)
    return g
  }
  const g=newGame({explore:{car:car(),driving:true,money:702}})
  assert.equal(g.interaction?.[1],'wash-start')
  g.action()
  assert.equal(g.interaction?.[1],'wash-stop')
  for(let i=0;i<252;i++)g.step(1/30,{})
  assert.equal(g.money,412)
  assert.equal(g.car.mud,0)
  const h=newGame(JSON.parse(JSON.stringify(g.runs)))
  assert.equal(h.car.mud,0)
  assert.equal(h.money,g.money)
  assert.equal(h.player.car,h.car)
  assert.equal(h.interaction?.[1],'wash-guide')
  h.action();assert.ok(!h.wash)
})

test('Rollers and both shots fit the measured clearances at every through bay in either direction',async()=>{
  const {assess}=await import('../tools/wash-fit.mjs')
  const {equipment}=await import('../src/render/wash-plant.js')
  const bays=new World(data).sites.carWashes
  const {worst,placements}=assess(bays)
  const count=bays.reduce((n,d)=>n+(d.carWashes?.length||1),0)
  assert.equal(placements,count*17*2)
  assert.ok(bays.length>=15)
  for(const name of ['endClear','sideClear','ceiling','horizontal','bottom'])
    assert.ok(worst[name].level>0,JSON.stringify(worst[name]))
  // Flexible textile can compress against the side of the door. Its core
  // is recessed 268 mm from the longest tips.
  assert.ok(worst.sideGap.level>-.11,JSON.stringify(worst.sideGap))
  for(const name of ['brush','motor','rail','lift','bridge']){
    const geo=equipment(name)
    assert.ok(geo.attributes.position.count>30)
    for(const attr of Object.values(geo.attributes))assert.ok(attr.array.every(Number.isFinite))
  }
})
