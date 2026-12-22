import {trackWood} from '../src/geo/wood.js'
import {Parking} from '../src/life/bays.js'
import {localModel} from '../src/life/index.js'
// Cars use the real handling and obstacle system. Crossing endpoints are
// extended along the adjacent carriageway to include both portal corners.
import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World, along, dist } from '../src/geo/index.js'
import { testDrive } from './vehicles-drive.mjs'
import { Fixtures } from '../src/destruction.js'

const nearFour = p=>dist(p,{x:2622,z:-625})<109
const isFour = road=>road.passage && nearFour({x:road.p[0],z:road.p[1]})
function approach(s,n,max){
  const dir=n===s.a?-1:1
  const forward=(q)=>dir*(q.dx*s.dx+q.dz*s.dz)*(n===q.a?1:-1)
  const roads=n.links.filter(l=>l.r.drive&&l!==s).sort((a,b)=>forward(b)-forward(a))
  const r=roads[0]
  if(!r||forward(r)<.55)return null
  return along(r,n===r.a?Math.min(r.len,max):Math.max(0,r.len-max))
}
export function routesThrough(world,local=false){
  const index=new Map()
  for(const s of world.segments)if(s.r.drive&&s.r.passage&&(!local||isFour(s.r))){
    if(!index.has(s.r))index.set(s.r,[])
    index.get(s.r).push(s)
  }
  const tests=[]
  for(const [road,segments] of index){
    const first=segments[0],last=segments.at(-1),home=isFour(road)
    const stretch=home?11:5
    const path=[approach(first,first.a,stretch),first.a,...segments.map(s=>s.b),approach(last,last.b,stretch)].filter(Boolean)
    const id=first.id
    for(const dir of [1,-1]){
      const way=dir===1?path:[...path].reverse()
      const a={x:way[0].x,z:way[0].z}
      const b={x:way.at(-1).x,z:way.at(-1).z,radius:1.04}
      tests.push({id,home,dir,a,b,path:way})
    }
  }
  return tests
}
export function inspect(world,mode='all'){
  const paths=routesThrough(world,mode==='local')
  let passed=0,hits=0,total=0
  const failed=[],four=[]
  for(const trip of paths)for(const variant of [0,2]){
    const bays=new Parking()
    const onRoad=(env,car)=>{
      env.world=world;env.quality=1
      trackWood(world,car)
      bays.update(env,car,localModel)
    }
    const ride=testDrive(world,trip,{variant,rain:+(variant===2),fixtures:true,hz:30,onRoad})
    ride.parked=bays.items.size
    total++
    if(ride.ok)passed++
    if(ride.peak>0)hits++
    const {id,dir,home}=trip
    const row={id,dir,variant,...ride}
    if(home)four.push(row)
    if(!ride.ok||ride.peak>0)failed.push(row)
  }
  return {total,passed,hits,four,failed}
}
// Also detect narrow driveways through untagged gatehouses and offset street
// props. Scan sub-metre intervals at portals, 1 m elsewhere.
export function scan(world){
  const blocked=[],props=new Map()
  let count=0,length=0
  const fixtures=new Fixtures(world)
  const bins=new Map()
  for(const s of world.segments){
    if(!s.r.drive)continue
    for(let i=0,n=Math.ceil(s.len/(s.r.passage?.23:1));i<=n;i++){
      const p=along(s,i*s.len/n)
      count++
      trackWood(world,p)
      const e=world.extent
      if(Math.min(p.x-e.left,p.z-e.top,e.right-p.x,e.bottom-p.z)<=1.065)continue
      if(world.blocked(p.x,p.z,1.065,0,true)){blocked.push({id:s.id,...p});break}
    }
    length+=s.len
    for(let t=0;t<s.len;t+=66){
      const p=along(s,t)
      const k=Math.round(p.x/96)*1e5+Math.round(p.z/96)
      if(!bins.has(k))bins.set(k,p)
    }
  }
  for(const p of bins.values()){
    fixtures.refresh(p)
    for(const o of fixtures.objects.values()){
      if(o.kind==='barrier'||props.has(o.id))continue
      const n=world.nearest(o.x,o.z,2.4)
      if(n&&fixtures.at(n.x,n.z,1.05)===o)props.set(o.id,{id:n.s.id,kind:o.kind,x:o.x,z:o.z})
    }
  }
  return {count,length:Math.round(length),blocked,props:[...props.values()]}
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href){
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  if(process.argv.includes('--scan')){
    const data=scan(world)
    console.log(JSON.stringify(data))
    if(data.blocked.length||data.props.length)process.exitCode=1
  }else{
    const result=inspect(world)
    console.log(JSON.stringify(result))
    if(result.total!==result.passed||result.hits>0)process.exitCode=1
  }
}
