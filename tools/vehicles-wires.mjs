// Sweep both roof collectors over every trolley route using the same
// terrain spans as the renderer. Report geometric error in metres.
import {readFileSync} from 'node:fs'
import {World} from '../src/geo/index.js'
import {Life} from '../src/life/index.js'
import {transitLines,wireAnchor,stepTransit} from '../src/life/transit.js'
import {deckLocal,roadPose} from '../src/vehicles/deck.js'
import {collectorTip} from '../src/vehicles/collectors.js'

const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
const driving=process.argv.includes('--drive')
const step=Number(process.argv[2]?.startsWith('--')?1.2:process.argv[2]||1.2),moving=driving||process.argv.includes('--moving')
if(!Number.isFinite(step)||step<.05)throw Error('Use a positive sample distance in metres')
const round=n=>+n.toFixed(5)
const summary=values=>{
  values.sort((a,b)=>a-b)
  return [0,.5,.95,.99,1].map(p=>round(values[Math.round((values.length-1)*p)]))
}
function *samples(line){
  if(!driving){
    for(let at=0;at<line.length;at+=step)
      yield {...wireAnchor(world,line,at),line,at,speed:9}
    return
  }
  const life=new Life(world,{quality:0})
  const p=life.player={x:0,z:0,yaw:0,hidden:true}
  const car={...wireAnchor(world,line,0),line,at:0,variant:4,transit:true,routeNumber:line.ref,
    next:line.stops.find(s=>s.at>.01),riders:[],nextLook:0,speed:0,offset:1.55,hp:100,hold:0,stuck:0}
  life.cars=[car]
  let travelled=0
  for(let i=0;travelled<line.length;i++){
    const at=car.at
    life.time+=1/30
    stepTransit(life,car,p,1/30)
    if(i>line.length*30||car.stuck>42)throw Error('Route appears blocked at '+line.ref+' '+car.at)
    if(at!==car.at)travelled+=(car.at-at+line.length)%line.length
    if(car.speed||car.stuck<.21)yield car
  }
}
for(const line of transitLines){
  const before=[],after=[],length=[],stride=[]
  let missing=0,old,negative=0,worst=0,sliding=0
  const tips=[{},{}]
  for(const c of samples(line)){
    roadPose(world,c)
    const at=c.at
    const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
    const pair=[]
    for(const side of [-1,1]){
      const pivot={x:side*.264,y:3.22,z:-.58}
      const q=collectorTip(world,c,side,pivot,tips[side>0?1:0],driving?1/30:moving?step/c.speed:0)
      if(q.pending)sliding++
      if(!Number.isFinite(q.score)){missing++;continue}
      const current=Math.hypot(q.x-pivot.x,q.y-pivot.y,q.z-pivot.z)
      const error=Math.abs(current-6.644)
      const jump=Math.hypot(q.x-side*.338,q.z-5.71)
      const end=deckLocal({x:q.x,y:q.y,z:q.z},c)
      const head={x:c.x+end.x*v-end.z*u,z:c.z+end.x*u+end.z*v}
      const previous=old?.[pair.length]
      if(previous){
        const d=Math.hypot(head.x-previous.x,head.z-previous.z)
        const offset=Math.hypot(c.x-previous.cx,c.z-previous.cz)
        if(driving||offset<step*1.35)stride.push(d)
      }
      pair.push({...head,cx:c.x,cz:c.z})
      before.push(jump)
      after.push(Math.abs(end.y+.034+.015+(c.ground||0)-5.394-q.rise))
      length.push(error)
      if(error>worst){
        worst=error
        if(process.argv.includes('--detail')&&worst>.24)console.error(JSON.stringify({line:line.ref,at,x:c.x,z:c.z,side,error,q:{x:q.x,z:q.z,score:q.score,pending:q.pending}}))
      }
    }
    if(pair.length===2&&(pair[1].x-pair[0].x)*v+(pair[1].z-pair[0].z)*u<0)negative++
    old=pair
  }
  console.log(JSON.stringify({line:line.ref,samples:length.length,missing,negative,sliding,offset:summary(before),altitudeError:summary(after),
    rodError:summary(length),travel:summary(stride)}))
}
