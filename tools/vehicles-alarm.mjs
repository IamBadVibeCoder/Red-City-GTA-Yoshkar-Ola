import {readFileSync} from 'node:fs'
import {performance} from 'node:perf_hooks'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {gap,insideCar} from '../src/life/math.js'

const world=new World(JSON.parse(readFileSync('public/data/world.json')))
const venues=world.doors.filter(d=>d.tenants.some(t=>['bank','bakery','supermarket','convenience','pharmacy','jewelry','clothes'].includes(t.type)))
const count=Math.min(venues.length,+process.argv[2]||64)
const nearest=[],cost=[]
let reached=0,arrived=0,crews=0,foot=0,damage=0,blocked=0,wrongStars=0,appeared=0,never=0,after=0
for(let i=0;i<count;i++){
  const door=venues[Math.floor(venues.length*(i+.33)/count)]
  const outside=world.safe(door.x+door.nx*1.74,door.z+door.nz*1.74,.42)
  const life=new Life(world,{quality:0,seed:0x0172+i*34,damage:()=>damage++})
  const p={...outside,speed:0,yaw:0}
  life.cameraYaw=0
  life.update(1/30,p)
  const stars=i%2?3:2
  life.alarmAt(outside,stars,door)
  let d=Infinity,seen=false
  const known=new Map()
  for(let j=0;j<30*9;j++){
    const t=performance.now()
    life.shelter(1/30,outside)
    cost.push(performance.now()-t)
    for(const c of life.cars){
      if(!c.police)continue
      const previous=known.get(c)
      if(!previous){
        if(j>0&&gap(c,outside)<47)appeared++
      }else if(gap(previous,c)>1.4)appeared++
      known.set(c,{x:c.x,z:c.z})
      d=Math.min(d,gap(c,outside))
    }
    if(life.people.some(n=>n.police&&gap(n,outside)<25))seen=true
    if(life.arrest>0||life.search>0||life.seen||life.wanted!==stars)wrongStars++
  }
  if(known.size)crews++
  if(seen)foot++
  if(d<40)reached++
  if(d<20)arrived++
  if(!known.size&&!seen)never++
  nearest.push(d)
  const q=life.exitPoint(outside,door)
  if(world.blocked(q.x,q.z,.32)||life.cars.some(c=>insideCar(q,c,.35))||
     life.people.some(n=>gap(n,q)<.76))blocked++
  Object.assign(p,q)
  life.update(1/30,p)
  if(life.wanted!==stars||life.arrest>=1||life.alarm||life.search>0)after++
}
function quantile(a,p){a.sort((x,y)=>x-y);return +a[Math.floor((a.length-1)*p)].toFixed(3)}
console.log({count,crews,foot,within40:reached,within20:arrived,never,
  medianClosest:quantile(nearest,.5),damage,blocked,wrongStars,appeared,after,
  ticks:cost.length,median:quantile(cost,.5),p99:quantile(cost,.99)})
if(damage||blocked||wrongStars||appeared||after)process.exitCode=1
