import {writeFileSync} from 'node:fs'
import {World,along,dist} from '../src/geo/index.js'
import {trackWood} from '../src/geo/wood.js'
import {Fixtures} from '../src/destruction.js'
import data from '../public/data/world.json' with {type:'json'}

const w=new World(data),f=new Fixtures(w),stops=[]
const {main,component}=w.network
const q=(v,k=2)=>Number(v.toFixed(k))
const point=p=>({x:q(p.x),z:q(p.z)})
const significant=/^(university|theatre|museum|hotel|station|mall|gallery|cinema|sports_centre|stadium|college|events_venue|marketplace)$/
const local=/^(cafe|restaurant|fast_food|bank|pharmacy|bar|school|supermarket|hospital|bakery|police|library|flowers|clothes|guest_house|furniture)$/
const road=s=>s.r.drive&&component[s.a.id]===main&&s.r.width>=5.3&&s.r.width<=10.5&&!s.r.bridge&&s.len>15.5&&
  /^(residential|tertiary|secondary|living_street|unclassified|service|primary)$/.test(s.r.type)
const anchors=[]
for(const d of w.doors){
  const t=d.tenants.find(v=>significant.test(v.type))||d.tenants.find(v=>local.test(v.type))
  if(t?.name&&t.name.length<=42)anchors.push({p:d,name:t.name,rank:significant.test(t.type)?0:3})
  else if(d.theme==='residential'&&d.b.addr)anchors.push({p:d,name:d.b.addr,rank:4})
}
for(const p of w.stops)if(p.name&&p.name!=='Остановка')anchors.push({p,name:p.name,rank:1})
for(const p of w.places)if(/^(hamlet|village|town)$/.test(p.type))anchors.push({p,name:p.name,rank:2})
const inspected={rank:{},tried:0,missing:0,bad:0}
const city={x:2435,z:-481}
function clear(s,t,side){
  const edge=s.r.width*.5
  const p=along(s,t)
  const curb=along(s,t,(edge+1.18)*side)
  if(w.wet(curb.x,curb.z)||w.ramp(curb.x,curb.z)||w.rail(curb.x,curb.z,4)||w.parkingLane(curb.x,curb.z,.7))return false
  for(const away of [0,.5,1.14])for(const offset of [-1,0,1]){
    const q=along(s,t+offset,(edge+1.18+away)*side)
    if(w.wet(q.x,q.z)||w.riverBank(q.x,q.z)<-.001)return false
  }
  if(w.stops.some(a=>dist(a,p)<14))return false
  if(w.nearest(curb.x,curb.z,3.8,o=>o!==s&&o.r.drive))return false
  trackWood(w,p)
  f.refresh(p)
  for(let offset=0;offset<=edge+1.34;offset+=.33){
    const r=along(s,t,offset*side)
    if(w.blocked(r.x,r.z,.58)||f.at(r.x,r.z,.58)||Math.abs(w.floor(r.x,r.z))>.064)return false
  }
  for(const a of [-2,0,2])for(const v of [-1,0,1]){
    const c=along(s,t+a,v*(edge-1.42))
    if(w.blocked(c.x,c.z,1.14,0,true)||f.at(c.x,c.z,1.14))return false
  }
  return {...point(p),curb:point(curb),yaw:q(Math.atan2(s.dx*side,-s.dz*side),4)}
}
anchors.sort((a,b)=>a.rank-b.rank)
for(const {p,name,rank} of anchors){
  if(stops.some(a=>dist(a,p)<(rank===4?227:147)))continue
  const a=w.nearest(p.x,p.z,rank===2?205:rank===4?60:92,road)
  if(!a){inspected.missing++;continue}
  const {s}=a
  const side=s.r.oneway?1:Math.sign((p.z-a.z)*s.dx-(p.x-a.x)*s.dz)||1
  const radius=rank>=3?157:113
  for(const k of [0,6,-6,12,-12,18,-18,24,-24]){
    const t=Math.max(7.5,Math.min(s.len-7.5,a.t+k))
    const at=along(s,t)
    if(stops.some(o=>dist(o,at)<radius))continue
    inspected.tried++
    const stop=clear(s,t,side)||!s.r.oneway&&rank===2&&clear(s,t,-side)
    if(!stop)continue
    const to=w.path(city,stop),from=w.path(stop,city)
    if(!to.length||!from.length){inspected.bad++;break}
    const street=s.r.name||w.location(at.x,at.z).street||''
    const label=name.replace(/\s+/g,' ').replace(/"/g,'').trim()
    stops.push({...stop,name:label,street:label.includes(street)?'':street})
    inspected.rank[rank]=(inspected.rank[rank]||0)+1
    break
  }
}
console.log('Taxi ranks',stops.length,inspected)
console.log('nearest to default',stops.map(s=>[s.name,Math.round(dist(s,{x:1228,z:-47}))]).sort((a,b)=>a[1]-b[1]).slice(0,4))
if(stops.length<100)throw Error('check coverage')
writeFileSync(new URL('../src/cab-stops.json',import.meta.url),JSON.stringify(stops)+'\n')
