import {World,dist} from '../src/geo/index.js'
import {Run} from '../src/run.js'
import {Campaign} from '../src/story/driver.js'
import {touchesCar} from '../src/vehicles/index.js'
import {vehicleWidth} from '../src/life/math.js'
import {tickFight} from '../src/combat.js'
import data from '../public/data/world.json' with {type:'json'}
const world=new World(data),story=new Campaign()
while(story.goal?.id!=='d28-g4'&&!story.done){
  if(story.goal)story.complete()
  else story.next(story.dialogue.choice?0:undefined)
}
const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
g.load(false,{story:{campaign:story.snapshot(),location:story.goal}})
const p=g.player,q=g.goal
g.cameraYaw=.21
g.step(1/30,{})
const initial={...g.enemies[0]}
const results=[]
let skips=0
for(const site of [[q.x,q.z],[-2869.5,346.3]])for(const vehicle of [
  {variant:0,cab:true},{variant:1},{variant:2},{variant:4,bus:true,shortBus:true,routeNumber:'K'}]){
  for(let i=0;i<16;i++)for(const side of [-1,1]){
    const yaw=.73+i*Math.PI/8,car={x:site[0],z:site[1],...vehicle,hp:100,yaw,speed:0,parked:true}
    const u=Math.cos(yaw),v=Math.sin(yaw)
    const at=(x,z)=>({x:car.x+u*x-v*z,z:car.z+u*z+v*x})
    const dest=at(side*(vehicleWidth(car)*.5+.293),-.472)
    const start=at(-4.3*side,.7)
    if([dest,start].some(({x,z})=>world.blocked(x,z,.352,0)||g.fixtures.at(x,z,.36))){
      skips++
      continue
    }
    const n={...initial,...start,next:.6,speed:0,flank:side}
    g.enemies=[n]
    g.life.cars=[car]
    Object.assign(p,dest,{hp:100})
    g.t=0;g.safeUntil=0;g.nextPlan=0
    const dt=1/30
    let routed=false,hits=0,stuck=0
    const timings=[]
    for(let frame=0;frame<300&&p.hp===100;frame++){
      g.t+=dt
      const t=performance.now()
      tickFight(g,dt)
      if(n.detour)routed=true
      timings.push(performance.now()-t)
      if(touchesCar(car,n.x,n.z,.269))hits++
      if(!n.speed)stuck++
    }
    const result={site,vehicle:car.variant,side,i,hits,routed,stuck,hp:p.hp,t:+g.t.toFixed(2),d:+dist(n,p).toFixed(2),
      slowest:Math.max(...timings),end:[n.x,n.z]}
    results.push(result)
    if(result.hp===100||hits)console.log(JSON.stringify(result))
  }
}
const times=results.map(a=>a.slowest).sort((a,b)=>a-b)
console.log('tests',results.length,'skipped',skips,'reached',results.filter(a=>a.hp<100).length,
  'collision',results.filter(a=>a.hits).length,'routed',results.filter(a=>a.routed).length,'peak95',times[Math.floor(times.length*.95)],'max',times.at(-1))

// A taxi came to a stop between the two wedding guests and the player.
// These coordinates are a recorded failure from a continuous touch run.
const testCar={x:-2868.324746573641,z:347.497087116451,yaw:11.905919666540477,variant:0,cab:true,hp:64.98,speed:0,parked:true}
const others=[{x:-2867.687103201577,z:346.39703644729786,yaw:-2.446305566917943,variant:6},
  {x:-2867.0882820383235,z:347.07119571725104,yaw:-2.0756704046738386,variant:4}]
Object.assign(p,{x:-2869.2429476291713,z:348.26196770391164,yaw:13.261657701031023,hp:100})
g.enemies=others.map((a,i)=>({...initial,...a,next:.683,speed:0,flank:i?1:-1}))
g.life.cars=[testCar]
g.t=0;g.nextPlan=0
for(let i=0;i<300;i++){
  g.t+=1/30
  tickFight(g,1/30)
  if(g.enemies.some(n=>touchesCar(testCar,n.x,n.z,.269)))throw Error('Taxi collision')
  if(p.hp<100)break
}
console.log('d28-g4 recorded',g.t.toFixed(2),p.hp,g.enemies.map(n=>[n.x,n.z]))
if(p.hp===100||results.some(a=>a.hp===100||a.hits))process.exitCode=1
