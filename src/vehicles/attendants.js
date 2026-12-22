import {angle,clamp,distance2,insideCar,vehicleLength,vehicleWidth,yawTo} from '../life/math.js'
import {heavyFor} from './heavy-spec.js'

// One staffed lane per station. The other pumps still work if there
// is no attendant on duty or if the island is too narrow for a person.
export function post(point){
  const co=Math.cos(point.yaw),si=Math.sin(point.yaw)
  const x=point.side*1.829,z=.097
  return {x:point.x+co*x-si*z,z:point.z+si*x+co*z,yaw:point.yaw-point.side*Math.PI*.5}
}
export function quarter(c){
  return heavyFor(c)?-.046*vehicleLength(c):.291*vehicleLength(c)
}
export function besideCap(c,point){
  const co=Math.cos(c.yaw),si=Math.sin(c.yaw)
  const side=Math.sign((point.nozzle.x-c.x)*co+(point.nozzle.z-c.z)*si)||1
  const x=side*(vehicleWidth(c)*.5+.609),z=quarter(c)-.214
  return {x:c.x+co*x-si*z,z:c.z+si*x+co*z,yaw:c.yaw-side*Math.PI*.5,side}
}
export function safeForStaff(life,p,player,except){
  return !life.world.blocked(p.x,p.z,.356,0)&&
    !life.cars.some(c=>insideCar(p,c,.39))&&
    !life.people.some(n=>n!==except&&distance2(p,n)<.728**2)&&
    !(life.hooks?.fixture?.(p.x,p.z,.36))&&(!!player.car||distance2(p,player)>.9**2)
}
export function staffDuty(g,person){
  const {life,player,world,filling}=g
  if(!world.sites?.fuelStops?.length)return
  const range=(life.peopleRange||[92,128,155][life.quality])+14
  if(!(life.nextDuty>life.time)||life.staffJob!==filling){
    life.nextDuty=life.time+.44
    life.staffJob=filling
    for(let i=life.people.length-1;i>=0;i--){
      const n=life.people[i]
      if(!n.attendant)continue
      const {home,point}=n.attendant
      if(distance2(player,home)>range*range&&distance2(player,n)>range*range){
        life.people.splice(i,1)
        continue
      }
      n.attendant.job=null
      if(filling?.station.point===point){
        const target=besideCap(filling.car,point)
        if(n.hp>0&&!n.ragdoll&&!(n.alarm>life.time||n.down>life.time||n.call>life.time)&&
          distance2(target,n)<2.33**2&&safeForStaff(life,target,player,n)){
          n.attendant.job=filling
          n.attendant.target=target
          if(!filling.confirmed&&!g.subtitle?.ride&&!(n.nextOrder>life.time)){
            const index=(filling.key==='five'?0:2)+(n.orders||0)%2
            n.orders=(n.orders||0)+1
            filling.confirmed=life.voice(n,'refuel',index,true)
            n.nextOrder=life.time+12
          }
        }
      }
    }
    for(const door of world.sites.fuelStops){
      const point=door.fuelPump
      if(!point||distance2(player,point)>range*range||life.people.some(n=>n.attendant?.point===point))continue
      const home=post(point)
      if(!safeForStaff(life,home,player))continue
      const variant=(door.id%3)*8+((door.id>>1)&1)
      life.people.push({...person(life,variant,false),...home,roadRole:true,ground:0,walk:null,
        attendant:{home,point},pumpReach:0})
    }
  }
}

export function serveCar(life,n,player,dt,walk){
  const shift=n.attendant
  const w=shift.job
  const stop=w?shift.target:shift.home
  const dx=stop.x-n.x,dz=stop.z-n.z,dist=Math.hypot(dx,dz)
  n.rejoin=false
  const atWork=w&&w.time<w.duration-.12&&dist<.055&&Math.abs(angle(n.yaw-stop.yaw))<.09
  n.pumpReach=clamp(n.pumpReach+(atWork?dt*4.43:-dt*6.2),0,1)
  if(dist>.024){
    n.gesture='walk'
    walk(life,n,player,dt,yawTo(n,stop),Math.min(1.68,dist/dt))
    if(n.speed===0)n.gesture='idle'
    return
  }
  n.speed=0
  n.gesture='idle'
  const look=!w&&distance2(player,n)<64?clamp(angle(yawTo(n,player)-stop.yaw),-.8,.8):0
  n.yaw+=clamp(angle(stop.yaw+look-n.yaw),-dt*5.81,dt*5.81)
}
