import {abs,min,max,clamp,sin,cos,distance2,vehicleWidth,vehicleLength} from './math.js'
import {trainSize,linkAt,nearest,cabPose,stationRoute} from './railway.js'
import {railOpen} from './rail-schedule.js'
import {throughRoute} from './railway-line.js'
import {updateRailSignals} from './railway-alert.js'
export {trainSize,trainExits,railPoint,stationRoute} from './railway.js'

const halfWidth=trainSize.width*.5,halfLength=trainSize.length*.5
const halfSpan=trainSize.spacing*.5

function position(t){
  const {coaches,route,at,dir}=t
  for(let i=0;i<2;i++){
    const c=coaches[i],sign=i===0?1:-1
    cabPose(route,c,at+sign*halfSpan,sign)
    c.front=dir===sign
    c.doors=t.doors
    c.doorSide=(t.doorSide||1)*c.side
    c.speed=t.speed*sign*dir
    c.brake=t.brake
  }
  const f=coaches[dir===1?0:1]
  t.yaw=f.yaw
  t.ground=(coaches[0].ground+coaches[1].ground)*.5
  t.x=(coaches[0].x+coaches[1].x)*.5
  t.z=(coaches[0].z+coaches[1].z)*.5
}

function service(route){
  const stage=route.through?1:0
  const train={
    route,at:route.stops[stage]-(route.through?940:151),speed:12.4,dir:1,stage,doors:0,hold:0,
    announced:false,available:false,brake:false,cycle:0,checkStart:true,
    station:route.stations[stage],doorSide:route.stations[stage].side,
    manual:false,throttle:0,braking:0,command:0,
    riders:[],view:{},
    coaches:[1,-1].map(side=>({model:'regional',side,doors:0})),
  }
  position(train)
  return train
}

export function createTrains(world){
  return [stationRoute(world),throughRoute(world)].filter(Boolean).map(service)
}

export function touchesTrain(life,x,z,r=.32,ground=0){
  if(!life?.trains?.length)return false
  for(const train of life.trains){
    if(abs(train.x-x)>25+r||abs(train.z-z)>25+r)continue
    for(const c of train.coaches){
      const dx=x-c.x,dz=z-c.z
      const base=(c.ground||0)+(dx*c.ux+dz*c.uz)*Math.tan(c.pitch||0)
      if(ground>=base+trainSize.height||ground+1.93<=base)continue
      // The short coupling gap is impassable even to a crouching actor.
      if(abs(dx*c.ux+dz*c.uz)<halfSpan+r&&abs(dz*c.ux-dx*c.uz)<halfWidth+r)return true
    }
  }
  return false
}

// Project each chassis on all four rectangle axes. Return a contact
// normal and the nearest point of the train for local vehicle damage.
export function trainImpact(life,car,pose=car,yaw=car.yaw){
  if(!life?.trains?.length)return null
  for(const t of life.trains){
    if(distance2(pose,t)>32**2)continue
    for(const c of t.coaches){
      const dx=pose.x-c.x,dz=pose.z-c.z
      const x=dz*c.ux-dx*c.uz,z=dx*c.ux+dz*c.uz
      const base=(c.ground||0)+z*Math.tan(c.pitch||0)
      const floor=pose.ground??car.ground??life.world?.walkSpan?.(pose.x,pose.z)??0
      const height=car.transit||car.variant===4?3.66:car.model?3.31:car.variant===2?2.54:1.99
      if(floor>=base+trainSize.height||floor+height<=base)continue
      const l=vehicleLength(car)*.5,w=vehicleWidth(car)*.5
      const ux=sin(yaw),uz=-cos(yaw)
      const a=abs(ux*c.ux+uz*c.uz),b=abs(uz*c.ux-ux*c.uz)
      const across=halfWidth+w*a+l*b-abs(x)
      const along=halfLength+w*b+l*a-abs(z)
      if(across<=0||along<=0||abs(dx*ux+dz*uz)>=l+halfLength*a+halfWidth*b||
        abs(dz*ux-dx*uz)>=w+halfLength*b+halfWidth*a)continue
      const u=clamp(x,-halfWidth,halfWidth),v=clamp(z,-halfLength,halfLength)
      const s=across<along?(x>0?1:-1):0,h=s?0:z>0?1:-1
      return {train:t,x:c.x-u*c.uz+v*c.ux,z:c.z+u*c.ux+v*c.uz,
        normal:{x:-s*c.uz+h*c.ux,z:s*c.ux+h*c.uz}}
    }
  }
  return null
}

function sound(life,t,reason){
  if(distance2(life.player,t)<227**2)life.hooks.trainHorn?.(t,reason)
}

function stageTrain(t,stage){
  const {route}=t
  t.stage=stage
  t.station=route.through?route.stations[stage]:stage%2?null:route.stations[0]
  if(t.station)t.doorSide=t.station.side
}

function nextStage(t){
  const {route,at,dir}=t
  if(!route.through)return dir===1?(at<route.station-.01?0:1):(at>route.station+.01?2:3)
  for(let k=dir>0?0:route.stops.length-1;k>=0&&k<route.stops.length;k+=dir){
    if((route.stops[k]-at)*dir>.01)return k
  }
  return dir>0?route.stops.length-1:0
}
function selectTarget(t){
  if(t.at<=t.route.east+.008)t.dir=1
  if(t.at>=t.route.west-.008)t.dir=-1
  stageTrain(t,nextStage(t))
  t.announced=t.departing=t.available=false
}

function localStation(t){
  for(const s of t.route.stations)if(abs(t.at-s.at)<19)return s
  return null
}

// For both ends of a consist the only movement coordinate is arc
// length. No steering input, pedestrian push or tyre solver moves it.
export function claimTrain(t){
  if(t.manual)return false
  t.sleeping=t.commitment=false
  t.manual=true
  t.manualDoor=false
  t.checkStart=t.available=false
  t.throttle=t.braking=t.command=t.hold=t.pause=0
  t.station=localStation(t)
  t.brake=!t.speed
  return true
}
export function trainControl(t,keys={}){
  if(!t?.manual)return false
  const intent=Number.isFinite(keys.gas)?clamp(keys.gas,-1,1):0
  t.command=keys.handbrake?-2:intent
  return true
}
export function reverseTrain(t){
  if(!t?.manual||t.speed>.025||t.doors>.001||t.manualDoor)return false
  t.speed=t.command=t.throttle=t.braking=0
  t.dir*=-1
  t.restricted=t.end=false
  t.brake=true
  position(t)
  return true
}
export function releaseTrain(t){
  if(!t?.manual)return false
  t.manual=false
  t.manualDoor=false
  t.command=t.throttle=t.braking=0
  const stop=localStation(t)
  if(stop&&abs(stop.at-t.at)<.04&&t.speed<.05){
    stageTrain(t,t.route.through?stop.index:t.dir>0?0:2)
    t.speed=0;t.hold=9.6;t.pause=12;t.available=true;t.cycle++
  }else{
    selectTarget(t)
    t.doors=t.hold=0
  }
  position(t)
  return true
}
export function restoreTrain(t,data){
  if(!data||!Number.isFinite(data.at)||data.at<t.route.east-.001||data.at>t.route.west+.001||
      ![1,-1].includes(data.dir))return false
  const read=(key,high)=>Number.isFinite(data[key])?clamp(data[key],0,high):0
  t.sleeping=t.commitment=false
  t.at=clamp(data.at,t.route.east,t.route.west)
  t.speed=read('speed',32)
  t.dir=data.dir
  t.manual=!!data.manual
  t.manualDoor=false
  t.cycle=Math.floor(read('cycle',1e7))
  t.departing=!!data.departing
  t.announced=!!data.announced
  t.brake=!!data.brake
  t.throttle=t.braking=t.command=0
  t.checkStart=t.available=false
  t.hold=t.pause=t.doors=0
  if(t.manual){
    t.station=localStation(t)
    if(t.station)t.doorSide=t.station.side
  }else{
    const stage=data.stage,goal=t.route.stops[stage]
    if(Number.isInteger(stage)&&Number.isFinite(goal)&&(goal-t.at)*t.dir>=-.001){
      stageTrain(t,stage)
      if(abs(goal-t.at)<.001&&!t.speed){
        t.pause=read('pause',60)
        t.hold=min(t.pause,read('hold',60))
        t.available=!!(t.hold&&t.station)
      }
    }else selectTarget(t)
  }
  if(!t.speed&&(t.manual||t.available))t.doors=read('doors',1)
  position(t)
  return true
}

// Used only after a station wait with a time cut. Validate the arriving
// consist against persistent vehicles and the hero before moving it.
export function dispatchTrain(life,t,station,dir=1,aboard=false){
  if(!t||t.manual||((life.player.passenger===t)!==aboard)||!t.route.stations.includes(station))return false
  const {route}=t
  dir=dir===-1?-1:1
  if(route.through){
    if(station.index===0)dir=-1
    if(station.index===route.stations.length-1)dir=1
  }
  const preview=service(route),scene={trains:[preview]}
  for(const offset of [146,211,274,329,88]){
    const at=station.at-dir*offset
    if(at<route.east||at>route.west)continue
    preview.at=at
    position(preview)
    const p=life.player
    if(!aboard&&touchesTrain(scene,p.x,p.z,.8,p.ground)||life.cars.some(c=>trainImpact(scene,c))||
        life.people.some(n=>touchesTrain(scene,n.x,n.z,.55,n.ground)))continue
    Object.assign(t,{at,dir,speed:13.12,doors:0,announced:false,departing:false,
      pause:0,hold:0,available:false,brake:false,checkStart:false,sleeping:false,commitment:true})
    stageTrain(t,route.through?station.index:dir===1?0:2)
    position(t)
    updateRailSignals(life,0)
    return true
  }
  return false
}

function manualStep(t,free,dt){
  const {route}=t
  const remaining=max(0,t.dir===1?route.west-t.at:t.at-route.east)
  const opening=t.manualDoor&&t.speed<.025
  t.doors=clamp(t.doors+(opening?1:-1)*dt*1.12,0,1)
  if(opening)t.command=0
  const gas=max(0,t.command),braking=max(0,-t.command)
  const limit=route.through?29.17:16.67
  const safety=min(limit,Math.sqrt(2.42*remaining),Math.sqrt(3.43*max(0,free-1.08)))
  const stop=t.command===-2||t.speed>safety+.003
  const want=stop?1:braking
  t.braking+=clamp(want-t.braking,-dt*2.15,dt*4.85)
  if(stop||braking||t.doors)t.throttle=0
  else t.throttle+=clamp(gas-t.throttle,-dt*3.1,dt*1.79)
  const resist=.033+t.speed*t.speed*.000101
  const accel=t.throttle*(1.206-.015*t.speed)-resist-t.braking*(stop?2.54:1.55)
  const speed=t.doors?0:max(0,min(max(t.speed-dt*2.71,safety),t.speed+accel*dt))
  const d=min((speed+t.speed)*.5*dt,remaining,max(0,free-.61))
  t.at=clamp(t.at+t.dir*d,route.east,route.west)
  t.end=remaining-d<.005
  if(t.end)t.at=t.dir===1?route.west:route.east
  t.speed=t.end||free-d<=.611||speed<.025&&!gas?0:speed
  t.brake=stop||t.braking>.04||!t.speed
  t.restricted=free<Infinity&&safety<limit&&free<remaining
  t.station=localStation(t)
  if(t.station&&!opening)t.doorSide=t.station.side
  position(t)
}

// Only objects ahead of the leading cab require braking. If a car or
// pedestrian enters from the side the solid-body test is still applied.
function clearance(life,t,player,active){
  const front=t.coaches[t.dir===1?0:1]
  // Include a margin around the braking envelope for the curvature and
  // both ends of a road vehicle. Find the window once, not once per body.
  const path=t.route,reach=path.through?324:86
  const lo=linkAt(path,t.at+(t.dir>0?-30:-reach-80))
  const hi=linkAt(path,t.at+(t.dir>0?reach+80:30))
  let free=Infinity
  function approach(q,car,npc){
    if(distance2(q,front)>reach*reach)return
    const layer=t.route.height?.(q.x,q.z)||0
    const height=(q.ground||0)-layer
    if(height>=trainSize.height||height<(car?-3.96:-2.06))return
    const pose=t.view
    const along=nearest(path,q,pose,lo,hi)
    const d=(along-t.at)*t.dir-halfSpan-halfLength
    if(d< -7)return
    const side=pose.side*t.dir
    const a=car?abs(sin(q.yaw)*pose.ux-cos(q.yaw)*pose.uz):0
    const b=car?abs(sin(q.yaw)*pose.uz+cos(q.yaw)*pose.ux):0
    const l=car?vehicleLength(q)*.5:.34,w=car?vehicleWidth(q)*.5:.34
    const radius=car?w*a+l*b:.34
    if(abs(side)>halfWidth+radius+.37)return
    const gap=d-(car?l*a+w*b:.34)
    if(gap< -1.2)return
    free=min(free,gap)
    if(npc&&gap<max(7,t.speed*2.7)&&q.hp>0){
      q.evade=front.yaw+(side>=0?Math.PI/2:-Math.PI/2)
      q.evadeUntil=life.time+.77
    }
  }
  if(active){
    if(!player.car&&!player.hidden&&!player.passenger)approach(player,false,false)
    for(const n of life.people)if(n.hp>0)approach(n,false,true)
  }
  for(const c of life.cars)if(active||c.owned)approach(c,true,false)
  return free
}

export function updateTrains(life,player,dt){
  updateRailSignals(life,dt)
  for(const t of life.trains){
    const {route}=t
    const aboard=player.passenger===t||player.rail?.train===t||life.player?.passenger===t
    const late=!t.manual&&!aboard&&!t.commitment&&!railOpen(life,t)
    if(t.sleeping){
      if(late)continue
      t.sleeping=false
      selectTarget(t)
    }
    if(t.checkStart){
      // A load on the rails can coincide with the initial train position.
      // Choose the far siding before creating any visible vehicle.
      t.checkStart=false
      const scene={trains:[t]}
      if(late){
        // A newly streamed night starts at a halt, never frozen on a
        // road crossing. During play an approaching train finishes its
        // current leg before parking. No jumps with a player on board.
        t.at=route.east
        t.speed=0
        t.sleeping=t.brake=true
        position(t)
        if(touchesTrain(scene,player.x,player.z,3,player.ground)||life.cars.some(c=>trainImpact(scene,c))){
          t.at=route.west
          position(t)
        }
        continue
      }
      if(touchesTrain(scene,player.x,player.z,3,player.ground)||life.cars.some(c=>trainImpact(scene,c))){
        t.at=route.east
        t.speed=0
        position(t)
      }
    }
    const onPlatform=!!t.station&&!t.manual&&!late
    if(t.hold>0){
      t.hold=max(0,t.hold-dt)
      const opening=onPlatform&&t.hold>3.9&&t.hold<t.pause-1.42
      t.doors=clamp(t.doors+(opening?1:-1)*dt*.945,0,1)
      if(onPlatform&&t.hold<2.1&&!t.departing){
        sound(life,t,'depart')
        t.departing=true
      }
      if(t.hold===0){
        t.commitment=false
        if(late){t.available=false;t.sleeping=true}
        else selectTarget(t)
      }
      if(t.hold===0||t.coaches[0].doors!==t.doors)position(t)
      continue
    }
    const remaining=abs(route.stops[t.stage]-t.at)
    const active=distance2(t,player)<354**2
    if(onPlatform&&!t.announced&&remaining<118){
      sound(life,t,'approach')
      t.announced=true
    }
    // Owned cars are persistent. A driver can park one on a remote
    // stretch of the line and walk away while the train remains active.
    const free=clearance(life,t,player,active)
    if(free<max(8,t.speed*3.32)&&life.time>(t.hornAt||0)){
      sound(life,t,'alert')
      t.hornAt=life.time+9.35
    }
    if(t.manual){
      manualStep(t,free,dt)
      continue
    }
    const cap=min(route.through?26.39:13.45,Math.sqrt(1.71*remaining),Math.sqrt(2.84*max(0,free-1.24)))
    t.brake=cap<t.speed
    t.speed=max(0,t.speed+clamp(cap-t.speed,-dt*(free<62?1.66:1.04),dt*.738))
    const distance=min(t.speed*dt,remaining,max(0,free-.61))
    if(distance<t.speed*dt-.001)t.speed=0
    t.at+=distance*t.dir
    if(remaining-distance<.008){
      t.at=route.stops[t.stage]
      t.speed=0
      t.brake=true
      t.pause=t.hold=route.through?(t.stage===2?28:18):onPlatform?(t.stage===0?32:38):23
      t.available=onPlatform
      if(late){t.sleeping=true;t.hold=0}
      if(onPlatform)t.cycle++
    }
    position(t)
  }
}
