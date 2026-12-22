import { makeCar, drive, driveable } from './traffic.js'
import { makePerson } from './people.js'
import { angle, clamp, distance2, gap, insideCar } from './math.js'
import { animate, blankScooter, link, release } from './scooter-motion.js'
import { hardObstacle } from './scooter-map.js'
import { canEnter } from './streaming.js'
import {railSpawnBlocked} from './railway-alert.js'

function laneHeight(world,p){
  const floor=p.ground||0
  const road=world.roadDeck?.(p.x,p.z,floor,p.yaw)
  return road?.height(p.x,p.z)??world.walkSpan?.(p.x,p.z,floor)??0
}

// A private follower shares traffic curves, gap selection, right-of-way,
// speed limits and signal timing. It is never inserted as an invisible car.
// Other cars see the visible rider in life.people and yield to that person.
export function motorcycle(life,roads,p){
  const rand=life.riderRandom
  const roadways=roads.filter(a=>driveable(a.s)&&a.s.r.type!=='service'&&a.s.r.width>=5.4&&a.high-a.low>19)
  for(let i=0;roadways.length&&i<19;i++){
    const {s,low,high}=roadways[life.view.initial&&i<4?i%roadways.length:Math.floor(rand()*roadways.length)]
    const t=low+7+rand()*(high-low-14)
    const forward=(p.x-s.a.x)*s.dx+(p.z-s.a.z)*s.dz>t?1:-1
    const dir=s.r.oneway?1:rand()<.72?forward:-forward
    const proxy=makeCar({random:rand},s,t,dir,1)
    // Traffic also accounts for the tyres at either end of the rider.
    proxy.bike=true
    proxy.ground=laneHeight(life.world,proxy)
    const d=gap(proxy,p)
    if(d<(life.view.initial?16:31)||d>life.view.footEdge-3||railSpawnBlocked(life,proxy,true)||
      !canEnter(life.view,proxy,true)||hardObstacle(life,proxy.x,proxy.z,.59,proxy.ground)||
      life.cars.some(c=>insideCar(proxy,c,3.8))||
      life.people.some(n=>distance2(n,proxy)<3.05**2))continue
    const rider=makePerson({world:life.world,random:rand},s,t,dir,[2,6,10,14,18,22][Math.floor(rand()*6)])
    const model=['classic','road','enduro'][Math.floor(rand()*3)]
    const unit=blankScooter(proxy,++life.riderSerial,model)
    link(unit,rider,{walking:false})
    const sim=Object.create(life)
    sim.people=[]
    sim.hooks={fixture:life.hooks?.fixture}
    sim.random=rand
    unit.ai={proxy,sim}
    unit.speed=rider.speed=proxy.speed
    unit.footDown=0
    life.people.push(rider)
    life.scooters.push(unit)
    return true
  }
  return false
}

export function followRoad(life,s,dt){
  const {sim,proxy}=s.ai
  const n=s.rider
  sim.people.length=0
  for(const other of life.people)if(other!==n)sim.people.push(other)
  const speed=s.speed
  drive(sim,proxy,life.player,dt)
  if(proxy.parked){
    release(life,s)
    return
  }
  const rate=angle(proxy.yaw-s.yaw)/dt
  s.x=proxy.x;s.z=proxy.z;s.yaw=proxy.yaw
  s.ground=proxy.ground=laneHeight(life.world,proxy)
  s.speed=proxy.speed
  s.blinker=proxy.turn
  animate(life,s,dt,speed,clamp(rate*.34,-.43,.43))
  s.braking||=proxy.brake
}
