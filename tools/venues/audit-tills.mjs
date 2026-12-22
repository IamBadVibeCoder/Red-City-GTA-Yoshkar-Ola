import {World} from '../../src/geo/index.js'
import {makeRoom} from '../../src/indoors/index.js'
import {venue} from '../../src/indoors/venues.js'
import {sightPerson} from '../../src/hold-up.js'
import {lootPrompt} from '../../src/raid.js'
import {bearing} from '../../src/render/mesh.js'
import data from '../../public/data/world.json' with {type:'json'}

// Check geometry independently of the combat simulation. Try the counter's
// standard interaction point and offsets where a queue could obscure a clerk.
const world=new World(data),fail=[],total={}
let cases=0
for(const d of world.doors)for(const t of d.tenants){
  if(!venue(t).loot||d.foodTruck)continue
  const r=makeRoom(d,t)
  if(!r.clerk||!r.shop.loot){r.dispose();continue}
  const cat=r.shop.category
  total[cat]=(total[cat]||0)+1
  const p={...r.counter,ground:0}
  const g={room:r,door:d,tenant:t,player:p,weapon:1,settings:{aim:false},aiming:true}
  let aim=false,force=false
  for(const x of [0,.5,-.5,1.1,-1.1])for(const z of [0,.55,1.05]){
    p.x=r.counter.x+x;p.z=r.counter.z+z
    if(r.blocked(p.x,p.z,.28))continue
    g.cameraYaw=bearing(p,r.clerk)
    g.pitch=Math.atan2(.176,Math.hypot(r.clerk.x-p.x,r.clerk.z-p.z))
    aim||=sightPerson(g)?.n===r.clerk
    r.brawl={}
    force||=lootPrompt(g)?.[1]==='force'
    r.brawl=null
  }
  if(!aim||!force)fail.push({id:d.id,name:t.name,cat,aim,force})
  for(const c of r.cases||[]){
    cases++
    p.x=c.x-c.side*1.05;p.z=c.z
    g.cameraYaw=bearing(p,c)
    if(r.blocked(p.x,p.z,.28)||lootPrompt(g)?.[2]!==c)fail.push({id:d.id,name:t.name,display:c.index})
  }
  r.dispose()
}
const checked=Object.values(total).reduce((a,b)=>a+b,0)
console.log(JSON.stringify({checked,cases,total,failed:fail.length,fail},null,2))
if(fail.length||!checked||!cases)process.exitCode=1
