// People already walking together in a square may stop and take a
// picture. Reuse the conversation reservation so that a cyclist, driver,
// passenger or shopper is never recruited midway through a task.
import scenes from '../photo-spots.json' with {type:'json'}
import contest from '../postcard-spots.json' with {type:'json'}
import {abs,angle,clamp,cos,distance2,gap,insideCar,min,sin,streetBodies,yawTo} from './math.js'

// Centres of buildings or large attractions. The actual photo location
// depends on the pair, the path and the view towards the landmark.
const views=[
  [5205.1,-2295.6,67],  // water tower, Semyonovka
  [-5161.15,165.6,63],  // church, Medvedevo
  [98.8,245.5,73],      // Shketan theatre
  [765.4,-87.7,66],     // Russian drama theatre
  [29.55,112,65],       // opera house
  [1166.79,161.43,58],  // Spasskaya tower
  [784.95,16.25,69],    // clock tower
  [1136.2,-335.8,68],   // puppet theatre
  [1007,-370,64],       // twelve apostles
  [884.5,118.4,61],     // cathedral
  [-179.2,250.7,65],    // gallery
  [27.4,-187.75,72],    // observation wheel
].map(([x,z,r])=>({x,z,r}))
const reserved=[...Object.values(scenes),...Object.values(contest).flatMap(q=>[q.spot,q])]
const inWay=p=>reserved.some(q=>distance2(p,q)<12**2)
const spoken=[2.04,1.848,1.416]
const answer=[2.592,1.776,2.472]
const free=n=>n.walk&&!n.walk.segment.r.drive&&!n.shopping&&!n.strolling&&!n.interview&&
  !n.jog&&!n.ground&&!n.ragdoll&&!n.bench&&!n.handsUp&&!n.hello&&!n.speaking&&!n.friend&&
  !n.appearance&&!n.waiting&&!n.scooter&&!n.ride&&!n.reading&&!n.customer&&!n.role

function open(life,q){
  const w=life.world
  if(w.blocked(q.x,q.z,.428)||w.floor?.(q.x,q.z)||w.wet(q.x,q.z)||life.hooks.fixture?.(q.x,q.z,.47))return false
  const road=w.nearest(q.x,q.z,14)
  return !(road&&road.d<road.s.r.width*.5+1.14)
}

function landmark(world,n){
  let selected,dist=Infinity
  for(const a of views){
    const d=distance2(n,a)
    if(d>dist||d<a.r*a.r*.065||d>a.r*a.r)continue
    selected=a
    dist=d
  }
  if(!selected)return
  const d=Math.sqrt(dist)
  for(let t=3/d;t<.7;t+=2.4/d){
    const x=n.x+(selected.x-n.x)*t,z=n.z+(selected.z-n.z)*t
    if(world.solid?.(x,1.52+4.6*t,z))return
  }
  return selected
}

function position(life,man,woman,place){
  const towards=yawTo(man,place)
  const before=angle(yawTo(man,woman)-towards)
  if(abs(before)>1.77)return
  const yaw=towards+clamp(.24*before,-.173,.173)
  const x=man.x+3.33*sin(yaw),z=man.z-3.33*cos(yaw)
  const q={x,z}
  if(inWay(q)||distance2(q,life.player)<2.06**2||!open(life,q))return
  if(streetBodies(life).some(n=>n!==woman&&distance2(q,n)<1.07**2)||life.cars.some(c=>insideCar(q,c,.94)))return
  const length=gap(woman,q)
  for(let t=.31/length;t<1;t+=.51/length){
    const p={x:woman.x+(x-woman.x)*t,z:woman.z+(z-woman.z)*t}
    if(distance2(p,man)<.92**2||distance2(p,life.player)<1.18**2||!open(life,p))return
  }
  for(const t of [.29,.54,.79]){
    const p={x:man.x+(x-man.x)*t,z:man.z+(z-man.z)*t}
    if(!open(life,p))return
  }
  return q
}

export function invitePhoto(life,man,woman,player,index){
  if(life.time<life.nextPhoto||life.rain>.11||life.wanted||player.hidden||player.armed||
      !life.world.sites||!free(man)||!free(woman)||distance2(man,player)>78**2||
      life.hooks.busy?.())return false
  const minutes=(life.minutes??900)%1440
  if(minutes<408||minutes>1169)return false
  const place=landmark(life.world,man)
  if(!place||inWay(man)||inWay(woman)||!open(life,man))return false
  const q=position(life,man,woman,place)
  if(!q)return false
  const i=index%3
  const audible=distance2(woman,player)<18**2&&distance2(man,player)<20**2&&life.voice(woman,'photoPose',i)
  const start=life.time,reply=spoken[i]+.318
  const photo={q,reply,done:reply+answer[i],place,origin:{x:man.x,z:man.z}}
  man.chat=woman.chat={man,woman,index:i,start,photo,until:start+10.6,audible}
  life.nextConversation=start+(audible?14:4.83)
  life.nextPhoto=start+73
  return true
}

function inFront(a,b,p){
  const x=b.x-a.x,z=b.z-a.z,u=p.x-a.x,v=p.z-a.z,t=(u*x+v*z)/(x*x+z*z)
  return t>.09&&t<.869&&abs(v*x-u*z)<2.27
}
function disturbed(life,m,w){
  if(inFront(m,w,life.player))return true
  return streetBodies(life).some(p=>p!==m&&p!==w&&p.hp>0&&inFront(m,w,p))
}
function turn(n,yaw,dt){
  n.yaw+=clamp(angle(yaw-n.yaw),-dt*4.43,dt*4.43)
}

export function posePhoto(life,n,player,dt,walk){
  const talk=n.chat,{man:m,woman:w,start,photo:f}=talk
  const now=life.time-start,male=n===m
  if(life.rain>.2||m.waitForCar||w.waitForCar||player.armed||distance2(m,f.origin)>.73**2||
      life.hooks.busy?.()||distance2(w,f.q)>5.82**2)return false
  n.speed=0
  n.gesture='idle'
  if(male){
    if(now>=f.reply&&!talk.answered){
      talk.answered=true
      if(talk.audible&&distance2(player,m)<21**2)life.voice(m,'photoPose',talk.index,true)
    }
    turn(m,yawTo(m,w),dt)
    if(now>=f.reply&&now<f.done)n.gesture='chat'
    if(now>=f.reply+.17&&!f.shooting){
      f.shooting=true
      m.viewUntil=talk.until
    }
    if(f.shutter==null&&now>=f.done-.11&&w.snapshot>.95&&m.cameraLift>.95&&!disturbed(life,m,w)){
      f.shutter=now
      m.viewUntil=life.time+1.28
      talk.until=life.time+2.34
    }
  }else if(now<1.09){
    turn(w,yawTo(w,m),dt)
    w.gesture='chat'
  }else if(gap(w,f.q)>.14){
    if(now>6.8||f.ready)return false
    w.gesture='walk'
    walk(life,w,player,dt,yawTo(w,f.q),min(1.47,gap(w,f.q)/dt))
  }else{
    const yaw=yawTo(w,m),stance=talk.index===2?.296:-.234
    turn(w,yaw+stance,dt)
    if(abs(angle(w.yaw-yaw-stance))<.055)f.ready=true
    const hold=f.shutter==null||now<f.shutter+1.06
    w.snapshot=clamp((w.snapshot||0)+dt*(f.ready&&hold?2.16:-3.67),0,1)
    w.glance=clamp(angle(yaw-w.yaw),-.48,.48)
    w.headPitch=-.043*w.snapshot
  }
  return true
}
export function stopPhoto(n){
  n.viewUntil=n.cameraLift=n.snapshot=n.glance=n.headPitch=0
  n.reading=false
  n.rejoin=true
}
