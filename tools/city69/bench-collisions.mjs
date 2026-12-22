// node --expose-gc tools/city69/bench-collisions.mjs [frames per district]
// Alternate identical full-quality runs to reduce JIT and CPU load bias.
import assert from 'node:assert/strict'
import {World} from '../../src/geo/index.js'
import {Run} from '../../src/run.js'
import data from '../../public/data/world.json' with {type:'json'}

const world=new World(data,{consume:true})
const layers=[world.layers.fixed,world.layers.buildings,world.layers.water]
const frames=Number(process.argv[2]||420)
const sites=[[390,-72],[3131,-143],[-3200,-142],[328,-646],[-1020,-409]]
const pose=o=>[o.x,o.z,o.yaw,o.ground,o.speed,o.v,o.dir]
const step=n=>n%100<25?{forward:.65}:{}
function replay(useCache){
  for(const l of layers)l.fine=useCache?new Map():null
  const g=new Run({world,mobile:false,settings:{quality:2,auto:false},hint(){},
    sound:{fx(){},speak(){},stopVoice(){}}})
  g.load(true,null)
  g.day=4
  g.minutes=722
  let elapsed=0
  const states=[]
  for(const [x,z]of sites){
    g.travel({x,z})
    g.stage()
    for(let i=0;i<40;i++)g.step(1/30,{})
    const start=performance.now()
    for(let i=0;i<frames;i++){
      g.cameraYaw+=.008
      g.step(1/30,step(i))
    }
    elapsed+=performance.now()-start
    states.push([g.life.seed,pose(g.player),g.life.people.map(pose),g.life.cars.map(pose)])
  }
  return {states,elapsed}
}
const baseline=replay(false).states
const timing=[[],[]]
for(const enabled of [1,0,0,1,0,1,1,0]){
  const {states,elapsed}=replay(enabled)
  assert.deepEqual(states,baseline)
  timing[enabled].push(elapsed)
}
const averageMs=timing.map(list=>list.reduce((a,b)=>a+b)/list.length/(frames*sites.length))
console.log({frames:frames*sites.length,timing,averageMs,improvement:1-averageMs[1]/averageMs[0]})
if(global.gc){
  const heap=()=>{global.gc();return process.memoryUsage().heapUsed}
  for(const layer of layers)layer.fine=new Map()
  for(const {a}of world.segments)world.structural(a.x,a.z,.391)
  const sizes=layers.map(l=>l.fine.size)
  const active=heap()
  for(const layer of layers)layer.fine=null
  console.log({sizes,retainedBytes:active-heap()})
}
