import {angle,clamp,cos,distance2,gap,sin,yawTo} from './math.js'
import {besideRoad} from './people.js'
import {landing} from './car-access.js'
import {aisleRoute} from './aisle.js'
import {chooseTarget} from './fare-doors.js'

// The booking outlives the local population window. It owns one actual
// street actor from the first look at the kerb until the seat is occupied.
function spawn(life,q){
  const {stop,variant}=q
  const p=life.player
  if(!p||distance2(p,stop)>((life.peopleRange||155)+37)**2)return
  const u=sin(stop.yaw),v=cos(stop.yaw)
  const curb=stop.curb
  for(const away of [0,.82,1.64,-.52]){
    for(const along of [0,-.96,.96,-1.92,1.92,-3.15,3.15]){
      const x=curb.x+along*u+away*v,z=curb.z-along*v+away*u
      if(life.world.riverBank?.(x,z)<-.001||!p.car&&!p.passenger&&distance2({x,z},p)<.85**2||
         !landing(life,{x,z},.37))continue
      const n=besideRoad(life,{x,z},variant)
      Object.assign(n,{x,z,ground:life.world.walkSpan?.(x,z)||0,yaw:stop.yaw-2.37,customer:true,
        roadRole:true,nextChat:Infinity,noRide:Infinity})
      life.people.push(n)
      q.actor=n
      return n
    }
  }
  q.retry=life.time+.44
}

function release(life,n){
  if(!n)return
  n.customer=n.roadRole=false
  n.glance=0
  n.nextChat=life.time+7
  n.noRide=life.time+18
  if(!n.ride&&!n.embarked){
    n.rejoin=true
    if(n.gesture==='wave')n.gesture='idle'
  }
}

export function endCustomer(life){
  if(life.customer)release(life,life.customer.actor)
  life.customer=null
  life.customerLost=null
}

export function customerAt(life,stop,variant){
  const q=life.customer
  if(!stop&&q?.car&&q.actor.ride)return q.actor
  if(stop&&q&&q.stop.x===stop.x&&q.stop.z===stop.z&&q.variant===variant)return q.actor
  endCustomer(life)
  if(!stop?.curb||!Number.isInteger(variant))return null
  life.customer={stop,variant,actor:null,retry:0,wave:-5}
  return spawn(life,life.customer)
}

function threatened(life,n){
  if(n.hp<100||n.ragdoll||n.down>life.time||n.gesture==='down')return 'Пассажир пострадал'
  if(n.alarm>life.time||n.call>life.time||n.gesture==='flee'||
     life.shots?.until>life.time&&distance2(n,life.shots)<27**2)return 'Пассажир испугался'
}

export function watchCustomer(life,p,dt){
  const q=life.customer
  if(!q||life.customerLost)return
  const n=q.actor||(life.time>=q.retry&&spawn(life,q))
  if(!n)return
  if(n.embarked)return endCustomer(life)
  const reason=threatened(life,n)
  if(reason){
    life.customerLost=reason
    release(life,n)
    if(n.hp>0&&!n.ragdoll&&reason==='Пассажир испугался'){
      n.alarm=life.time+3
      n.threat=life.shots?.until>life.time?life.shots:n.threat||p
    }
    return
  }
  if(q.car){
    if(!n.ride)endCustomer(life)
    return
  }
  const d=distance2(n,p)
  const sees=p.car&&!p.hidden&&d<39**2
  const aim=sees?yawTo(n,p):q.stop.yaw-2.37+.39*sin(life.time*.81+n.variant)
  const turn=angle(aim-n.yaw)
  n.yaw+=clamp(turn,-dt*3.1,dt*3.1)
  n.glance=clamp(turn*.7,-.63,.63)
  if(sees&&d<28**2&&q.wave<=life.time-4.1&&Math.abs(turn)<.75)q.wave=life.time+1.6
  n.gesture=sees&&q.wave>life.time?'wave':'idle'
  n.speed=0
}

export function inviteCustomer(life,car){
  const q=life.customer
  if(!q||q.car||life.customerLost)return
  const n=q.actor||life.time>=q.retry&&spawn(life,q)
  if(!n||gap(n,car)>16)return
  const reason=threatened(life,n)
  if(reason){life.customerLost=reason;return}
  const target=chooseTarget(life,car,0,n)
  if(!target)return
  const path=aisleRoute(life,n,target.door)
  if(!path)return
  let length=0,last=n
  for(const node of [...path,target.door]){length+=gap(last,node);last=node}
  if(length>21)return
  q.car=car
  n.roadRole=false
  n.gesture='idle'
  n.glance=n.avoidUntil=0
  return {n,target,path,hold:clamp(2+length/2.95,2.4,7)}
}
