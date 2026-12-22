import {test} from 'node:test'
import assert from 'node:assert/strict'
import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {chaseJobs} from '../src/life/chase-jobs.js'
import {Journey} from '../tools/journey/player.js'
import {headless} from '../tools/journey/controls.js'
import {Wheel} from '../tools/journey/road.js'
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const choices={witness:1,bargain:1,pass:1,family:1,letter:1,studio:1,bank:1,brother:1}
function trial(id,checkpoint,location){
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{story:{campaign:{version:2,id,choices},location,checkpoint,
    car:{...location,variant:0,hp:100,cab:true},driving:true}})
  return g
}

test('Every chase retry clears the previous target before requesting the checkpoint cab',()=>{
  for(const [id,n,x,z] of [['d05-g1',5,3232,-39.05],['d24-g1',24,-609.42,2875.58],
    ['d39-g3',39,-3256.88,-716.61],['d51-g2',51,-2398.79,-1960.01],['d55-g4',55,906.68,-1261.46]]){
    const job=chaseJobs[n]
    const location=n===51?{x:-2335.52,z:-1968.21,yaw:-6.61}:{x:job.x,z:job.z,yaw:0}
    const g=trial(id,{x,z,yaw:0},location)
    const previous=g.chase
    previous.update(1/30,g.player)
    assert.ok(previous.active,id)
    previous.lose('Машина скрылась')
    g.recover(previous.reason)
    assert.ok(previous.disposed&&!g.life.cars.includes(previous.car),id)
    assert.ok(g.chase&&!g.chase.active&&g.chase!==previous,id)
    assert.equal(g.goal.id,id)
    assert.ok(g.pin?.vehicle,id+' · no cab ordered')
    assert.ok(dist(g.car,g.player)<25,id+' · '+dist(g.car,g.player))
    assert.ok(dist(g.car,g.pin)<.01,id)
    g.chase.update(1/30,g.player)
    assert.ok(g.chase.car&&!g.chase.active,id)
    if(job.mode==='tail')assert.ok(dist(g.car,g.chase.car)>=16,id)
    const reload=g.runs.story
    assert.equal(reload.chase,undefined)
    assert.ok(dist(reload.car,g.car)<.01)
  }
})

test('Journey caps repeated retries when recover rebuilds the goal object',()=>{
  const g=trial('d51-g2',chaseJobs[51].from,{x:-2335.52,z:-1968.21,yaw:-6.61})
  const j=new Journey(g)
  j.begin(g.goal)
  for(let i=0;i<5;i++){
    g.recover()
    j.recover('Повтор')
    j.begin(g.goal)
  }
  assert.throws(()=>j.tick(),/Too long on d51-g2/)
})

test('Escaping and returning to an entrance require different routes',()=>{
  const pilot=new Wheel(),x=24,z=5
  const g={life:{},player:{car:{x,z,speed:0}}}
  pilot.fleeing=true
  pilot.bot={course:{}}
  const signal=pilot.go(g,{kind:'enter'},{x,z},1/30)
  assert.ok(signal.handbrake)
  assert.equal(pilot.bot,null)
})

for(const boxed of [false,true])test('d30-g5. После перестрелки '+(boxed?'пилот освобождает путь через гараж':'можно пройти между бамперами'),()=>{
  const location={x:-3605.0344503518463,z:-248.57887112909768,yaw:11.293709497107923,ground:0}
  const car={x:-3603.4816569734694,z:-250.68732066994264,yaw:13.421168848491217,
    variant:0,cab:true,hp:0,parked:true}
  const pickup={x:-3606.934175119994,z:-246.54389041487465,yaw:.9270013390719192,
    variant:2,model:'pickup',hp:100,speed:0,parked:true}
  const g=new Run({world,mobile:false,settings:{quality:1,aim:true,auto:false,fuel:true},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(false,{story:{campaign:{version:2,id:'d30-g5',choices},location,checkpoint:location,
    view:1.3645794481190632,minutes:17.963,car,weapon:2,money:40030}})
  g.life.reset()
  if(boxed){
    // Unlike the actual angled gap, no exit on foot here. Three parked
    // cars and the broken taxi enclose the player on all four sides.
    const add=(dx,dz,yaw=0)=>({x:location.x+dx,z:location.z+dz,yaw,variant:0,hp:100,speed:0,parked:true})
    Object.assign(g.car,add(1.206,0),{hp:0})
    g.life.cars.push(add(-1.206,0),add(0,3.43,Math.PI/2),add(0,-3.43,Math.PI/2))
  }else g.life.cars.push(pickup)
  headless(g)
  g.ui={}
  const j=new Journey(g,{branch:1})
  assert.equal(g.goal.id,'d30-g5')
  assert.equal(g.car.hp,0)
  assert.ok(dist(g.car,g.player)<2.7)
  const others=g.life.cars.filter(c=>c!==g.car).map(c=>({c,x:c.x,z:c.z}))
  const target=g.goal
  for(let i=0;i<480&&g.goal===target;i++)j.tick()
  assert.equal(g.goal.id,'d30-g6')
  assert.ok(dist(g.player,target)<target.radius)
  assert.equal(j.stats.retries,0)
  assert.equal(j.stats.recalls,Number(boxed))
  assert.equal(g.car.hp>0,boxed)
  assert.equal(g.runs.story.car.hp>0,boxed)
  for(const {c,x,z} of others)assert.ok(c.x===x&&c.z===z)
})
