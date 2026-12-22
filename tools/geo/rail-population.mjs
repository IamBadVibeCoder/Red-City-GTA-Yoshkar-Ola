// Load a busy crossing as the train enters the warning zone. Test the
// live car, bus and pedestrian population, including bicycle riders.
import assert from 'node:assert/strict'
import {World} from '../../src/geo/index.js'
import data from '../../public/data/world.json' with {type:'json'}
import {Life} from '../../src/life/index.js'
import {Fixtures} from '../../src/destruction.js'
import {restoreTrain,trainImpact,touchesTrain} from '../../src/life/trains.js'
import {throughRoute} from '../../src/life/railway-line.js'

const world=new World(data),route=throughRoute(world),dt=1/30
let starts=0,passed=0,actors=0,steps=0,gates=0
for(const q of world.sites.railCrossings){
  for(let i=0;i<40;i++){
    const front=i%2?1:-1,dir=i%4<2?1:-1,d=22+(i*257)%84,v=q.width*.5+3.85
    const player={x:q.x-front*d*q.dx-v*q.dz,z:q.z-front*d*q.dz+v*q.dx,
      ground:0,yaw:q.angle+(front===1?0:Math.PI),hp:100,speed:0}
    const fixtures=new Fixtures(world)
    const life=new Life(world,{quality:i%5===1?0:2,seed:2781+127*i,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    Object.assign(life,{minutes:974,rain:i%3===1?.83:0,player})
    const t=life.trains.find(a=>a.route.through)
    const station=(dir===1?route.stations:[...route.stations].reverse()).find(s=>(s.at-q.at)*dir>0)
    const at=q.at-(2*(i*37%47)+36)*dir
    assert.ok(restoreTrain(t,{speed:14,at,dir,manual:false,stage:station.index}))
    fixtures.refresh(player)
    for(let j=0;j<(i<8?501:1);j++){
      life.update(dt,player)
      fixtures.tick(dt,life)
      steps++
      const signal=life.railSignals[q.index]
      if(!j){
        assert.ok(signal.active)
        starts++
        for(const actor of [...life.people,...life.cars]){
          actors++
          const x=actor.x-q.x,z=actor.z-q.z
          const across=Math.abs(x*q.dz-z*q.dx),along=Math.abs(x*q.dx+z*q.dz)
          assert.ok(across>=q.width*.5+1||along>=q.stop||actor.ground>.4,q.id+' spawn '+i)
        }
      }
      if(signal.active&&signal.arm===1){
        for(const f of fixtures.lifts)if(f.crossing===q.index){
          assert.ok(f.lift<=.41,q.id+' lift '+i)
          gates++
        }
      }
      for(const car of life.cars)assert.ok(!trainImpact(life,car),q.id+' road '+i)
      for(const p of life.people)assert.ok(!touchesTrain(life,p.x,p.z,.32,p.ground),q.id+' walk '+i)
    }
    if(i<8){
      assert.ok((t.at-q.at)*dir>24,q.id+' train '+i)
      passed++
    }
  }
}
assert.ok(gates>0)
console.log({starts,passed,actors,steps,gates})
