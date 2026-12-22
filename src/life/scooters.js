import { twoWheel } from './two-wheel.js'
import {dedicatedCycleway} from './cycle-space.js'
import { motorcycle } from './motorcycles.js'
import { clamp, atan2, min, max, point, gap, insideCar, distance2 } from './math.js'
import { makePerson } from './people.js'
import {railSpawnBlocked} from './railway-alert.js'
import { canEnter, retire } from './streaming.js'
import { hardObstacle, pathType, rideable, scooterLane, canPlaceStand, ridingZone, along } from './scooter-map.js'
import { blankScooter, link, release } from './scooter-motion.js'
import { followPath } from './scooter-traffic.js'
import {mountTurn} from './rider-change.js'

export function resetScooters(life){
  for(const s of life.scooters||[])if(s.rider)s.rider.scooter=null
  life.scooters=[]
  life.riderSerial=0
  let seed=(life.seed^0x7b0142c1)>>>0
  life.riderRandom=()=>{
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    return seed/4294967296
  }
}

function bay(life,part,p,side,count,model){
  const {s,low,high}=part
  if(s.r.bareVerge)return 0
  const kind=twoWheel[model].kind
  const base=clamp(along(s,p),low+1.9,high-1.9)
  const offset=side*(s.r.drive?s.r.width*.5+1.02:max(1.01,s.r.width*.5-.34))
  const yaw=atan2(side*s.dx,-side*s.dz)+side*(model==='go'?.38:.12)
  let parked=0
  // A pair should form one small rental stand. Prefer a bay a few
  // metres down the pavement and leave room at the player's feet.
  const forward=(s.id%2?1:-1)*side
  const ns=[6.38,7.53,-6.38,-7.53,4.92,3.8,-4.92,-3.8,0,1.15,-1.15,9.12,-9.12]
  let first
  for(const shift of ns){
    const delta=shift*forward
    if(parked&&Math.abs(delta-first)>1.57)continue
    const t=base+delta
    if(t<low+.82||t>high-.82)continue
    const q={...point(s,t,offset),yaw,model}
    if(!parked&&life.scooters.some(o=>o.parked&&distance2(q,o)<
      (o.kind!==kind&&(o.kind==='motorcycle'||kind==='motorcycle')?24:41)**2))return 0
    if(!canEnter(life.view,q,true)||distance2(p,q)<3.15**2||!canPlaceStand(life,q))continue
    life.scooters.push(blankScooter(q,++life.riderSerial,model))
    first=delta
    if(++parked>=count)break
  }
  return parked
}

function stands(life,paths,p,count){
  let checked=0
  const existing=life.scooters.filter(s=>s.parked)
  const stock=['go','city','road','go','trail','classic']
  const hash=Math.abs(Math.floor(p.x/180)*13+Math.floor(p.z/180)*7)
  const anyMotor=['classic','road','enduro'][hash%3]
  if(hash%2)stock[1]='trail'
  stock[2]=anyMotor
  if(stock[2]==='classic')stock[5]='enduro'
  const queue=stock.filter(model=>!existing.some(s=>s.model===model))
  for(const part of paths){
    const {s,low,high,d}=part
    if(d>life.view.footEdge-3||d<1&&!life.view.initial||high-low<6||s.r.bridge||
      !(pathType(s)||s.r.drive&&/^(residential|tertiary|secondary|primary|living_street)$/.test(s.r.type)))continue
    const side=((p.z-s.a.z)*s.dx-(p.x-s.a.x)*s.dz)<0?-1:1
    if(++checked>28)break
    for(const dir of [side,-side]){
      const model=queue[0]||'go'
      const done=bay(life,part,p,dir,model==='go'?min(2,count):1,model)
      if(done>0){
        queue.shift()
        count-=done
        if(count<=0)return
        break
      }
    }
  }
}

function riders(life,paths,p,count){
  const rand=life.riderRandom
  const choices=paths.filter(a=>rideable(a.s)&&a.high-a.low>7)
  if(life.view.initial&&choices.some(q=>dedicatedCycleway(q.s))){
    const rank=q=>q.d-(dedicatedCycleway(q.s)?38:0)
    choices.sort((a,b)=>rank(a)-rank(b))
  }
  const variants=[2,5,6,10,13,14,18,21,22]
  let first=!life.scooters.some(c=>c.ai&&c.kind==='scooter')
  for(let i=0;i<32&&choices.length&&count>0;i++){
    const a=choices[life.view.initial&&i<6?i%choices.length:Math.floor(rand()*choices.length)]
    const {s,low,high}=a
    const t=low+1+rand()*(high-low-2)
    const forward=along(s,p)>t?1:-1
    const dir=s.r.oneway?1:rand()<.65?forward:-forward
    const lane=scooterLane(life.world,s,t,dir)
    const q=point(s,t,lane.offset)
    const d=gap(q,p)
    if(d<(life.view.initial?8:28)||d>life.view.footEdge-3||!canEnter(life.view,q,true)||railSpawnBlocked(life,q)||
       hardObstacle(life,q.x,q.z,.41)||life.cars.some(c=>insideCar(q,c,.97))||
       life.people.some(n=>distance2(n,q)<(n.scooter?24:2.6)**2)||
       life.scooters.some(c=>distance2(c,q)<1.86**2))continue
    const r=makePerson({world:life.world,random:rand},s,t,dir,variants[Math.floor(rand()*variants.length)])
    Object.assign(r,q,{walk:lane})
    const zone=ridingZone(life.world,r)
    if(zone.block||zone.road&&!lane.edge||zone.crossing)continue
    const model=first?'go':rand()<.55?'city':'trail'
    const unit=blankScooter(r,++life.riderSerial,model)
    first=false
    link(unit,r,zone)
    unit.ai={cruise:3.58+rand()*1.94+(model==='go'?0:1.04)}
    unit.footDown=0
    unit.speed=min(unit.ai.cruise*(.63+.31*rand()),zone.limit)
    life.people.push(r)
    life.scooters.push(unit)
    count--
  }
}

export function populateScooters(life,p,paths,roads,amount=[3,4,5][life.quality],budget=[17,26,34][life.quality]){
  const {scooters,people,view}=life
  let parked=0,moving=0
  for(let i=scooters.length-1;i>=0;i--){
    const s=scooters[i]
    if(s.rider===p)continue
    if(retire(view,s,true,s.fallenAt!=null&&life.time>s.fallenAt+35)){
      if(s.ai){
        const index=people.indexOf(s.rider)
        if(index!==-1)people.splice(index,1)
      }
      scooters.splice(i,1)
      continue
    }
    if(s.rider)moving++
    else parked++
  }
  // Avoid placing rentals on empty highways or in open fields.
  if(!life.world.cityBoundary || life.world.near(p.x,p.z,124,'buildings').length<8)return
  const bays=[4,6,8][life.quality]
  if(parked<bays)stands(life,paths,p,bays-parked)
  if(moving<amount&&people.length<budget&&!scooters.some(s=>s.kind==='motorcycle'&&s.ai)&&
      motorcycle(life,roads,p))moving++
  if(moving<amount)riders(life,paths,p,min(amount-moving,budget-people.length))
}

export function updateScooters(life,dt){
  for(const s of life.scooters){
    const n=s.rider
    if(!n)continue
    if(n.ragdoll||n.down>life.time||n.hp<=0||n.scooter!==s){
      release(life,s,true)
      continue
    }
    if(s.handover)mountTurn(life,s)
    else if(s.ai)followPath(life,s,dt)
  }
}
