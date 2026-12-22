import {riverLife,cruisePoint} from '../src/river-life.js'
import {boatClear} from '../src/boating.js'
import {World} from '../src/geo/index.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const g={world,minutes:978,player:{x:911,z:-270},t:0}
const mode=Number(process.argv[2]||0)
const hz=Number(process.env.HZ||24)
const errors=[0,0,0],sample=[],last=[],motion=[0,0,0]
let closest=Infinity,blocked=0
for(let n=0;n<hz*535;n++){
  g.t=n/hz
  riverLife(g,1/hz)
  for(const b of g.boats){
    if(!boatClear(world,b.x,b.z,b.yaw)){
      if(!errors[b.i]++)sample.push([g.t,b.i,b.x,b.z,b.yaw])
    }
    const p=g.player
    if(mode>0&&mode===b.i+1){
      if(n%(hz*42)===0)Object.assign(p,cruisePoint(b.i,b.s+19),{boat:{}})
      const gap=Math.hypot(b.x-p.x,b.z-p.z)
      closest=Math.min(closest,gap)
      if(gap<3.69)blocked++
    }
    if(last[b.i])motion[b.i]+=Math.hypot(b.x-last[b.i].x,b.z-last[b.i].z)
    last[b.i]={x:b.x,z:b.z}
  }
}
console.log(JSON.stringify({mode,hz,errors,sample,motion,closest,blocked}))
process.exitCode=Number(errors.some(Boolean)||blocked||motion.some(x=>x<530))
