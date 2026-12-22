import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { Chase } from '../src/life/chase.js'
import { chaseJobs } from '../src/life/chase-jobs.js'
import { Fixtures } from '../src/destruction.js'
import { clamp, gap } from '../src/life/math.js'
import { aheadOn, roadCourse, RoadDriver } from '../src/life/road-driver.js'

// Both vehicles steer, brake, collide and receive damage through driveCar.
// The test stands in for the driver only. The horn is the standard vehicle
// interaction. NPCs, fixtures, light signals and rain are optional stressors.
export function chaseDrive(world,goal,{quality=1,rain=0,roadWater=0,traffic=true,seed,hz=30}={}) {
  const fixtures=new Fixtures(world),life=new Life(world,{quality,seed})
  life.rain=rain;life.roadWater=roadWater
  life.obstacle=(...args)=>fixtures.vehicle(...args)
  const chase=new Chase(life,goal)
  const roads=roadCourse(world,goal.mode==='escape'?[goal,...goal.route]:[goal.from,goal,...goal.route])
  const driver=new RoadDriver(roads)
  const car={...aheadOn(roads,0),variant:0,hp:100,speed:0,driven:true}
  const player={...car,car}
  life.cars.push(car)
  if(!traffic)life.refreshAt=Infinity
  const dt=1/hz
  let t=0,result=null,hornAt=0,blocked=0,stuck=0
  for(;t<190;t+=dt){
    const c=chase.car
    const d=c?gap(c,player):1e3
    let speed=chase.active?(goal.mode==='intercept'?26:21):10
    if(goal.mode==='tail'&&chase.active)speed=clamp(c.speed+.52*(d-38),0,20)
    if(goal.mode==='intercept'&&chase.active&&d<16){
      speed=clamp(c.speed+.42*(d-8.5),0,26)
      if(t>hornAt&&d<13){
        life.report('horn',player,0)
        hornAt=t+1.35
      }
    }
    if(goal.mode==='intercept'&&driver.at>roads.length-chase.course.length+chase.driver.at+8)speed=0
    fixtures.refresh(player)
    fixtures.clock=t
    driver.step(life,car,player,dt,speed,speed<.21)
    Object.assign(player,{x:car.x,z:car.z,yaw:car.yaw,speed:car.speed})
    life.cameraYaw=car.yaw
    life.update(dt,player)
    result=chase.update(dt,player)
    if(c){
      if(world.blocked(c.x,c.z,.8))blocked++
      stuck=Math.max(stuck,chase.driver.stall)
    }
    if(result)break
  }
  const metrics={result,length:Math.round(roads.length),progress:Math.round(driver.at),time:Math.ceil(t),
    stuck:Math.round(stuck*10)/10,blocked,hp:Math.round(car.hp),reason:chase.reason}
  chase.dispose()
  return metrics
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const world=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const traffic=!process.argv.includes('--empty')
  for(const quality of [0,1,2])for(const [id,goal] of Object.entries(chaseJobs)){
    const after=process.argv.includes("--after-rain")
    const run=chaseDrive(world,goal,{quality,rain:+(!after&&quality===0),roadWater:after?.78:0,traffic})
    console.log(quality,id,JSON.stringify(run))
    if(run.result!=='done'||run.blocked)process.exitCode=1
  }
}
