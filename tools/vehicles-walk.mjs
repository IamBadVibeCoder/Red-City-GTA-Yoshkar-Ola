import {pathToFileURL} from 'node:url'
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {coffeeSteps} from '../src/geo/coffee-pier.js'
import {atCoffee} from '../src/life/coffee-walk.js'
import {stageAt,stage} from '../src/geo/landing-stage.js'
import {Life} from '../src/life/index.js'
import {gap,yawTo} from '../src/life/math.js'
import {atPier,onSlope} from '../src/life/pier.js'

export const pierPath=[
  [0,21],[0,1],[stage.spans[0],1],[stage.spans[0],-8.6],
  [stage.spans[1],-8.6],[stage.spans[1],1],[0,1],[0,21],
].map(([u,d])=>stageAt(u,d))

const {stairs,landing}=coffeeSteps
const nearCoffee=[{x:2270.6,z:-1211.4},stairs.at(0,0),stairs.at(9.15,-.25),landing.at(1.7,-1.54)]
export const coffeePath=[...nearCoffee,landing.at(5.58,-1.39),...nearCoffee.slice().reverse()]

// Use the observer's real displacement. Heading may lag on sharp turns
// and cannot predict those turns. Close passes are counted by person,
// then separately by simulation step, never rounded to a whole route.
export function walkThrough(world,path,{quality=0,speed=6.25,seed=0x121026,rain=0}={}){
  const life=new Life(world,{quality,seed})
  const p={...path[0],hp:100,yaw:yawTo(path[0],path[1]),speed:0,ground:world.floor(path[0].x,path[0].z)}
  life.rain=rain
  life.update(1/30,p)
  const touched=new Set(),near=new Set(),moved=new Set()
  let low=5,frames=0,steps=0,maxStep=0,invalid=0,unlevel=0
  const times=[],history=new Map()
  for(let leg=1;leg<path.length;leg++){
    const q=path[leg],from={x:p.x,z:p.z},n=Math.ceil(gap(from,q)/speed*30)
    p.yaw=yawTo(p,q)
    steps+=n
    for(let i=1;i<=n;i++){
      p.x=from.x+(q.x-from.x)*i/n
      p.z=from.z+(q.z-from.z)*i/n
      p.ground=world.floor(p.x,p.z)
      p.speed=speed
      const t=performance.now()
      life.update(1/30,p)
      times.push(performance.now()-t)
      let hit=false
      for(const a of life.people){
        if(a.yieldAt)moved.add(a)
        if(atPier(world,a.x,a.z)||atCoffee(world,a.x,a.z)){
          if(world.blocked(a.x,a.z,.28,a.ground)||onSlope(world,a.x,a.z))invalid++
          const at=history.get(a)
          if(at)maxStep=Math.max(maxStep,gap(at,a))
          unlevel=Math.max(unlevel,Math.abs((a.ground||0)-world.floor(a.x,a.z)))
          history.set(a,{x:a.x,z:a.z})
        }else history.delete(a)
        const d=gap(a,p)
        low=Math.min(low,d)
        if(d<1.6)near.add(a)
        if(d<.58){touched.add(a);hit=true}
      }
      if(hit)frames++
    }
  }
  times.sort((a,b)=>a-b)
  return {quality,seed,speed,steps,near:near.size,moved:moved.size,touched:touched.size,frames,
    low:+low.toFixed(3),maxStep:+maxStep.toFixed(3),invalid,unlevel:+unlevel.toFixed(3),
    median:+times[steps>>1].toFixed(3),p99:+times[Math.floor(steps*.99)].toFixed(3)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=Object.fromEntries(process.argv.slice(2).map(p=>p.replace(/^--/,'').split('=')))
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const options={quality:+(args.q??0),speed:+(args.speed??6.25),rain:+(args.rain??0)}
  const path='coffee'in args?coffeePath:'reverse'in args?pierPath.slice().reverse():pierPath
  for(let test=0;test<+(args.count??20);test++){
    const result=walkThrough(w,path,{...options,seed:0x121026+test*371})
    console.log(JSON.stringify(result))
    if(result.invalid||result.unlevel>.004)process.exitCode=1
  }
}
