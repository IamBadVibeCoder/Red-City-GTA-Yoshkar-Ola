import {readFileSync,writeFileSync} from 'node:fs'
import {World,dist} from '../../src/geo/index.js'
import {driverBeats} from '../../src/story/driver.js'
import {plan} from '../../src/indoors/plan.js'
import data from '../../public/data/world.json' with {type:'json'}
const source=JSON.parse(readFileSync(process.argv[2]))
const key=p=>[p.x,p.z,p.name].join('|')
const urls=new Map(source.map(p=>[key(p),p]))
const world=new World(data)
const register=[]
for(const door of world.doors){
 if(door.extra)continue
 for(const tenant of door.tenants){
   const {name,x,z}=tenant
   const ref=urls.get(key(tenant))
   const {width,depth,shop,profile}=plan(door,tenant)
   const evidence=profile?.evidence??(profile?'hall':name==='Магнит'&&shop.category==='grocery'?'chain':'category')
   const mission=driverBeats.find(q=>q.venue===name&&dist(door,q)<8)?.id
   const address=tenant.addr||door.b.addr||ref?.addr||''
   const place=world.places.reduce((a,b)=>dist(a,door)<dist(b,door)?a:b)
   register.push({mission,door:door.id,tenant:key(tenant),name,address,evidence,model:profile?.code||profile?.family,
      street:address?'':world.location(x,z).street,near:place.name,
      x,z,lat:+(56.634-z/111350).toFixed(6),lon:+(47.89+x/61370).toFixed(6),
      category:shop.category,width:+width.toFixed(1),depth:+depth.toFixed(1),
      website:ref?.website,photo:ref?.image||ref?.commons})
 }
}
const priority=p=>p.mission?0:p.category==='mall'?1:p.photo?2:p.website?3:4
register.sort((a,b)=>priority(a)-priority(b)||String(a.mission).localeCompare(String(b.mission))||a.door-b.door)
console.log({total:register.length,addresses:register.filter(p=>p.address).length,sites:register.filter(p=>p.website).length,images:register.filter(p=>p.photo).length})
for(const r of register.filter(p=>p.mission))console.log(r.door,r.name,r.address||r.street,r.lat,r.lon,r.width,r.depth,r.category,r.website||'-')
for(const sample of [register,register.filter(r=>r.mission)]){
  console.log(sample.length,Object.fromEntries(Object.entries(Object.groupBy(sample,r=>r.evidence)).map(([k,a])=>[k,a.length])))
}
writeFileSync(process.argv[3],JSON.stringify(register,null,1))
