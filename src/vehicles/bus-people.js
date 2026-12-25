import {shadePassenger} from '../render/window-light.js'
import {busAttention} from './attention.js'
import * as T from 'three'
import {Batch} from '../render/mesh.js'
import {placeSeated,reactSeated,restHands} from '../render/seated.js'
import {solveLimb} from '../render/people.js'
import {busModel,transitLength,transitPilot} from '../life/transit-doors.js'
import {driverVariant} from '../life/transit-grab.js'
import {ridersState,riderArrival} from '../life/bus-riders.js'
import catalog from './bus-catalog.js'
import {specFor} from './handling.js'

const layouts=new Map(),steering=new Map()
const clip=t=>Math.max(0,Math.min(1,t))
const mix=(a,b,t)=>a+(b-a)*t
const smooth=t=>t*t*(3-2*t)
const axis=new T.Vector3(0,1,0),target=new T.Vector3(),hand=new T.Quaternion(),rotation=new T.Euler()
const screen=new T.Matrix4(),frustum=new T.Frustum(),bounds=new T.Box3()
const dress=[0x243b52,0x68434c,0x343b3c,0x784c35,0x56372e,0x876b41,0x223342,0x284038]

// Seat backs are in the Blender transport files. Reserve the vestibules
// for people walking, even if an old folding seat is present by the door.
export function busLayout(car){
  const key=busModel(car)||'trolley'
  if(layouts.has(key))return layouts.get(key)
  const l=transitLength(car)*.5
  const trolley=key==='trolley',compact=key==='vector'
  const small=catalog[key]?.rows
  const floor=small?catalog[key].floor:trolley?.765:compact?.74:.577
  const pilot=transitPilot(car)
  const wheel=[pilot.x,pilot.y+.351,pilot.z-.388,.225,-.819,0]
  const seats=[],rails=[]
  const add=(side,z)=>seats.push({
    x:side*(trolley?.931:.841),y:trolley?1.192:1.147,z,floor,
    scale:.981,legroom:trolley?.357:.388,
  })
  if(trolley){
    const rows=[-3.88,-1.941,-.67,1.12,2.902,4.168]
    for(const z of rows){
      add(-1,z)
      if(z!==-3.88&&z!==-.67&&z!==4.168)add(1,z)
      rails.push({x:-.537,z})
    }
  }else if(small){
    for(const [x,z] of small)seats.push({x,y:1.126,z,floor:.664,scale:.971,legroom:.351})
    rails.push({x:-.429,z:key==='midCab'?-.099:key==='stepCab'?.048:-.184})
  }else{
    const {doors}=catalog[key]
    if(compact)add(1,-2.36)
    for(let i=0;i<13;i++){
      const z=-l+2.274+.892*i
      if(z>=l-.467)break
      add(-1,z-.177)
      if(!doors.some(([at,d])=>Math.abs(z-at)<.43+d/2))add(1,z-.177)
      if(i%2===0)rails.push({x:-.506,z})
    }
  }
  // Wheel housings from vehicles-bus.py and vehicles-shuttle.py. In
  // a coach the cover reaches the seat, so turn the adjacent riders
  // slightly towards the aisle. In a shuttle the low covers are steps.
  const {span,wheel:radius}=trolley?specFor(car):catalog[key]
  for(const seat of seats){
    const axle=Math.abs(Math.abs(seat.z-seat.legroom)-span*.5)
    if(small){
      if(axle<.51){
        seat.floor=.767
        if(axle>.34)seat.footrest=true
      }else seat.footrest=true
    }else if(axle<radius+.185){
      const side=Math.sign(seat.x)
      seat.x=side*.738
      seat.yaw=side*.588
      seat.legroom=.46
    }
  }
  // Alternate sides of the aisle while filling the front rows. This also
  // keeps passengers in sight when the camera is facing the route display.
  for(const s of [-1,1]){
    let count=0
    for(const seat of seats)if(Math.sign(seat.x)===s)seat.order=count++*2+(s>0?1:0)
  }
  seats.sort((a,b)=>a.order-b.order)
  const rail=rails.find(p=>p.z>-l+2.473)||rails[0]
  const hero={x:rail.x+.341,y:floor+.013,z:rail.z+.287,rail}
  const plan={key,seats,pilot,wheel,hero,floor,compact:compact||!!small}
  layouts.set(key,plan)
  return plan
}

function equipment(layout){
  if(steering.has(layout.key))return steering.get(layout.key)
  const rim=new Batch(),room=new Batch()
  const [x,y,z,r,tilt]=layout.wheel
  const p=(a,rad,k)=>[Math.cos(a)*rad,Math.sin(a)*rad,k]
  for(let i=0;i<28;i++){
    const a=2*Math.PI*i/28,d=a+Math.PI/14
    for(let j=0;j<6;j++){
      const h=j*Math.PI/3,u=h+Math.PI/3
      const ring=(q,t)=>p(q,r+.021*Math.cos(t),.021*Math.sin(t))
      rim.quad(j===1?0x42454a:0x141819,ring(a,h),ring(d,h),ring(d,u),ring(a,u))
    }
  }
  for(const a of [0,Math.PI,Math.PI*1.5]){
    rim.quad(0x282e33,p(a-.16,.045,0),p(a+.16,.045,0),p(a+.087,r,0),p(a-.087,r,0))
    rim.quad(0x667380,p(a-.08,.048,.002),p(a+.08,.048,.002),p(a+.043,r*.904,.002),p(a-.043,r*.904,.002))
  }
  rim.box(0x1d242a,0,0,0,.142,.118,.053)
  rim.box(0x819097,0,0,.029,.056,.031,.009)
  room.box(0x1f292f,x,y-.176,z-.098,.096,.313,.16)
  room.box(0x2d3539,x,y-.341,z-.133,.329,.096,.238)
  room.box(0x283237,x,y-.373,z-.03,.46,.068,.578)
  room.box(0x102335,x,y-.464,z+.341,.512,.11,.44)
  if(layout.key!=='trolley'){
    const {x,z}=layout.hero.rail
    room.cylinder(0xdea63c,x,layout.floor,z,.02,catalog[layout.key].top-layout.floor,.02,10)
  }
  // Each pair of low-floor shuttle seats has a short footboard.
  // This shares the steering/rail batch and stays out of the doorway.
  for(const seat of layout.seats)if(seat.footrest){
    room.box(0x282e33,seat.x,seat.floor-.03,seat.z-.359,.42,.056,.254)
    room.box(0x343b40,seat.x,seat.floor-.104,seat.z-.248,.37,.179,.035)
  }
  if(layout.key==='vector'){
    // Only the two-door compact model needs this extra seat. The
    // single-door cabins have the full seat set in the Blender mesh.
    const z=-2.36
    room.box(0x203747,.841,1.254,z+.188,.553,.526,.086)
    room.box(0x255587,.841,1.247,z+.139,.456,.471,.026)
    room.box(0x254872,.841,1.025,z,.549,.081,.423)
    room.box(0x2c333b,.841,.861,z,.069,.294,.131)
    room.box(0xeaaf4a,.841,1.543,z+.181,.423,.04,.055)
  }
  const pair={rim:rim.geometry(),room:room.geometry(),x,y,z,tilt}
  steering.set(layout.key,pair)
  return pair
}

function setUp(data,car,cast,time){
  const layout=busLayout(car)
  const kit=equipment(layout)
  const frame=new T.Mesh(kit.room,data.driver.material),rim=new T.Mesh(kit.rim,data.driver.material)
  frame.userData.shared=rim.userData.shared=true
  rim.position.set(kit.x,kit.y,kit.z)
  rim.rotation.x=kit.tilt
  data.body.add(frame,rim)
  const pilot={...layout.pilot,wheel:layout.wheel.slice()}
  const variant=driverVariant(car)
  return {layout,pilot,variant,frame,rim,cast,crew:new Map(),yaw:car.yaw,time,turn:0,car}
}

function clearActors(state){
  for(const {actor} of state.crew.values())state.cast.dispose(actor)
  state.crew.clear()
}
function clearFallback(state){
  if(state.low){
    state.low.removeFromParent()
    state.low.geometry.dispose()
    state.low=null
  }
}

export function disposeBusPeople(group){
  const data=group?.userData.vehicle,state=data?.busPeople
  if(!state)return
  clearActors(state)
  clearFallback(state)
  state.frame.removeFromParent()
  state.rim.removeFromParent()
  if(data.driver)data.driver.visible=state.car.hp>0&&!state.car.parked&&!state.car.uncrewed
  data.busPeople=null
}

// One cheap, opaque batch for all passengers once individual faces are
// too small to read. Rebuild only when the roster changes at a station.
function silhouettes(data,state,hero){
  const key=Array.from(state.places,([p,seat])=>seat.order+':'+(p.variant||0)).join('/')+(hero?'H':'')
  if(state.low&&state.key===key)return
  clearFallback(state)
  const b=new Batch()
  function person({x,y,z},v){
    const coat=dress[(v||0)%8]
    b.cylinder(coat,x,y,z,.189,.458,.225,7)
    b.cylinder(0x9f7158,x,y+.429,z-.044,.09,.22,.111,7)
    b.cylinder(0x292320,x,y+.588,z-.034,.127,.105,.094,7)
    for(const s of [-1,1])b.box(coat,x+s*.163,y+.267,z-.122,.102,.127,.351)
  }
  person(state.pilot,6)
  for(const [p,seat] of state.places)person(seat,p.variant)
  if(hero)person({...state.layout.hero,y:state.layout.floor+.927},2)
  state.low=new T.Mesh(b.geometry(),data.driver.material)
  data.body.add(state.low)
  state.key=key
}

// First cross the sill, then walk down the aisle and turn into the row.
// Entry and exit are opposite directions along the same local route.
function route(seat,door,progress,occupied){
  const aisle=occupied?.231:seat.x<0?-.218:.192
  const move=clip(progress)
  const entry=smooth(clip(move/.258))
  const along=smooth(clip((move-.215)/.519))
  const row=smooth(clip((move-.685)/.209))
  const sit=smooth(clip((move-.869)/.131))
  const x=mix(mix(1.857,aisle,entry),seat.x,row)
  const z=mix(door,seat.z-.204,along)+.204*sit
  const forward=seat.z<door?0:Math.PI
  let yaw=mix(Math.PI*.5,forward,smooth(clip((move-.139)/.165)))
  const turn=seat.x<0?Math.PI*.5:-Math.PI*.5
  yaw=mix(yaw,turn,smooth(clip((move-.56)/.179)))
  yaw=mix(yaw,seat.yaw||0,smooth(clip((move-.799)/.124)))
  return {x,z,yaw,sit,height:seat.floor*smooth(clip((1.58-x)/.979))}
}

function handrail(actor,hero){
  const {rig,bones:b}=actor.userData
  if(!b)return
  const rail=hero.rail
  target.set(rail.x,hero.y+1.329,rail.z)
  target.sub(actor.position).applyAxisAngle(axis,-actor.rotation.y).divide(rig.scale).divideScalar(actor.scale.y)
  if(actor.userData.grip==='rail'){
    hand.setFromEuler(rotation.set(Math.PI*.5,.35,0,'YXZ'))
    target.sub(railOffset.set(0,-.071,-.011).applyQuaternion(hand))
  }else{
    target.x+=.021
    target.z+=.061
    hand.setFromEuler(rotation.set(1.62,.038,-1.391,'ZXY'))
  }
  solveLimb(b.torso,b.armL,b.foreL,b.handL,target,hand,-.78,-.51,.323)
}
const railOffset=new T.Vector3()

function visible(seat,walking){
  const half=seat.yaw?.484:.309
  bounds.min.set(seat.x-half,walking?.094:seat.floor,seat.z-(walking?.297:.59))
  bounds.max.set(seat.x+half,walking?2.611:seat.y+.938,seat.z+.218)
  return frustum.intersectsBox(bounds)
}

function posture(state,actor,seat,walk,driver,hero,talking){
  if(hero){
    actor.scale.setScalar(state.layout.compact?.967:1)
    actor.position.set(seat.x,seat.y,seat.z)
    actor.rotation.y=.165
    handrail(actor,seat)
  }else if(walk){
    const k=walk.sit
    actor.scale.setScalar(seat.scale)
    actor.rotation.y=walk.yaw
    if(k>.001){
      const offset=actor.userData.bones?.torso.position.y*actor.userData.rig.scale.y*seat.scale
      const y=mix(walk.height+.949,seat.y+.08,k)
      actor.position.set(walk.x,y-(offset||0),walk.z)
    }else actor.position.set(walk.x,walk.height+.014,walk.z)
  }else{
    placeSeated(actor,seat)
    if(!driver)restHands(actor,talking)
  }
}

function drawPerson(data,state,key,seat,variant,ctx,driver=false,hero=false){
  const {car,cast}=state
  const {time,dt,camera,quality,sim,inside}=ctx
  const local=key.local&&car.netSeats?.[key.seat]===key&&ctx.player?.passenger?.netRide
  let record=state.crew.get(key)
  const arrival=riderArrival(key)
  const now=sim?.time??time
  let walk=null
  const a=car.busEvac,dan=driver&&key===ctx.player,motion=a?.out.find(m=>m.n===key)
  if(a&&dan&&a.enter<1){
    walk=route(seat,-a.front,a.enter,false)
    if(a.enter===0){
      const {playerFrom,waiting}=a
      // Wait at the side of the door while the driver walks out. Starting
      // exactly where the player stood avoids a second avatar on the kerb.
      const slide=smooth(clip(a.time/.421)),finish=smooth(a.approach)
      walk.x=mix(mix(playerFrom.x,waiting.x,slide),walk.x,finish)
      walk.z=mix(mix(playerFrom.z,waiting.z,slide),walk.z,finish)
    }
  }else if(a&&driver&&!dan){
    walk=route(seat,-a.front,1-a.exit,false)
    walk.yaw+=Math.PI*smooth(clip(a.exit/.17))
  }else if(motion){
    walk=route(seat,-motion.door,1-motion.progress,true)
    walk.yaw+=Math.PI*smooth(clip(motion.progress/.17))
  }else if(sim?.leaving===key&&!car.seized){
    walk=route(seat,sim.door,1-sim.exit,ctx.hero)
    walk.yaw+=Math.PI*smooth(clip(sim.exit/.17))
  }else if(arrival){
    const progress=(now-arrival.at)/(1.952+Math.abs(arrival.z-seat.z)*.577)
    if(progress<1)walk=route(seat,arrival.z,progress,ctx.hero)
  }
  const anchor=walk||seat
  if(camera&&(!visible(anchor,!!walk||hero)||inside&&walk&&Math.hypot(walk.x-data.cabin.mount[0],walk.z-data.cabin.mount[2])<.494)){
    if(record)record.actor.visible=false
    return
  }
  const dx=anchor.x-ctx.eye.x,dz=anchor.z-ctx.eye.z
  const range=Math.hypot(dx,dz)
  const near=inside?ctx.focus===key:driver&&range<(quality===2?4.7:3.34)
  const detailed=quality>0&&near&&!walk
  const level=detailed?0:range<[3.18,7.35,11.51][quality]||inside&&driver?1:2
  const delay=walk||inside||range<6?0:range<12?.074:.137
  if(record?.actor.visible&&time>=record.last&&time-record.last<delay)return
  const seated=hero?0:walk?walk.sit*.47:.47
  if(!record){
    const n={x:car.x,z:car.z,hp:100,variant,speed:0,yaw:0,seated,seatLOD:level,motorist:driver&&!dan,transportDriver:driver&&!dan}
    if(hero){n.appearance='Даня';n.outfit=key.outfit;n.barber=key.barber;n.handrail=true}
    if(dan){n.appearance='Даня';n.outfit=key.outfit;n.barber=key.barber}
    if(local){n.appearance='Даня';n.outfit=ctx.player.outfit;n.barber=ctx.player.barber}
    const actor=cast.create(n)
    actor.userData.rig.castShadow=false
    data.body.add(actor)
    state.crew.set(key,record={actor,n,seat,last:time})
  }
  const {n,actor}=record
  actor.visible=true
  const step=Math.min(.17,Math.max(dt,time-record.last))
  record.last=time
  n.x=car.x;n.z=car.z
  n.seatLOD=level
  n.seated=seated
  n.speed=walk&&!(dan&&!a.enter&&a.time>.421)?1.231*(1-walk.sit):0
  if(hero||dan){n.outfit=key.outfit;n.barber=key.barber}
  const chat=sim?.chat
  const pair=chat&&(chat.man===key||chat.woman===key)
  const talking=pair&&(chat.replied?key===chat.woman:key===chat.man)
  n.inConversation=!!pair
  n.speaking=!!(talking&&now-chat.at<(chat.replied?5.39:1.97))
  n.speechClip=n.speaking?chat.speechClip:undefined
  n.gesture=n.speaking?'chat':walk?'walk':'idle'
  const partner=pair?state.places.get(chat.man===key?chat.woman:chat.man):null
  busAttention(n,car,time,seat,state.turn,partner,walk||hero)
  n.distress=n.tension>.36||car.seized===true&&!dan
  cast.pose(actor,n,time,step)
  if(!walk&&!hero)reactSeated(actor,n,step)
  shadePassenger(actor,walk?.x??seat.x,!driver,true)
  record.gesture=clip((record.gesture||0)+step*(n.speaking?4.7:-3.86))
  const emphasis=record.gesture?smooth(record.gesture)*(.71+.23*Math.sin(time*5.7)):0
  posture(state,actor,seat,walk,driver,hero,emphasis)
}

function assign(state,riders){
  const seats=state.layout.seats
  const map=state.places??=new Map()
  // Network seat numbers are fixed for the duration of a shared ride.
  // Keep NPCs in place unless displaced; never edit the simulated roster.
  const reserved=state.car.netSeats
  for(const [p,seat] of map){
    const assigned=reserved?.[seats.indexOf(seat)+1]
    if(assigned===p)continue
    if(assigned||!riders.includes(p))map.delete(p)
  }
  if(reserved)for(const p of reserved)if(p&&seats[p.seat-1])map.set(p,seats[p.seat-1])
  for(const p of riders){
    if(map.has(p))continue
    for(const seat of seats){
      let busy=false
      for(const row of map.values())if(row===seat){busy=true;break}
      if(!busy){map.set(p,seat);break}
    }
  }
  return map
}

const eyePoint=new T.Vector3()
export function busPeople(group,car,cast,time,dt,camera,quality=1,player){
  const data=group?.userData.vehicle
  if(!data?.driver||!car.transit||data.variant!==4||!cast)return
  const inside=!!data.cabin,hero=player?.passenger===car&&!inside
  const range=camera?Math.hypot(camera.position.x-car.x,camera.position.z-car.z):0
  const active=car.hp>0&&!car.uncrewed&&!car.parked
  if(!active||!inside&&range>data.lod.levels[1].distance+8){
    disposeBusPeople(group)
    data.driver.visible=active
    return
  }
  const state=data.busPeople??=setUp(data,car,cast,time)
  data.driver.visible=false
  const riders=car.riders||[]
  const places=assign(state,riders)
  if(!inside&&range>[17,26,34][quality]){
    if(state.crew.size)clearActors(state)
    silhouettes(data,state,hero)
    return
  }
  clearFallback(state)
  const spin=car.yaw-state.yaw
  const yawRate=Math.atan2(Math.sin(spin),Math.cos(spin))/Math.max(.019,time-state.time)
  const steer=car.seized?-(car.wheelAngle||0)*4.7:Math.min(1.16,Math.max(-1.16,-yawRate*1.73))
  state.turn+=(steer-state.turn)*clip(7.21*dt)
  state.time=time;state.yaw=car.yaw
  state.rim.rotation.z=state.pilot.wheel[5]=state.turn
  const driving=player?.car===car&&car.seized&&!inside
  const operator=!car.seized||car.busEvac?.driver
  for(const [key,record] of state.crew){
    if(operator&&key===car||places.has(key)||(hero||driving)&&key===player)continue
    cast.dispose(record.actor)
    state.crew.delete(key)
  }
  if(camera){
    data.body.updateWorldMatrix(true,false)
    screen.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
    frustum.setFromProjectionMatrix(screen.multiply(data.body.matrixWorld))
    data.body.worldToLocal(eyePoint.copy(camera.position))
  }else eyePoint.set(0,0,0)
  let focus=null
  if(inside&&quality>0){
    // A close side conversation deserves the facial rig more than a coat
    // seen from behind. Keep at most one full-detail passenger.
    let nearest=quality===2?2.82:1.895
    for(const [key,seat] of places){
      if(camera&&!visible(seat,false))continue
      const dz=seat.z-eyePoint.z
      const rank=Math.hypot(seat.x-eyePoint.x,dz)-.283*Math.sign(dz)
      if(rank<nearest){nearest=rank;focus=key}
    }
  }
  const ctx={time,dt,camera,quality,sim:car.seized?null:ridersState(car),inside,hero,eye:eyePoint,focus,player}
  if(operator)drawPerson(data,state,car,state.pilot,state.variant,ctx,true)
  if(driving)drawPerson(data,state,player,state.pilot,0,ctx,true)
  for(const [rider,seat] of places)drawPerson(data,state,rider,seat,rider.variant??seat.order,ctx)
  if(hero)drawPerson(data,state,player,state.layout.hero,0,ctx,false,true)
  return state
}
