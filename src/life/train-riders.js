import {abs,gap,distance2,insideCar,clear,yawTo} from './math.js'
import {makePerson,person} from './people.js'
import {touchesTrain} from './trains.js'

// The four doors face the station. Passengers can approach one only
// from this platform, never from another platform across a live track.
const concourse=s=>!s.railWalk&&s.r.type==='footway'&&!s.r.walkbridge
const side=(p,d,along=0)=>({x:p.x+p.dx*d-p.dz*along,z:p.z+p.dz*d+p.dx*along})
const capacities=[17,26,34]
function passenger(life,t,door,point,variant){
  const regional=t.route.through
  const pavement=life.world.nearest(point.x,point.z,regional?6:12,
    regional?s=>s.railWalk&&s.perron===t.station.index:concourse)
  if(!pavement&&!regional)return null
  const p=pavement?makePerson(life,pavement.s,pavement.t,variant%2?1:-1,variant):
    {...person(life,variant,false),walk:null}
  Object.assign(p,point,{ground:door.ground||0,yaw:yawTo(point,door)})
  return p
}

// On island platforms, move along the platform, not across the next
// track. At short halts steer walkers inwards from the platform ends.
function inland(life,t,door,queue){
  const s=t.station
  if(!t.route.through){
    if(queue){
      const i=s.platforms.indexOf(door)
      return side(door,3.8+life.random()*1.23,(i%2?1:-1)*(2.06+life.random()*3))
    }
    return side(door,3.44+life.random()*.91,(life.random()-.5)*5.8)
  }
  const sign=(s.z-door.z)*door.dx-(s.x-door.x)*door.dz
  const length=(Math.abs(sign)<5&&s.length>49?-1:1)*(sign>0?1:-1)
  const spot=side(door,.5+life.random()*.246,length*((queue?2.16:3.26)+life.random()*1.85))
  const path=life.world.nearest(spot.x,spot.z,2.25,v=>v.railWalk&&v.perron===s.index)
  return path?{x:path.x,z:path.z,ground:s.ground}:spot
}

export function stationTravellers(life,player,safe,count){
  for(const train of life.trains){
    const station=train.station
    if(!station||train.manual||train.sleeping||life.wanted||train.available||abs(train.at-station.at)>359)continue
    const doors=station.platforms
    if(distance2(player,doors[1])>104**2)continue
    for(const n of [0,2,1]){
      if(life.people.length>=count||life.people.some(p=>p.rail?.waiting&&p.rail.door===doors[n]))continue
      const door=doors[n]
      const spot=inland(life,train,door,true)
      if(distance2(spot,player)<4.5**2||!safe(spot)||!clear(life.world,spot,door,.34))continue
      const p=passenger(life,train,door,spot,Math.floor(life.random()*24))
      if(!p)continue
      p.rail={train,door,station,cycle:train.cycle+1,waiting:true,delay:5.7+n*1.93,until:life.time+79}
      p.nextChat=life.time+8
      life.people.push(p)
    }
  }
}
// A selected train is about to appear after a time cut. Add a visible
// queue even at remote halts where no town segment is streaming nearby.
export function waitAtRail(life,t){
  if(!t.route.through||!life.player)return
  const safe=p=>!life.world.blocked(p.x,p.z,.395,p.ground||0)&&
    !touchesTrain(life,p.x,p.z,.47,p.ground)&&!life.hooks.fixture?.(p.x,p.z,.35)&&
    !life.cars.some(c=>insideCar(p,c,.53))&&!life.people.some(n=>gap(p,n)<1.07)
  stationTravellers(life,life.player,safe,capacities[life.quality]+2)
}

function receive(life,t,door){
  if(life.people.length>=capacities[life.quality]+3||gap(life.player,door)<1.33||
    life.world.blocked(door.x,door.z,.4)||life.cars.some(c=>insideCar(door,c,.53))||
    touchesTrain(life,door.x,door.z,.324,door.ground)||life.hooks.fixture?.(door.x,door.z,.32)||
    life.people.some(p=>gap(p,door)<1.12))return
  const i=t.riders.findIndex(r=>r.coach===door.coach)
  const rider=t.riders[i<0?0:i]
  const p=passenger(life,t,door,{x:door.x,z:door.z},rider?.variant??Math.floor(life.random()*24))
  if(!p)return
  const aim=inland(life,t,door,false)
  p.hp=rider?.hp??100
  p.yaw=yawTo(p,aim)
  p.noRide=life.time+79
  p.nextChat=life.time+8
  p.rail={train:t,door,station:t.station,cycle:t.cycle,aim,until:life.time+7.61}
  if(rider)t.riders.splice(i<0?0:i,1)
  life.people.push(p)
}

function findTraveller(life,t,door){
  let best=12,p=null
  for(const n of life.people){
    if(n.rail?.door===door&&n.rail.waiting)return
    if(n.hp<=0||n.police||n.ground>.4||n.rail||n.board||n.ride||n.friend||n.strolling||
      n.waiting||n.crossing||n.errand||n.chat||n.noRide>life.time||n.rest>life.time||
      n.alarm>life.time||n.call>life.time||n.gesture==='down')continue
    const d=gap(n,door)
    const away=(n.x-door.x)*door.dx+(n.z-door.z)*door.dz
    if(t.route.through&&n.walk?.segment?.perron!==t.station.index)continue
    if(away<(t.route.through?.12:1.6)||d>best||!clear(life.world,n,door,.36))continue
    best=d;p=n
  }
  if(p)p.rail={train:t,door,station:t.station,cycle:t.cycle,waiting:true,delay:5.17,until:life.time+14}
}

export function exchangeRiders(life,player){
  if(life.wanted)return
  for(const t of life.trains){
    if(!t.station||t.manual||!t.available||t.hold<6||t.doors<.94||distance2(t,player)>96**2)continue
    if(t.exchange!==t.cycle){
      t.exchange=t.cycle
      t.leaving=0
    }
    const age=t.pause-t.hold
    if(t.leaving>=3||age<2.61+t.leaving*1.32)continue
    const n=[0,3,2][t.leaving++]
    receive(life,t,t.station.platforms[n])
    if(t.leaving===3)findTraveller(life,t,t.station.platforms[3])
  }
}
