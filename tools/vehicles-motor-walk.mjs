// Walk from each automotive room's actual spawn to its working counter
// through the Run.step collision checks, then verify every quoted order.
import {strict as assert} from 'node:assert'
import {Run} from '../src/run.js'
import {World} from '../src/geo/index.js'
import {vehicleEntry} from '../src/garage.js'
import {motorTitle,motorStock,motorRange,buyMotor} from '../src/motor-stock.js'
import data from '../public/data/world.json' with {type:'json'}

globalThis.innerWidth=568
globalThis.innerHeight=320
const world=new World(data)
const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false,fuel:true},hint(){},
  sound:{fx(){},speak(){},stopVoice(){}}})
g.load(true,{explore:{money:25000}})
let visits=0,distance=0,steps=0,transactions=0,free=0
const errors=[],items=new Set(),distinct=new Set()
function visit(d,t){
  if(g.room)g.leave()
  g.life.reset()
  const p=g.player
  Object.assign(p,{x:d.x+d.nx,z:d.z+d.nz,car:null,ground:0,speed:0})
  g.fixtures.refresh(p)
  g.enter(d,t)
  const target=g.room.counter
  const gap=()=>Math.hypot(target.x-p.x,target.z-p.z)
  const start=gap()
  let frames=0
  while(gap()>1.4&&frames<444){
    g.cameraYaw=Math.atan2(target.x-p.x,p.z-target.z)
    g.step(1/30,{forward:1})
    frames++
  }
  assert.equal(g.interaction?.[1],'counter','Counter not reached at '+gap().toFixed(2)+' m')
  steps+=frames
  distance+=start-gap()
  visits++
  const model=motorRange(g)[0].key
  const road=world.nearest(d.x,d.z,145)
  const condition=()=>{
    Object.assign(g.car,{...vehicleEntry(model).shape,x:road?.x,z:road?.z,speed:0,
      hp:41,litres:4,tankDamage:.42,punctures:13,lightsOut:5,mud:.68,glassOut:27,
      dents:[{x:1,y:.7,z:0,amount:.33}]})
  }
  condition()
  const cards=motorStock(g,model)
  assert.ok(cards.length>0)
  for(const a of cards){
    condition()
    if(a.service)assert.ok(road)
    if(a.key)delete g.inventory[a.key]
    g.money=a.price
    const receipt=buyMotor(g,t,a.id,model)
    assert.ok(receipt.ok,a.id+' '+receipt.message)
    assert.equal(g.money,0)
    if(a.price)transactions++
    else free++
    if(a.key){
      assert.equal(g.inventory[a.key],1)
      assert.equal(g.car.hp,41)
    }
    items.add(a.id)
  }
  distinct.add(t)
}
for(const door of world.doors)for(const t of door.tenants){
  if(!motorTitle(t))continue
  try{visit(door,t)}
  catch(e){errors.push({door:door.id,name:t.name,error:e.message.slice(0,125)})}
}
console.log({visits,tenants:distinct.size,distance:Math.round(distance),steps,transactions,free,items:items.size,failed:errors.length})
if(errors.length){console.table(errors.slice(0,20));process.exitCode=1}
