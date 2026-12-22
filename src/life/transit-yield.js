import {canFit,collision,redDistance,fixedPost} from './road-space.js'
import {streetBodies,sin,cos,abs,min,max,insideCar,reserved,distance2} from './math.js'

// A long bus can become wedged between a queue and a driver waiting to
// turn. Ask the vehicle immediately blocking its swept path for room.
// If necessary relay that request along a short line of stationary cars.
// This only chooses a manoeuvre. Traffic.moveCar still checks every frame.
const curves=[0,.114,-.114,.206,-.206]
const step=.305
const parallel=[...curves,.021,-.021,.046,-.046]
const long=Array.from({length:31},(_,i)=>(i+1)*step)
const straight=long.slice(0,18)
const curved=[.004,.03,.126,...straight]
function eligible(c,life){
  return c.route&&!c.transit&&!c.parked&&!c.chase&&!c.pullOff&&!c.uncrewed&&c.hp>0&&
    !reserved(c)&&!c.siren&&!(life.wanted&&c.police)&&!c.manoeuvre&&abs(c.speed)<.74
}

function freeCount(c,path,other){
  for(let i=0;i<path.length;i++){
    const p=path[i]
    if(collision(c,p,p.yaw,other))return i
  }
  return path.length
}

function clearNose(life,c,n,dir=1){
  if(n.scooter?.ai&&!n.scooter.ai.proxy&&n.speed<.18){
    n.scooter.ai.request={car:c,until:life.time+1.6}
    return
  }
  if(n.scooter||n.board||n.ride||n.friend||n.police||n.roadRole||n.rail||n.interview||n.ground>.46||
      n.call>life.time||n.evadeUntil>life.time||n.alarm>life.time||!n.walk)return
  const side=(n.x-c.x)*cos(c.yaw)+(n.z-c.z)*sin(c.yaw)
  const across=dir>0?1.39:Math.PI-1.39
  n.evade=c.yaw+(side>0?across:-across)
  n.evadeUntil=life.time+.453
  n.avoidUntil=0
}

// Predict the same shallow S-curve followed by drive(). A driver who is
// waiting at a red signal may back up, but may not push past the stop line.
function findMove(ctx,c,parent,path,first,depth){
  const {life,player,seen,vehicles}=ctx
  if(depth>5||seen.size>=6||seen.has(c)||!eligible(c,life))return false
  seen.add(c)
  const neighbours=vehicles.filter(n=>n!==c&&distance2(c,n)<17**2)
  const nearby=streetBodies(life).filter(n=>!n.scooter?.ai?.proxy&&n.hp>0&&n.gesture!=='down'&&distance2(n,c)<10**2)
  const red=redDistance(life,c)
  const alignment=cos(c.yaw-parent.yaw)
  const along=(c.x-parent.x)*sin(c.yaw)-(c.z-parent.z)*cos(c.yaw)
  const preferred=along<-.03?-1:1
  // On a bend the back of a trolley can swing into a parallel car.
  // Its driver needs either a very shallow turn out, or enough space
  // to continue straight until the rear axle clears the entire bus.
  const side=(c.x-parent.x)*cos(parent.yaw)+(c.z-parent.z)*sin(parent.yaw)
  const flank=parent.transit&&first<2&&alignment>.955&&abs(side)>(c.bike?1.23:1.65)
  const requests=[]
  let score=.01,best=null
  for(const dir of [preferred,-preferred]){
    for(const turn of flank?parallel:curves){
      if(c.route.freight&&abs(turn)>.15)continue
      const p={x:c.x,z:c.z,yaw:c.yaw,variant:c.variant,model:c.model,bike:c.bike}
      // Check the first centimetres of the arc too. At a tight corner
      // two bumpers may touch briefly before a 30 cm sample clears.
      let traveled=0
      for(const d of turn?curved:flank&&dir>0?long:straight){
        if(dir>0&&d>red||dir<0&&d>(c.bike?1.83:4.57))break
        const ds=d-traveled
        traveled=d
        p.yaw+=(d>step*8?-1:1)*turn*ds
        p.x+=sin(p.yaw)*dir*ds
        p.z-=cos(p.yaw)*dir*ds
        const occupied=neighbours.find(n=>collision(c,p,p.yaw,n))
        if(occupied){
          if(!turn&&d<=2.6&&!seen.has(occupied)&&occupied!==parent&&eligible(occupied,life))
            requests.push({occupied,dir})
          break
        }
        if(!player.hidden&&!player.car&&!player.passenger&&insideCar(player,p,.43))break
        const person=nearby.find(n=>insideCar(n,p,.353))
        if(person){
          // A stopped car may need to back up for a bus. Someone
          // caught at either bumper steps out of the shunting path.
          if(d<=step*4&&!turn)clearNose(life,c,person,dir)
          break
        }
        if(!canFit(life.world,c,p,p.yaw)||fixedPost(life,c,p,dir))break
        const gain=freeCount(parent,path,p)-first
        if(gain<1||d<(flank?.3:.67))continue
        const value=gain-(dir!==preferred?.38:0)-(dir<0?.21:0)-abs(turn)*1.13-abs(d-3.1)*.056
        if(value<=score)continue
        score=value
        best={dir,turn,length:d,distance:0,relief:true}
      }
    }
  }
  if(best){
    c.manoeuvre=best
    c.brake=false
    c.yieldUntil=life.time+2.7
    return true
  }
  for(const {occupied,dir} of requests){
    // A motorcycle can sit between the bus tail and a second lane. The
    // only way out may be forwards, even if reversing would be shorter.
    if(dir!==preferred&&alignment>.81&&!c.bike&&!occupied.bike)continue
    const ux=sin(c.yaw)*dir,uz=-cos(c.yaw)*dir
    const route=straight.map(d=>({x:c.x+ux*d,z:c.z+uz*d,yaw:c.yaw}))
    if(findMove(ctx,occupied,c,route,freeCount(c,route,occupied),depth+1))return true
  }
  return false
}

export function relayYield(life,bus,player,path){
  const vehicles=life.cars.slice()
  for(const n of life.people)if(n.scooter?.ai?.proxy)vehicles.push(n.scooter.ai.proxy)
  const ctx={life,player,vehicles,seen:new Set()}
  const candidates=[]
  for(const car of vehicles){
    if(car===bus||distance2(car,bus)>24**2||!eligible(car,life))continue
    const first=freeCount(bus,path,car)
    if(first<path.length)candidates.push({first,car})
  }
  candidates.sort((a,b)=>a.first-b.first)
  for(const {car,first} of candidates){
    if(findMove(ctx,car,bus,path,first,0))return true
  }
  for(const n of streetBodies(life)){
    if(n.hp>0&&n.gesture!=='down'&&insideCar(n,bus,.57))clearNose(life,bus,n)
  }
  return false
}
