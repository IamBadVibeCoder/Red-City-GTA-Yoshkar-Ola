// Compare two checkouts by passing their absolute or relative paths to
// this script in separate Node processes. Check hashes before comparing
// timings. The checksum pass is intentionally outside the timing runs.
import {createHash} from 'node:crypto'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const root=process.argv[2]?pathToFileURL(resolve(process.argv[2])+'/'):new URL('../../',import.meta.url)
const {Run}=await import(new URL('src/run.js',root))
const {World}=await import(new URL('src/geo/index.js',root))
const {default:data}=await import(new URL('public/data/world.json',root),{with:{type:'json'}})
const world=new World(data,{consume:true})
const frames=Number(process.env.FRAMES||320)
if(!Number.isSafeInteger(frames)||frames<1)throw new Error('Expected positive FRAMES')
const sites=[[390,-72],[3131,-143],[-3200,-142],[328,-646],[-1020,-409]]
const pose=o=>[o.x,o.z,o.yaw,o.ground,o.speed,o.v,o.dir,o.grade,o.crossfall,o.turn,o.wait,o.parked,o.gesture,o.hp]
const step=n=>n%100<25?{forward:.65}:{}
function replay(quality,check,record){
 const host=!!(quality<1),g=new Run({world,mobile:host,settings:{quality,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
 g.load(true,null);g.day=4;g.minutes=722
 let elapsed=0,cpu=0,timings=[],n=0
 const digest=createHash('sha256')
 for(const [x,z]of sites){
  g.travel({x,z});g.stage()
  for(let i=0;i<40;i++)g.step(1/30,{})
  const start=process.threadCpuUsage()
  for(let i=0;i<frames;i++){
   g.cameraYaw+=.008
   const s=performance.now()
   g.step(1/30,step(i))
   const dt=performance.now()-s
   elapsed+=dt;timings.push(dt)
   if(check){
    const l=g.life
    digest.update(JSON.stringify([l.seed,pose(g.player),l.people.map(pose),l.cars.map(pose),l.scooters.map(pose)]))
   }
  }
  const used=process.threadCpuUsage(start)
  cpu+=(used.user+used.system)/1000
  n++
 }
 timings.sort((a,b)=>a-b)
 const q=f=>+timings[Math.floor(timings.length*f)].toFixed(4)
 const stats={quality,frames:n*frames,cpu:+(cpu/(n*frames)).toFixed(4),ms:+(elapsed/(n*frames)).toFixed(4),p50:q(.5),p95:q(.95),p99:q(.99)}
 if(check)stats.hash=digest.digest('hex')
 if(check||record)console.log(JSON.stringify(stats))
}
for(const q of [2,0])replay(q,true)
for(const q of [0,2,2,0])replay(q,false,true)
