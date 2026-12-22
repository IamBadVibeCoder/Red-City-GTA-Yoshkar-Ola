import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {besideRoad} from '../src/life/people.js'
import {outfit} from '../src/life/response.js'
import {dryWalk,bankGrade} from '../src/life/shore-watch.js'
import {gap,yawTo} from '../src/life/math.js'

// Dry starting positions and points five metres off the shore on
// different sections of the Malaya Kokshaga in the current OSM map.
export const banks=[
  [383.07,1149.47,397.36,1144.87],[556.53,1359.54,560.46,1373.41],[586.95,1673.83,585.07,1660.45],
  [1225.92,1594.13,1214.3,1587.67],[1300.04,1722.92,1307.26,1734.44],[1482.92,1619.42,1470.35,1613.67],
  [1519.43,1260.69,1517.09,1273.32],[1150.04,1184.29,1137.65,1187.43],[1009.81,1039.93,1000.9,1050.65],
  [591.19,933.96,586.59,949.6],[896.49,436.51,901.23,423.36],[961.02,-413.5,947.09,-417.47],
  [1177.51,-952.78,1165.21,-961.74],[1043.72,-875.36,1055.88,-868.42],[872.58,-380.59,888,-380.45],
  [961.06,83.18,975.07,86.83],[611.16,184.84,621.61,194.86],[410.83,894.24,424.63,898.27],
]
const dt=1/30,round=x=>+x.toFixed(3)
function officer(life,q,target,rank=0){
  const n=Object.assign(besideRoad(life,q,2,true),q,{rank,yaw:yawTo(q,target),ground:life.world.floor(q.x,q.z)})
  life.people.push(n)
  outfit(life,n)
  return n
}
export function waterTrial(w,origin,target,move){
  let fire=0,hits=0
  const p={...target,hp:100,swimming:true,ground:-4.55,speed:move?1.8:0,armed:false}
  const life=new Life(w,{quality:0,policeShot:()=>fire++,damage:()=>hits++})
  life.report('mission',p,5)
  life.dispatchAt=life.refreshAt=Infinity
  const n=officer(life,origin,p)
  const start=gap(n,p)
  let invalid=0,grade=0,seen=0,attack=0,dry=0,wrongHeight=0,arrest=0
  for(let i=0;i<180;i++){
    if(move)Object.assign(p,move(i))
    if(!w.wet(p.x,p.z))dry++
    life.update(dt,p)
    if(life.seen)seen++
    if(n.focus)attack++
    if(w.blocked(n.x,n.z,.29,n.ground)||!dryWalk(w,n.x,n.z,n.ground))invalid++
    wrongHeight=Math.max(wrongHeight,Math.abs(n.ground-w.floor(n.x,n.z,n.ground)))
    const info={}
    if(w.riverBank(n.x,n.z,info)&&info.a)grade=Math.max(grade,bankGrade(info.a,info.b,n.x,n.z))
    arrest=Math.max(arrest,life.arrest)
  }
  return {start:round(start),d:round(gap(n,p)),travel:round(gap(n,origin)),height:round(n.ground),
    grade:round(grade),invalid,dry,seen,last:life.seen,fire,hits,attack,wrongHeight:round(wrongHeight),arrest}
}

export function observers(w,heat){
  let probes=0,deck=0,fire=0,hits=0
  const world=Object.create(w)
  world.solid=function(...args){probes++;return w.solid(...args)}
  world.walkSpan=function(...args){deck++;return w.walkSpan(...args)}
  const b=w.sites.riverBridges.find(b=>b.id===4557)
  const life=new Life(world,{quality:0,policeShot:()=>fire++,damage:()=>hits++})
  const p={...b.at(89),hp:100,armed:true,speed:0,yaw:0}
  p.ground=w.walkSpan(p.x,p.z)
  life.report('shot',p,heat,true)
  life.refreshAt=life.dispatchAt=Infinity
  for(const sign of [-1,1])for(let i=0;i<heat-1;i++){
    const q={...b.at(89+sign*(17+i*3),-2.85+i*1.9),unit:heat===5?'special':'dps'}
    officer(life,q,p,life.people.length)
  }
  const ticks=[]
  for(let i=0;i<960;i++){
    if(i===60)probes=deck=0
    const t=performance.now()
    life.update(dt,p)
    if(i>=60)ticks.push(performance.now()-t)
  }
  ticks.sort((a,b)=>a-b)
  return {heat,officers:life.people.length,steps:ticks.length,fire,hits,probes,deck,
    median:round(ticks[450]),p99:round(ticks[891]),mean:round(ticks.reduce((a,b)=>a+b)/ticks.length)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const record=(site,result)=>{
    console.log(JSON.stringify({site,...result}))
    const {fire,hits,attack,dry,invalid,wrongHeight,arrest,grade}=result
    if(fire+hits+attack+dry+invalid+arrest||wrongHeight>.01||grade>.85)process.exitCode=1
  }
  for(const [x,z,u,v] of banks)record(x,waterTrial(w,{x,z},{x:u,z:v}))
  for(const b of w.sites.riverBridges)for(const dir of [-1,1]){
    const v=dir>0?b.right:b.left,origin=b.at(b.length*.5,v-dir*.75)
    const move=i=>b.at(b.length*.5+i*.06,v+dir*22)
    record(b.name+' '+dir,waterTrial(w,origin,move(0),move))
  }
  for(const heat of [2,3,5])console.log(JSON.stringify(observers(w,heat)))
}
