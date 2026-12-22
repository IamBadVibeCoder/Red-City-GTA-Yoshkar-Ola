import map from '../public/data/world.json' with {type:'json'}
import stops from '../src/cab-stops.json' with {type:'json'}
import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Parking} from '../src/life/bays.js'
import {Fixtures} from '../src/destruction.js'
import {gap,sin,cos} from '../src/life/math.js'
import {pathType} from '../src/life/scooter-map.js'
import {twoWheel} from '../src/life/two-wheel.js'
const w=new World(map),fixtures=new Fixtures(w)
const positions=[
 {x:5208,z:-2288},{x:-5191,z:172},{x:819,z:23},{x:2436.35,z:-477.43},{x:1228.05,z:-46.8},
 ...w.areas.filter(s=>s.type==='square'||s.type==='park'&&!!s.name),
 ...stops.map(s=>s.curb),
]
const quality=+(process.argv[2]||0)
const life=new Life(w,{quality,fixture:(x,z,d)=>fixtures.at(x,z,d)})
for(const [i,{x,z}] of positions.entries()){
 const p={x,z,hp:100,yaw:0,speed:0}
 life.reset()
 life.seed=0x121026
 life.time=0
 fixtures.refresh(p)
 new Parking().update(life,p,localModel)
 life.update(1/30,p)
 const records=[]
 for(const s of life.scooters){
   if(!s.parked)continue
   const cfg=twoWheel[s.model],radius=s.kind==='motorcycle'?.344:.275
   let line=100,id,width
   for(const t of [-1,-.5,0,.5,1]){
     const d=cfg.nose*t,path=w.nearest(s.x+sin(s.yaw)*d,s.z-cos(s.yaw)*d,7,pathType)
     if(!path)continue
     const clear=path.d-radius
     if(clear<line){line=clear;id=path.s.id;width=path.s.r.width}
   }
   const access=w.nearest(s.x,s.z,40)
   const road=access?access.d-access.s.r.width*.5:99
   records.push({d:+gap(s,p).toFixed(2),model:s.model,kind:s.kind,id,width,line:+line.toFixed(2),road:+road.toFixed(2)})
 }
 console.log(JSON.stringify({i,x,z,quality,records}))
}
