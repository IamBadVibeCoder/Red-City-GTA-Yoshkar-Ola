// Automated physical drive through the practice course. The controller can
// manipulate only the same steering, pedals and handbrake as a player.
// Run from the project root with node tools/geo/training-drive.mjs.
import {pathToFileURL} from 'node:url'
import {World} from '../../src/geo/index.js'
import {trackLocal,trackStart,practiceStops,practiceCones} from '../../src/geo/training.js'
import {driveCar,touchesCar} from '../../src/vehicles/handling.js'
import {Fixtures} from '../../src/destruction.js'
import {angle,gap,vehicleLength,vehicleWidth} from '../../src/life/math.js'
import data from '../../public/data/world.json' with {type:'json'}

import {stages,practicePilot} from '../course-driver.js'
const half=Math.PI*.5
function clearance(c,q){
  const u=q.x-c.x,v=q.z-c.z,ca=Math.cos(c.yaw),sa=Math.sin(c.yaw)
  const long=Math.max(0,Math.abs(u*sa-v*ca)-vehicleLength(c)/2)
  const lateral=Math.max(0,Math.abs(u*ca+v*sa)-vehicleWidth(c)/2)
  return Math.hypot(long,lateral)
}

export function driveTrack(w,{rain=0,variant=0,hz=30,trace=null}={}){
  const car={x:trackStart.x,z:trackStart.z,yaw:trackStart.yaw,variant,speed:0,hp:100,driven:true}
  const dt=1/hz
  const fixtures=new Fixtures(w),life={rain,cars:[car],people:[],obstacle:fixtures.vehicle.bind(fixtures)}
  fixtures.refresh(car)
  const nearest=practiceStops.map(()=>({d:1e6}))
  const contacts=new Set(),ends=[]
  let gapToCone=1e6,collision=0,time=0,rough=false,stuck=false
  for(const [stage,{next}] of stages.entries()){
    const state={stage,i:0}
    let elapsed=0
    while(elapsed<120){
      elapsed+=dt;time+=dt
      fixtures.clock=time
      fixtures.senseLifts(dt,life)
      const {gas,steer,handbrake:braking}=practicePilot(car,state)
      const impact=driveCar(car,{gas,steer,handbrake:braking},dt,w,life)
      collision=Math.max(collision,impact)
      if(car.rough)rough=true
      for(const [k,q] of practiceCones.entries()){
        if(Math.hypot(car.x-q.x,car.z-q.z)>6)continue
        const space=clearance(car,q)
        gapToCone=Math.min(gapToCone,space)
        if(touchesCar(car,q.x,q.z,.185))contacts.add(k)
      }
      const p=trackLocal(car.x,car.z)
      const snap={stage,at:time,yaw:angle(car.yaw-trackStart.yaw+half),speed:car.speed,...p}
      trace?.(snap)
      for(const [k,q] of practiceStops.entries()){
        if(k>next||stage>0&&k<=stages[stage-1].next)continue
        const d=gap(car,q)
        if(d<nearest[k].d)nearest[k]={d,pose:snap,angle:angle(car.yaw-q.yaw)}
      }
      if(braking&&Math.abs(car.speed)<.002){
        ends.push(snap)
        break
      }
    }
    if(elapsed>=120){stuck=true;break}
  }
  return {variant,rain,hz,time,collision,rough,stuck,contacts:[...contacts],gapToCone,nearest,ends}
}
if(process.argv[1]&&pathToFileURL(process.argv[1]).href===import.meta.url){
  const w=new World(data)
  for(const variant of [0,1,2])for(const rain of [0,1])for(const hz of [30,60]){
    const log=[]
    const run=driveTrack(w,{variant,rain,hz,trace:process.argv.includes('--trace')?p=>log.push(p):undefined})
    if(log.length)console.log(JSON.stringify({variant,rain,hz,log}))
    if(process.argv.includes('--detail'))console.log(JSON.stringify(run))
    const {time,collision,rough,stuck,contacts,gapToCone,nearest}=run
    console.log(variant,rain,hz,time.toFixed(2),collision,rough,stuck,contacts,
      gapToCone.toFixed(3),nearest.map(p=>p.d.toFixed(2)).join(' '))
    if(collision||rough||stuck||contacts.length||gapToCone<.34||
        nearest.some(p=>p.d>.31)||run.ends.length!==6)process.exitCode=1
  }
}
