import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {sections} from '../src/geo/foreshore.js'
import {navigable} from '../src/geo/water.js'
import {shoreExit,walkableBank} from '../src/swimming.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data)
const g=new Run({world,mobile:true,settings:{quality:0,aim:true,auto:false},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
g.load(true,null)
g.life.cars.length=g.life.people.length=0
let count=0,wet=0,returned=0,blocked=0,deepest=0,alternative=0,dry=0
const examples=[],barriers=[]
const sample=process.argv.includes('--all')?world.areas.filter(a=>a.type==='water'):[world.areas[2392]]
const tick=1/24
for(const area of sample)for(const row of sections(area))for(let i=0;i<row.length;i++){
  const a=row[i],b=row[(i+1)%row.length]
  if(a.style>=3)continue
  const x=(a.x+b.x)/2,z=(a.z+b.z)/2,dx=(a.u+b.u)*.5-x,dz=(a.v+b.v)*.5-z,r=Math.hypot(dx,dz)
  if(r<3.1||r>11||!navigable(world,x-dx*.74,z-dz*.74))continue
  let ok=true
  if(!process.argv.includes('--detailed')){
    for(let j=.1;j<1.38;j+=.13)if(!walkableBank(world,x+dx*j,z+dz*j)||world.blocked(x+dx*j,z+dz*j,.33))ok=false
  }else for(let j=.0001;j<1.281;j+=.018){
    const u=x+dx*j,v=z+dz*j,h=world.riverBank(u,v)
    if(!walkableBank(world,u,v)||world.blocked(u,v,.33)&&!(h< -2.41&&world.wet(u,v,.33)&&!world.blocked(u,v,0,h))){
      ok=false;break
    }
  }
  if(!ok)continue
  count++
  const start={x:x+dx*1.28,z:z+dz*1.28,yaw:Math.atan2(-dx,dz),ground:0,speed:0,swimming:false}
  const p=g.player
  Object.assign(p,start)
  g.cameraYaw=p.yaw
  for(let j=0;j<175&&!p.swimming;j++)g.go(tick,{forward:1,sprint:true})
  if(!p.swimming){
    blocked++
    if(barriers.length<32)barriers.push({id:area.id,i,x,z,dx,dz,wet:world.wet(p.x,p.z,.33),end:[p.x,p.z,p.ground]})
    continue
  }
  wet++
  for(let j=0;j<28&&p.swimming;j++)g.go(tick,{forward:1})
  deepest=Math.max(deepest,p.swimDepth)
  for(let j=0;j<264&&dist(p,start)>.25;j++){
    g.cameraYaw=p.yaw=Math.atan2(start.x-p.x,p.z-start.z)
    g.go(tick,{forward:1})
  }
  if(!p.swimming&&dist(p,start)<.25){returned++;continue}
  if(!p.swimming&&p.ground===0){dry++;continue}
  const dest=shoreExit(world,p)
  if(dest){
    for(const step of [dest,dest.next].filter(Boolean))for(let j=0;j<620&&dist(p,step)>.25;j++){
      g.cameraYaw=p.yaw=Math.atan2(step.x-p.x,p.z-step.z)
      g.go(tick,{forward:1,sprint:true})
    }
    if(!p.swimming&&!p.ground){alternative++;continue}
  }
  if(examples.length<12)examples.push({id:area.id,i,x,z,dx,dz,wet:p.swimming,end:[p.x,p.z,p.ground]})
}
console.log(JSON.stringify({count,wet,returned,blocked,deepest,dry,alternative,examples,barriers}))
