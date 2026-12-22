import {Run} from '../src/run.js'
import {testDrive} from './vehicles-drive.mjs'
import {dist,World} from '../src/geo/index.js'
import {offers,readBookings} from '../src/cab-desk.js'
import {trackWood} from '../src/geo/wood.js'
import points from '../src/cab-stops.json' with {type:'json'}
import data from '../public/data/world.json' with {type:'json'}

const world=new World(data)
const g={world,minutes:978,rain:.31,free:true}
readBookings(g,{})
// The player starts on the promenade. Drive from the actual garage
// delivery spot at the kerb, after the player has walked to the car.
const start=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
start.load(true,null)
if(!start.callCar('cab'))throw Error('promenade car delivery failed')
const starts=[{x:start.car.x,z:start.car.z},...points.filter((_,i)=>!(i%Math.max(1,+(process.env.STRIDE||22))))]
const stats={total:0,ok:0,km:0,longest:0,pickup:0,turns:0,fail:[],damaged:[]}
for(const [i,p] of starts.entries()){
  g.location=p
  g.cabStats.turn=i
  const jobs=offers(g)
  for(const [option,j] of jobs.entries()){
    for(const [k,path] of [j.pickup,j.path].entries()){
      if(path.length<2||dist(path[0],path.at(-1))<9)continue
      const a={x:path[0].x,z:path[0].z}
      const b=j.goals[k]
      const r=testDrive(world,{a,b,path},{variant:0,rain:+(i%2===1),fixtures:true,hz:30,onRoad:(env,c)=>trackWood(world,c)})
      stats.total++
      stats.ok+=Number(r.ok)
      stats.turns+=r.shifts
      stats.km+=r.length*.001
      if(k)stats.longest=Math.max(stats.longest,r.length)
      else stats.pickup=Math.max(stats.pickup,r.length)
      if(!r.ok||r.hp<100){
        stats[r.ok?'damaged':'fail'].push({i,option,k,from:a,to:b.name,at:Math.round(r.at),length:Math.round(r.length),x:r.x,z:r.z,hp:r.hp,why:r.reason})
      }
    }
  }
}
console.log(JSON.stringify(stats,null,2))
if(stats.total!==stats.ok)process.exitCode=1
