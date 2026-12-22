import assert from 'node:assert/strict'
import {Run} from '../src/run.js'
import {World,dist} from '../src/geo/index.js'
import records from '../public/data/world.json' with {type:'json'}
import {readyBus,approachPoint,examples} from './transit-scene.mjs'

// A repeatable fixture sweep, not a path finder. Put the player beside
// each available door, use the normal controls, and run unmodified physics.
const world=new World(records)
const failures=[],stops=new Set()
function approach(g,c){
  // At Транспортная the nominal sample point is inside the steel fence.
  // Search only the gap between the door and that fence, never through it.
  for(const side of [2.21,2.01,1.89,1.77]){
    const q=approachPoint(c,undefined,side)
    if(world.blocked(q.x,q.z,.34,q.ground)||g.life.hooks.fixture?.(q.x,q.z,.34))continue
    Object.assign(g.player,q)
    if(g.driverTarget?.car===c)return side
  }
  return 0
}

for(const style of Object.keys(examples))for(const speed of [0,7]){
  let tried=0,passed=0,narrow=0
  for(let index=0;index<=48;index+=4){
    tried++
    const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},
      hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
    g.started=true
    g.load(true,null)
    g.life.reset()
    const {c,stop,last}=readyBus(g,style,index,speed,speed?3:6)
    stops.add(stop.name)
    try{
      if(speed){
        const from={x:c.x,z:c.z}
        assert.equal(g.driveTransit(),false)
        for(let i=0;i<80&&c.speed>.01;i++)g.step(1/30,{})
        assert.ok(!c.seized&&dist(c,from)>1&&c.speed<=.01,'торможение')
      }
      const side=approach(g,c)
      assert.ok(side,'нет свободного места на обочине')
      if(side<2.21)narrow++
      assert.equal(g.driveTransit(),true)
      const from={x:c.x,z:c.z}
      for(let i=0;i<335&&c.busEvac;i++)g.step(1/30,{gas:1})
      assert.ok(!c.busEvac&&g.player.car===c&&c.seized&&c.driven,'захват')
      assert.equal(c.riders.length,0,'выход пассажиров')
      assert.ok(dist(c,from)<.18,'защита от движения у открытых дверей')
      passed++
    }catch(error){
      failures.push({style,last,speed,name:stop.name,message:error.message})
    }
  }
  console.log(style,speed?'с торможением':'на остановке',passed+'/'+tried,'узкий проход',narrow)
}
console.log('Уникальных названий остановок',stops.size)
assert.deepEqual(failures,[])
