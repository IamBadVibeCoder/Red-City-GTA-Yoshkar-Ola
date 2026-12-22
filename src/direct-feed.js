import stage from './render/direct-feed.json' with {type:'json'}
import {angle,clamp,cos,gap,insideCar,sin,yawTo} from './life/math.js'
import {besideRoad,walk} from './life/people.js'
import {transitDoors} from './life/transit-doors.js'

// Local metre offsets exported by tools/molod.py from DirectFeed.umap.
const point=([x,,z])=>({x:x+stage.at[0],z:z+stage.at[1]})
export const feedMarks=Object.fromEntries(Object.entries(stage.marks).map(([id,q])=>[id,point(q)]))
const m=feedMarks
const cases=Object.values(stage.cases).map(([x,z,angle])=>({
  ...point([x,0,z]),kind:'equipment',angle,
}))
const route=[m.corner,m.across,m.shelter,m.stairs]
export function insideCoach(bus,right,along){
  return {
    x:bus.x+cos(bus.yaw)*right+sin(bus.yaw)*along,
    z:bus.z+sin(bus.yaw)*right-cos(bus.yaw)*along,
  }
}

function makeCast(g,bus){
  const list=[]
  const lift=transitDoors(bus)
  for(const [index,variant] of [0,5,2].entries()){
    const lead=!index
    const along=lead?0:lift[index-1],right=lead?0:index===1?.54:.187
    const pos=lead?m.radio:insideCoach(bus,right,along)
    const n=Object.assign(besideRoad(g.life,pos,variant),pos,{
      appearance:lead?'Грач':undefined,yaw:lead?yawTo(pos,m.threshold):bus.yaw+Math.PI*.5,
      ground:lead?0:.561,inCar:!lead,evacuating:true,roadRole:true,noRide:Infinity,nextChat:Infinity,
    })
    g.life.people.push(n)
    list.push({n,index,along,right,delay:[0,1.31,2.38][index],at:0,stall:0})
  }
  return list
}

function clearActor(n,life){
  n.evacuating=n.roadRole=n.inCar=n.speaking=false
  n.nextChat=life.time+21
  n.noRide=life.time+28
  n.rejoin=true
  n.glance=0
  if(n.hp>0)n.gesture='idle'
}

// The bus is part of the encounter and uses normal damage, wheel, glass
// and collision code. It never appears on a public route or journey board.
export function setFeed(g){
  const id=g.campaign?.goal?.id||g.campaign?.dialogue?.id
  const story=!g.free&&!g.wedding&&id?.startsWith('d52-')
  const old=g.directFeed
  if(!old&&!story)return
  const range=gap(m.bus,g.player)
  const {life,fixtures}=g
  if(old&&(!life.cars.includes(old.bus)||range>life.carRange+35)){
    const index=life.cars.indexOf(old.bus)
    if(index>=0)life.cars.splice(index,1)
    for(const {n} of old.actors)if(n.evacuating)clearActor(n,life)
    g.directFeed=null
    fixtures.setPieces=null
    fixtures.focus=null
  }
  if(g.directFeed||!story||range>life.carRange+18)return
  const bus={...m.bus,yaw:stage.heading,variant:4,bus:true,shortBus:true,production:true,
    routeNumber:'ЗАКАЗ',color:0x903932,parked:true,uncrewed:true,speed:0,hp:100,doorsOpen:false}
  if(insideCar(g.player,bus,.41)||life.cars.some(c=>insideCar(c,bus,1.6)))return
  const before=id==='d52-g1'||id==='d52-g2'||id.startsWith('d52-live')
  const actors=before?makeCast(g,bus):[]
  life.cars.push(bus)
  g.directFeed={bus,actors}
  fixtures.setPieces=cases
  fixtures.focus=null
  fixtures.refresh(g.player)
}

function enterStreet(g,o,bus,dt){
  const {n,along,right}=o
  const next=Math.min(1.91,right+dt*1.394)
  const pos=insideCoach(bus,next,along)
  // Hold on the step if somebody blocks the pavement.
  if(next>1.246&&(gap(pos,g.player)<.66||g.life.people.some(a=>a!==n&&a.hp>0&&gap(pos,a)<.72)||
    g.enemies.some(a=>a.hp>0&&gap(pos,a)<.73)||g.life.cars.some(c=>c!==bus&&insideCar(pos,c,.36)))){
    n.speed=0
    return
  }
  o.right=next
  n.ground=.561-.256*clamp((next-.835)/.34,0,1)-.305*clamp((next-1.255)/.502,0,1)
  Object.assign(n,pos,{speed:1.394,gesture:'walk'})
  if(next>=1.91)n.inCar=false
}

function hurry(g,o,dt){
  const {n}=o,goal=route[o.at]
  const d=gap(n,goal)
  if(d<(o.at===0?1.06:1.28)||o.stall>1.4){
    o.at++
    o.stall=0
    if(o.at>=route.length){
      n.speed=0
      clearActor(n,g.life)
      return
    }
  }
  const next=route[o.at],yaw=yawTo(n,next)
  const diff=angle(yaw-n.yaw)
  n.glance=clamp(diff*.5,-.4,.4)
  n.gesture='flee'
  if(Math.abs(diff)>1.21){
    n.yaw+=clamp(diff,-dt*7,dt*7)
    n.speed=0
    return
  }
  const speed=clamp(n.speed+dt*7.6,1.07,[3.79,3.54,3.19][o.index])
  const before=gap(n,next)
  const moved=walk(g.life,n,g.player,dt,yaw,speed)
  if(!moved)n.speed=0
  if(!moved||gap(n,next)>before-.09*dt)o.stall+=dt
  else o.stall=Math.max(0,o.stall-.58*dt)
}

export function departFeed(g,dt){
  const scene=g.directFeed
  if(!scene?.actors.length)return
  const {bus,actors}=scene
  if(!scene.start&&(g.combat||bus.hp<100||actors.some(o=>o.n.hp<100)||
      g.goal?.id==='d52-g3'))scene.start=g.t
  const elapsed=g.t-scene.start
  bus.doorsOpen=!!scene.start&&elapsed>.16&&(elapsed<5||actors.some(o=>o.n.inCar&&o.n.hp))
  for(const o of actors){
    const {n}=o
    if(!n.evacuating)continue
    if(n.hp<=0||n.ragdoll){clearActor(n,g.life);continue}
    const d=g.dialogue
    if(!o.index){
      n.speaking=d?.speaker==='Грач'
      n.speechClip=n.speaking?d.voice:null
    }
    if(!scene.start||elapsed<o.delay){
      n.gesture=o.index?'idle':d?'call':gap(n,g.player)<18?'wave':'idle'
      if(!o.index){
        const aim=d?m.threshold:g.player
        n.yaw+=clamp(angle(yawTo(n,aim)-n.yaw),-dt*2,dt*2)
      }
    }else if(n.inCar)enterStreet(g,o,bus,dt)
    else hurry(g,o,dt)
  }
}

export function liveLens(game,camera,elapsed,fov,direction){
  const key=game.dialogue?.shot,shot=stage.shots[key]
  if(!shot||!game.directFeed)return false
  const p=point(shot.eye)
  camera.position.set(p.x,shot.eye[1],p.z)
  direction.fromArray(shot.dir)
  camera.position.addScaledVector(direction,Math.min(elapsed,4)*(key==='liveWide'?.52:key==='liveTable'?.052:.111))
  camera.fov=fov(shot.fov)
  camera.lookAt(direction.add(camera.position))
  return true
}
