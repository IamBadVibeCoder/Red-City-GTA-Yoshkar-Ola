// Run against the complete road graph without background traffic.
// Example: node tools/vehicles-cordon.mjs --quality=0 --stride=1 --out=/tmp/sites.json
import {writeFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Fixtures} from '../src/destruction.js'
import {Life} from '../src/life/index.js'
import {point,gap,insideCar,vehicleLength,vehicleWidth} from '../src/life/math.js'
import {canEnter,makeView} from '../src/life/streaming.js'
import {canFit,collision} from '../src/life/traffic.js'
import data from '../public/data/world.json' with {type:'json'}
const arg=(key,def)=>process.argv.find(a=>a.startsWith('--'+key+'='))?.split('=')[1]??def
const world=new World(data),quality=+arg('quality',0),stride=+arg('stride',1)
const stars=+arg('stars',5)
const f=new Fixtures(world),life=new Life(world,{quality,fixture:(x,z,r)=>f.at(x,z,r)})
const sites=[]
let total=0
for(const s of world.segments){
 if(!s.r.drive||s.r.width<7.7||s.r.bridge||s.r.passage||s.len<19||s.r.type==='service'||
    world.network.component[s.a.id]!==world.network.main)continue
 for(const sign of s.r.oneway?[1]:[1,-1]){
   if(total++%stride)continue
   const yaw=Math.atan2(sign*s.dx,-sign*s.dz),side=s.r.oneway?0:Math.min(1.9,s.r.width*.25)
   const p={...point(s,s.len*.5,sign*side),yaw,speed:17,hp:100,ground:0}
   life.cars.length=0
   life.reset()
   p.car={...p,owned:true,driven:true,variant:0,cab:true}
   life.cars.push(p.car)
   life.cameraYaw=yaw
   life.player=p
   life.refreshAt=Infinity
   life.report('mission',p,stars,true)
   life.seen=true
   life.blockAt=0
   life.scanAt=life.dispatchAt=Infinity
   life.lastContact=life.time
   life.update(1/30,p)
   const q=life.cordon
   if(!q)continue
   const issues=new Set()
   const view=makeView(life,p,false)
   f.refresh(q)
   for(const c of q.cars){
     if(!canEnter(view,c))issues.add('front')
     if(!canFit(world,c,c,c.yaw))issues.add('car-wall')
     const r=vehicleWidth(c)*.5-.02,end=vehicleLength(c)*.5-r
     for(let i=0;i<5;i++){
       const t=end*(i*.5-1)
       const o=f.at(c.x+Math.sin(c.yaw)*t,c.z-Math.cos(c.yaw)*t,r)
       if(o)issues.add('car-'+o.kind)
     }
   }
   for(const n of life.people){
     if(!canEnter(view,n,true))issues.add('front')
     const o=f.at(n.x,n.z,.32)
     if(o)issues.add('person-'+o.kind)
   }
   if(life.people.length!==2*q.cars.length)issues.add('missing')
   const truck={variant:2,model:'tipper',yaw:q.yaw}
   for(let d=-10;d<=10;d+=.4){
     truck.x=q.x+Math.sin(q.yaw)*d;truck.z=q.z-Math.cos(q.yaw)*d
     if(!canFit(world,truck,truck,q.yaw))issues.add('truck-wall')
     if(q.cars.some(c=>collision(truck,truck,q.yaw,c)))issues.add('truck-car')
     if(life.people.some(n=>insideCar(n,truck,.32)))issues.add('truck-person')
     const o=f.at(truck.x,truck.z,vehicleWidth(truck)*.5-.01)
     if(o)issues.add('truck-'+o.kind)
   }
   const path=world.path(p,q)
   let length=0
   for(let i=1;i<path.length;i++)length+=gap(path[i-1],path[i])
   const ratio=length/gap(p,q)
   if(ratio>1.58||!length)issues.add('detour')
   const to=world.nearest(q.x,q.z)
   sites.push({s:s.id,sign,name:s.r.name,road:to?.s.id,street:to?.s.r.name,x:q.x,z:q.z,yaw:q.yaw,
     roadWidth:to?.s.r.width,cars:q.cars.length,ratio:+ratio.toFixed(2),issues:[...issues]})
 }
}
for(const size of [1,2]){
 const selected=sites.filter(s=>s.cars===size)
 const counts={}
 for(const s of selected)for(const issue of s.issues)counts[issue]=(counts[issue]||0)+1
 console.log({quality,stars,stride,total,cars:size,sites:selected.length,clean:selected.filter(s=>!s.issues.length).length,counts})
}
if(sites.some(s=>s.issues.length))process.exitCode=1
if(arg('out'))writeFileSync(arg('out'),JSON.stringify(sites))
