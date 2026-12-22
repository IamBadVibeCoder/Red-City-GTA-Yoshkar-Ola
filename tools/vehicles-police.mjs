import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { World,contains } from '../src/geo/index.js'
import { Life } from '../src/life/index.js'
import { Fixtures } from '../src/destruction.js'
import { places } from '../src/story/shifts/places.js'
import { aheadOn, roadCourse, RoadDriver } from '../src/life/road-driver.js'
import { gap, clamp, yawTo, angle } from '../src/life/math.js'
import { canEnter, makeView, ahead } from '../src/life/streaming.js'
import { hurtCar } from '../src/vehicles/damage.js'

const point=k=>{const [x,z]=typeof k==='string'?places[k].car:k;return {x,z}}
const jobs=[
  ['brick', [1,2], ['brick','leb','hill','terminal','east']],
  ['chiga', [1], ['chiga','fabric','depot2','tower']],
  ['tower', [1,2], ['tower','kuy','molod','north']],
  ['vara', [1,2], ['vara','uraeva','repair','brick']],
  ['city', [3,4,5], ['east','terminal','hill','leb','oak']],
  ['avenue', [3,4,5], ['brick','leb','hill','terminal','east']],
  ['district', [3,4,5], ['tower','kuy','molod','north']],
  ['outskirts', [3,4,5], [[-9622,-584],[-11098,-563],[-13600,-531]]],
  ['country', [3,4,5], [[9269,-5879],[10487,-6975],[11550,-8077],[14640,-10277]]],
  ['trunk', [3,4,5], [[-2413,10839],[-2326,9945],[-2247,9134],[-1750,7030]]],
]

export function testRoutes(){
  return jobs.flatMap(([label,stars,anchors])=>stars.map(heat=>({label,heat,anchors:anchors.map(point)})))
}

// Experimental route choice, operated on the same road graph as the GPS.
// If a roadblock is announced, a player can escape by taking a turn and
// breaking line of sight. Reject paths that pass through the roadblock or
// turn immediately around. Keep the vehicle where it is while replanning.
function detour(world,car,blocks,short) {
  const ux=Math.sin(car.yaw),uz=-Math.cos(car.yaw)
  const options=[]
  for(const s of world.near(car.x,car.z,490,'segments')){
    if(!s.r.drive||s.len<6||s.r.width<4.2||s.r.type==='service')continue
    const x=(s.a.x+s.b.x)*.5,z=(s.a.z+s.b.z)*.5
    const ahead=ux*(x-car.x)+uz*(z-car.z)
    const across=Math.abs(ux*(z-car.z)-uz*(x-car.x))
    if(ahead<15||ahead>310||across<138||across>453)continue
    const score=Math.abs(ahead-(short?104:213))+Math.abs(across-347)-s.r.width*.8
    options.push({x,z,score})
  }
  options.sort((a,b)=>a.score-b.score)
  let best=null,score=Infinity
  for(const q of options.slice(0,20)){
    const course=roadCourse(world,[car,q])
    if(!course||course.length>700||course.length<185)continue
    const diff=Math.abs(angle(yawTo(car,aheadOn(course,15))-car.yaw))
    if(diff>.43)continue
    let blocked=false
    for(const c of blocks){
      for(const l of course.links){
        const x=c.x-l.a.x,z=c.z-l.a.z,d=clamp(x*l.ux+z*l.uz,0,l.len)
        if((x-d*l.ux)**2+(z-d*l.uz)**2<45**2){blocked=true;break}
      }
    }
    if(blocked)continue
    const cost=diff*110+q.score*.05+course.length*.07
    if(cost<score){score=cost;best=course}
  }
  return best
}

// The runtime samples wall depth roughly every four metres before
// advancing the car. A segment count can change at the very first
// rendered pose. For a flagged arrival retain the raw count and verify
// seven parallel rays across the full width against the same building.
function occlusion(world,p,c,d){
  const u=(c.x-p.x)/d,v=(c.z-p.z)/d
  let previous=null
  for(let i=8;i<d-8;i+=.2){
    const x=p.x+u*i,z=p.z+v*i
    for(const b of world.layers.buildings.at(x,z)){
      if(!(b.h>4.5)||b.openShelter||!contains(x,z,b))continue
      let inside=true
      for(let j=-3;j<=3&&inside;j++)inside=contains(x-v*j,z+u*j,b)
      if(!inside)continue
      if(previous?.b===b&&i-previous.i<.21)return b.id
      previous={b,i}
    }
  }
  return null
}

// Sample fleet behaviour independently of the pursuit controller.
// Count abrupt stops once, even when two cars stay nose to tail.
function auditCrews(log,life,dt){
  const patrols=life.cars.filter(c=>c.siren&&!c.blockade&&!c.parked&&c.hp>0)
  const {prev,metrics}=log
  for(let i=0;i<patrols.length;i++){
    const c=patrols[i],old=prev.get(c)
    if(old&&life.time-old.at<dt*1.1){
      if(old.speed>6&&c.speed<.25)metrics.stops++
      if(c.speed<-.11&&old.speed>=-.11)metrics.reverse++
      if(c.speed>.8&&Math.abs(angle(c.yaw-old.yaw))>dt*2.18)metrics.spin++
      if(gap(c,old)>Math.max(Math.abs(old.speed),Math.abs(c.speed))*dt+.01){
        // A direct impact is allowed to push an NPC up to .65 m in
        // handling.strike. Measure that impulse separately from AI movement.
        if(life.player.car?.hitCar===c)metrics.pushed++
        else metrics.jumps++
      }
    }
    prev.set(c,{x:c.x,z:c.z,yaw:c.yaw,speed:c.speed,at:life.time})
    if(c.flankSide)metrics.escort+=dt
    if(c.corridor)metrics.corridor+=dt
    if(c.stalled>.26)metrics.stalls+=dt
    if(c.speed>1)metrics.rolling+=dt
    for(let j=0;j<i;j++){
      const n=patrols[j],d=gap(n,c)
      if(d<6.2)metrics.bunched+=dt
      if(d<5.4&&Math.cos(n.yaw-c.yaw)<-.77)metrics.opposed+=dt
    }
  }
}

export function simulate(world,trip,{quality=1,rain=0,traffic=true,seed=0x121026,hz=30,debug=false,metrics=false,top,evade=false}={}){
  let road=roadCourse(world,trip.anchors)
  if(!road)throw Error('Missing road for '+trip.label)
  let driver=new RoadDriver(road)
  const car={...aheadOn(road,0),variant:0,hp:100,speed:0,driven:true,owned:true,cab:true}
  const p={...car,car,hp:100}
  const log=metrics?{prev:new WeakMap(),metrics:{stops:0,reverse:0,spin:0,jumps:0,pushed:0,stalls:0,rolling:0,bunched:0,opposed:0,escort:0,corridor:0}}:null
  let shots=0
  const life=new Life(world,{quality,seed,damage:amount=>p.hp-=amount,policeShot:()=>shots++})
  const fixtures=new Fixtures(world,(o,dir,vehicle)=>{
    if(vehicle&&o.kind!=='glass')hurtCar(vehicle,o.x,o.z,3,'impact')
    if(vehicle&&vehicle!==p.car)return
    if(!o.hp)life.report('hit',o,1)
  })
  life.hooks.fixture=(x,z,r)=>fixtures.at(x,z,r)
  fixtures.refresh(p)
  life.rain=rain
  life.obstacle=(...args)=>fixtures.vehicle(...args)
  life.cameraYaw=car.yaw
  life.cars.push(car)
  if(!traffic)life.refreshAt=Infinity
  life.update(1/hz,p)
  life.report('mission',p,trip.heat,true)
  const dt=1/hz,crew=new Set(life.cars),oncoming=new Set(),blocks=new Set()
  const modes=new Set(),pairs=new Set()
  let maxCrew=0,formation=0,offscreen=0,occluded=0
  const rural=['trunk','outskirts','country'].includes(trip.label)
  const speed=top||(rural?36:28)
  let t=0,maxHeat=trip.heat,patrols=0,contact=0,blocked=0,front=0,result='timeout',maxStall=0,impact=0,reacquired=0
  let next=0,nextPlan=0,reroutes=0,metres=0
  for(;t<115;t+=dt){
    fixtures.refresh(p)
    fixtures.clock=t
    if(evade&&t>=nextPlan){
      const roadblocks=life.cars.filter(c=>c.blockade&&gap(c,p)<350&&Math.cos(yawTo(car,c)-car.yaw)>.6)
      const short=roadblocks.length>0
      if(short||road.length-driver.at<131){
        const choice=detour(world,car,roadblocks,short)
        if(choice){
          road=choice
          driver=new RoadDriver(road)
          reroutes++
        }
        nextPlan=t+(choice?5:1.75)
      }
    }
    const hit=driver.step(life,car,p,dt,speed)
    metres+=Math.abs(car.speed)*dt
    impact=Math.max(impact,hit)
    if(hit>3.5){
      if(hit>10)p.hp-=Math.min(42,(hit-10)*1.6)
      const other=car.hitCar
      if(other)life.report('hit',other,other.police?2:1,!!other.police)
    }
    if(car.fire)p.hp-=12*dt
    Object.assign(p,{x:car.x,z:car.z,yaw:car.yaw,speed:car.speed})
    life.cameraYaw=car.yaw
    const search=life.search
    life.update(dt,p)
    if(log)auditCrews(log,life,dt)
    if(search&&life.seen)reacquired++
    if(life.cordon?.cars.length>1)pairs.add(life.cordon)
    let feet=0,guard=false
    for(const n of life.people)if(n.police&&n.hp>0){
      feet++
      if(n.watching)guard=true
      if(n.patrol?.blockade&&gap(n,p)>220)offscreen+=dt
    }
    maxCrew=Math.max(maxCrew,feet)
    if(guard)formation+=dt
    if(life.seen)contact+=dt
    maxHeat=Math.max(maxHeat,life.wanted)
    maxStall=Math.max(maxStall,driver.stall)
    if(world.blocked(p.x,p.z,.8))blocked++
    let count=0
    for(const c of life.cars){
      if(c.police&&c.hp>0)count++
      if(c.blockade)blocks.add(c)
      if(c.plan?.aim)modes.add(c.plan.aim.mode)
      if(!crew.has(c)){
        crew.add(c)
        if(c.police){
          const view=makeView(life,p,false)
          const d=gap(p,c)
          if(!canEnter(view,c)){
            if(debug)console.log('arrival',{t,range:d,depth:ahead(view,c),speed:p.speed})
            if(d<=view.road&&ahead(view,c)>.145*d-8){
              const wall=occlusion(world,p,c,d)
              front++
              if(wall!=null)occluded++
              if(debug)console.log({wall})
            }
          }
        }
      }
      if(!c.police&&gap(p,c)<27&&Math.cos(p.yaw-c.yaw)<-.72&&c.speed>1)oncoming.add(c)
    }
    patrols=Math.max(count,patrols)
    if(debug&&t>=next){
      const cars=life.cars.filter(c=>c!==car&&gap(p,c)<15).map(c=>[
        c.unit||c.variant,Math.round(c.x-p.x),Math.round(c.z-p.z),c.yaw.toFixed(1),Math.round(c.speed),
      ])
      const officers=life.people.filter(n=>n.police).map(n=>[n.unit,n.gesture,Math.round(gap(n,p))])
      console.log(Math.round(t),Math.round(driver.at),Math.round(car.x),Math.round(car.z),car.yaw.toFixed(1),
        Math.round(car.speed),life.wanted,life.search.toFixed(1),life.seen,Math.round(car.hp),Math.round(life.arrest*100),JSON.stringify( officers),JSON.stringify(cars))
      next+=2
    }
    if(!life.wanted){result='clear';break}
    if(life.arrest===1){result='arrest';break}
    if(car.hp<=0||p.hp<=0){result='wreck';break}
    if(driver.stall>25){result='jam';break}
    if(driver.at>road.length-5){result='finish';break}
  }
  if(log)for(const k in log.metrics)log.metrics[k]=+log.metrics[k].toFixed(2)
  return {fleet:log?.metrics,label:trip.label,stars:trip.heat,quality,rain,traffic,result,t:Math.round(t),m:Math.round(metres),reroutes,
    hp:Math.round(clamp(car.hp,0,100)),maxHeat,patrols,shots,blocks:blocks.size,contact:Math.round(contact),
    maxCrew,occluded,visible:front-occluded,pairs:pairs.size,modes:[...modes],formation:+formation.toFixed(2),offscreen:+offscreen.toFixed(2),
    reacquired,front,blocked,opposite:oncoming.size,impact:Math.round(impact),stuck:Math.round(maxStall)}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const args=Object.fromEntries(process.argv.slice(2).map(p=>p.replace(/^--/,'').split('=')))
  const w=new World(JSON.parse(readFileSync(new URL('../public/data/world.json',import.meta.url))))
  const options={seed:+(args.seed??0x121026),quality:+(args.quality??1),rain:+(args.rain??0),traffic:!('empty'in args),debug:'debug'in args,metrics:'metrics'in args,evade:'evade'in args,
    top:+args.speed||undefined,seed:+args.seed||undefined}
  for(const trip of testRoutes()){
    if('high'in args&&trip.heat<4)continue
    if(args.label&&args.label!==trip.label||args.stars&&+args.stars!==trip.heat)continue
    const output=simulate(w,trip,options)
    console.log(JSON.stringify(output))
    if(output.visible||output.blocked)process.exitCode=1
  }
}
