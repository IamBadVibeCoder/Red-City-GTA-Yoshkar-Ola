// Sweep both extreme lanes and four speeds at split carriageways.
// Stubs of the incident edges isolate the prescribed choice at this node.
import {World} from '../../src/geo/index.js'
import {Life} from '../../src/life/index.js'
import {collision,makeCar,drive} from '../../src/life/traffic.js'
import {assignLane} from '../../src/life/lanes.js'
import {Fixtures} from '../../src/destruction.js'
import data from '../../public/data/world.json' with {type:'json'}

const w=new World(data),posts=new Fixtures(w)
const life=new Life(w,{fixture:(x,z,r)=>posts.at(x,z,r)})
const failures=[]
let tests=0,passed=0,contacts=0,atTen=0
for(const [a,b,c,triple] of [
  [65651,4850,60569],[60563,60575,60574],[65171,514,9600],[6784,9607,1574],
  [65651,4850,60569,true],[65651,21208,60569,true],
]){
  const main=w.segments[a],out=w.segments[b],back=w.segments[c]
  if(back.b!==out.a||!back.r.oneway||!out.r.oneway||main.a!==out.a&&main.b!==out.a)
    throw Error('Disconnected arms at '+b)
  const node={...out.a}
  const dir=main.a===out.a?-1:1
  const road={...main,[dir>0?'b':'a']:node}
  const next={...out,a:node}
  const from={...back,b:node}
  node.links=[road,next,from]
  posts.refresh(node)
  const along=(x,seg)=>(x.x-node.x)*seg.dx+(x.z-node.z)*seg.dz
  const enter=(seg,d,m,priority,speed)=>{
    const t=d>0?seg.len-m:m
    const car=Object.assign(makeCar(life,seg,t,d,2),{speed,priority,style:.98})
    assignLane(car,seg,t,d)
    life.cars.push(car)
    return car
  }
  for(const start of [20,24,28,32,36])for(const side of [.01,.98])
    for(const lane of triple?[.01]:[.01,.98])for(const v of [6,9,13,16]){
      const player=life.player={x:node.x+10,z:node.z+14,hidden:true}
      life.time=7
      life.cars.length=0
      life.seed=12345678
      const first=enter(road,dir,start,side,v),other=enter(from,1,28,lane,v)
      const right=triple?enter(from,1,28,.98,v):null
      let hit=false,done=false
      for(let i=0;i<450&&!done;i++){
        life.time+=1/30
        for(const car of life.cars){
          drive(life,car,player,1/30)
          for(const q of life.cars)if(q!==car&&collision(car,car,car.yaw,q))hit=true
        }
        done=along(first,out)>=10&&dir*along(other,road)<=-10&&(!right||dir*along(right,road)<=-10)
        if(done&&i<300)atTen++
      }
      tests++
      if(hit)contacts++
      if(done)passed++
      if(!done||hit)failures.push({a,b,c,triple:!!triple,start,side,lane,v,hit})
    }
}
console.log(JSON.stringify({tests,passed,atTen,contacts,failures}))
if(failures.length)process.exitCode=1
