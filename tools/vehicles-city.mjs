// Fixed-time pedestrian loops in the real map with solid street furniture.
// Use --q=2, --rain=.75, --minutes=510, --seconds=90 for a second profile.
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {Fixtures} from '../src/destruction.js'
import {gap} from '../src/life/math.js'

export const places=[[1064,-302,'patr'],[1228,-47,'quay'],[2436,-477,'uraeva'],[-5338,84,'med'],
  [-12.15,-244.1,'park'],[1177.4,-414.5,'stop'],[-420,-118,'pushkin'],[-1408,-632,'pobeda']]
const setting=(name,value)=>+(process.argv.find(s=>s.startsWith('--'+name+'='))?.split('=')[1]??value)
const round=x=>+x.toFixed(4)
function stats(values){
  values.sort((a,b)=>a-b)
  return [0,.5,.95,.99,.99999].map(f=>round(values[Math.floor(f*values.length)]))
}

export function crowd(world,place,quality=0,rain=0,minutes=978){
  const [x,z]=place,player={x,z,hp:100,yaw:0,speed:0},fixtures=new Fixtures(world)
  const life=new Life(world,{quality,fixture:(x,z,r)=>fixtures.at(x,z,r)})
  fixtures.refresh(player)
  life.minutes=minutes
  life.rain=rain
  life.update(.02,player)
  return {life,player,fixtures}
}

export function sample(world,place,q,rain,minutes,seconds){
  const {life,player,fixtures}=crowd(world,place,q,rain,minutes)
  const initial=life.people.filter(n=>n.bench).length
  const metrics={site:place[2],initial,rise:0,sit:0,walk:0,clash:0,broken:0,throughBench:0,posts:0,returned:0,stalled:0}
  const runners=new Set(),open=new Set(),elders=new Set(),phone=new Set(),outfits=new Set(),stuck=new Set()
  const ticks=[]
  for(let i=0;i<30*seconds;i++){
    const t=performance.now()
    life.update(1/30,player)
    ticks.push(performance.now()-t)
    for(const n of life.people){
      if(n.scooter||n.police||n.ride||n.hp<=0||n.ragdoll)continue
      const b=n.bench
      if(n.jog&&n.speed>2)runners.add(n)
      if(n.umbrella>.92)open.add(n)
      if(n.reading)phone.add(n)
      if(n.variant>=28)elders.add(n)
      outfits.add(n.variant)
      if(b){
        if(n.lastPhase!==b.phase){
          n.lastPhase=b.phase
          if(b.phase in metrics)metrics[b.phase]++
        }
        if(life.people.some(r=>r!==n&&gap(r,n)<.52))metrics.clash++
        if(b.phase==='rest'&&(gap(n,b.o)>.42||b.o.hp<=0||!n.seated))metrics.broken++
      }else if(!n.crossing&&!n.errand&&!n.rail&&!n.ground&&!n.board){
        const o=fixtures.at(n.x,n.z,.18)
        if(o?.kind==='bench')metrics.throughBench++
        else if(o)metrics.posts++
        if(n.gesture==='walk'&&n.speed>.12){
          const start=n.startMotion??={x:n.x,z:n.z,t:life.time,extent:0}
          const d=gap(n,start)
          start.extent=Math.max(d,start.extent)
          if(life.time-start.t>5){
            if(start.extent<.7)stuck.add(n)
            else if(d<.7)metrics.returned++
            n.startMotion=null
          }
        }else n.startMotion=null
      }
    }
  }
  return {...metrics,stalled:stuck.size,seniors:elders.size,jog:runners.size,canopy:open.size,reading:phone.size,
    outfits:outfits.size,steps:ticks.length,cpu:stats(ticks)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const q=setting('q',0),rain=setting('rain',0),minutes=setting('minutes',978),seconds=setting('seconds',60)
  for(const place of places){
    const row=sample(world,place,q,rain,minutes,seconds)
    console.log(JSON.stringify(row))
    if(row.broken)process.exitCode=1
  }
}
