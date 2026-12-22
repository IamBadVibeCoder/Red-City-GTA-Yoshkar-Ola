import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World} from '../src/geo/index.js'
import {stage,stageAt,stageLocal} from '../src/geo/landing-stage.js'
import {dryWalk} from '../src/life/shore-watch.js'
import {pierSurface} from '../src/life/pier.js'
import {shoeSurface} from '../src/footfall.js'
import {walkableBank} from '../src/swimming.js'
import {Run} from '../src/run.js'
import {headless} from '../tools/journey/controls.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const {high,foot,bottom,half,angle}=stage
function begin(u,d,mobile,saved){
  const g=new Run({world,mobile,settings:{quality:0,auto:false},hint(){},edition:true,
    sound:{fx(){},speak(){},stopVoice(){}}})
  const location={...stageAt(u,d),yaw:angle}
  g.load(true,saved||{explore:{location,view:angle}})
  headless(g)
  g.nextSave=g.life.refreshAt=Infinity
  g.life.people.length=g.life.cars.length=g.life.scooters.length=0
  if(mobile)g.input.stick.y=-1
  else g.input.keys.add('KeyW')
  return g
}

test('Причал проката · обе плиты проходимы от досок до чугунной ограды и обратно',()=>{
  for(const [u,mobile,hz] of [[-12.54,true,30],[-12.2,false,60],[13,true,30],[17.7,false,30],[-18.7,true,60]]){
    // The bench on the left ends just before the start of the slab.
    const g=begin(u,foot-.51,mobile),p=g.player
    const position=()=>stageLocal(p.x,p.z)
    const move=up=>{
      const y=p.ground
      g.step(1/hz,g.input.read())
      assert.ok(Math.abs(p.ground-y)<.033)
      assert.ok(up?p.ground>=y:p.ground<=y)
      assert.ok(!p.swimming&&!p.climb&&!p.y)
      assert.equal(p.ground,pierSurface(p.x,p.z))
    }
    assert.equal(p.ground,bottom)
    assert.equal(shoeSurface(g,p,p.x,p.z),'wood')
    for(let i=0;i<6*hz&&position().d<high-.35;i++)move(true)
    assert.ok(position().d>=high-.35,JSON.stringify({u,mobile,hz,...position()}))
    assert.equal(shoeSurface(g,p,p.x,p.z),'stone')
    for(let i=0;i<hz/2;i++)move(true)
    assert.ok(position().d<high)
    assert.ok(Math.abs(position().u-u)<.45)
    g.cameraYaw=angle+Math.PI
    for(let i=0;i<6*hz&&position().d>foot-.24;i++)move(false)
    assert.ok(position().d<=foot-.24)
    assert.equal(p.ground,bottom)
    assert.equal(shoeSurface(g,p,p.x,p.z),'wood')
  }
})

test('Перезагрузка на плите сохраняет точку, уровень и возможность продолжить подъём',()=>{
  const g=begin(-12.54,10,true)
  const {x,z,ground}=g.player
  g.save()
  const reloaded=begin(-12.54,10,true,structuredClone(g.runs)),p=reloaded.player
  assert.deepEqual([p.x,p.z,p.ground],[x,z,ground])
  for(let i=0;i<30;i++)reloaded.step(1/30,reloaded.input.read())
  assert.ok(p.ground>ground+.8&&!p.swimming)
})

test('Разрешение прохода по плитам не отменяет перила лестниц и края причала, маршруты НПС и ограничения машин',()=>{
  for(const sign of [-1,1]){
    const x0=sign*13
    for(const d of [5,8,11,14,17]){
      const {x,z}=stageAt(x0,d),h=world.floor(x,z)
      assert.ok(walkableBank(world,x,z))
      assert.equal(world.blocked(x,z,.33,h),false)
      assert.equal(world.blocked(x,z,.33,h,true),true)
      assert.equal(dryWalk(world,x,z,h),false)
      const side=stageAt(sign*half,d)
      assert.ok(world.blocked(side.x,side.z,.33,h))
    }
    for(const d of [high+.35,stage.back]){
      const {x,z}=stageAt(x0,d)
      assert.ok(world.blocked(x,z,.33,world.floor(x,z)))
    }
  }
})
