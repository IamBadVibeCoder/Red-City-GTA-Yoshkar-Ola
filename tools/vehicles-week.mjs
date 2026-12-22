import {World} from '../src/geo/index.js'
import {Life,localModel} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {Parking} from '../src/life/bays.js'
import {readFileSync} from 'node:fs'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const quality=Number(process.argv[2]||0)
const seconds=Number(process.argv[3]||16)
const sites=[
 {
  name: "Патриаршая площадь",
  x: 1064,
  z: -302
 },
 {
  name: "Медведево",
  x: -5338,
  z: 84
 },
 {
  name: "Ураева",
  x: 2436.35,
  z: -477.43
 },
 {
  name: "Брюгге",
  x: 1228.05,
  z: -46.8
 },
 {
  name: "Семёновка",
  x: 5180,
  z: -2283
 },
 {
  name: "Центр",
  x: 0,
  z: 0
 },
 {
  name: "Кирова",
  x: 2311.1,
  z: 581.8
 },
 {
  name: "МарГУ",
  x: -652.787,
  z: -968.876
 },
 {
  name: "ПГТУ",
  x: 54.49,
  z: 618.55
 },
 {
  name: "Средняя школа № 7",
  x: 154.52,
  z: -1120.82
 },
 {
  name: "Центральный рынок",
  x: -356.797,
  z: 81.422
 },
 {
  name: "Форум",
  x: 401.6,
  z: 597.95
 },
 {
  name: "Театр",
  x: 52.9,
  z: 95.8
 },
 {
  name: "Рынок",
  x: -287.9,
  z: -141.1
 }
]
const times=[[0,214],[0,416],[0,477],[0,610],[0,761],[0,979],[0,1064],[0,1264],[1,477],[1,610],[1,761],[1,1007],[2,1280]]
const detail=process.argv.includes('--detail')
const data={quality,seconds,places:sites.length,observations:0,walkers:0,shoppers:0,
 directed:0,arrived:0,approach:0,depart:0,unsafe:0,throughDoor:0,overflow:0}
const refresh=[],normal=[]
for(const [day,minutes] of times){
  let head=0,cars=0,bikes=0,stops=0,share=0
  const purposes={},seen=new Set(),going=new Set(),complete=new Set()
  for(const [index,site] of sites.entries()){
    const parking=new Parking(),fixtures=new Fixtures(world)
    const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
    const p={...world.safe(site.x,site.z,.45),yaw:.713,speed:0,hp:100}
    fixtures.refresh(p)
    Object.assign(life,{day,minutes,seed:0x121026+index*455})
    data.observations++
    const names=[]
    for(let i=0;i<30*seconds;i++){
      const scan=life.refreshAt<=life.time+1/30
      parking.update(life,p,localModel)
      const t=performance.now()
      life.update(1/30,p)
      ;(scan?refresh:normal).push(performance.now()-t)
      if(!i){
        head+=life.people.length
        bikes+=life.people.filter(n=>!!n.scooter).length
        cars+=life.cars.filter(c=>!c.parked&&!c.transit).length
        stops+=life.people.filter(n=>!!n.waiting).length
        share+=life.cars.filter(c=>c.civilianSeats).length
        if(life.people.length>[17,26,34][quality])data.overflow++
      }
      for(const n of life.people){
        if(!seen.has(n)){
          seen.add(n)
          data.walkers++
          if(n.shopping)data.shoppers++
          const task=n.commute
          if(task){
            data.directed++
            const k=task.kind+(task.toward?'+':'-')
            purposes[k]=(purposes[k]||0)+1
            if(task.toward)data.approach++;else data.depart++
            names.push(k)
          }
        }
        if(!n.scooter&&n.hp>0&&n.commute&&i%3===0&&
            world.blocked(n.x,n.z,.224,n.ground||0))data.unsafe++
        if(n.errand?.place)going.add(n)
        if(going.has(n)&&n.facePlace)complete.add(n)
      }
    }
    if(detail)console.log(JSON.stringify({name:site.name,day,minutes,head:life.people.length,targets:names}))
  }
  data.arrived+=complete.size
  data.throughDoor+=going.size
  console.log(JSON.stringify({quality,day,minutes,heads:head,cars,bikes,stops,share,purposes}))
}
const measure=a=>{
  a.sort((a,b)=>a-b)
  return [.5,.9,.99].map(k=>+a[Math.floor(k*a.length)].toFixed(4))
}
console.log(JSON.stringify({...data,frames:normal.length+refresh.length,update:measure(normal),refresh:measure(refresh)}))
if(data.unsafe||data.overflow)process.exitCode=1
