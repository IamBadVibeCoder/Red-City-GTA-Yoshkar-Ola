import * as T from 'three'
import {makeCar,poseCar,disposeCar} from '../vehicles/index.js'
import {streetOccupants} from '../vehicles/passengers.js'
import {busPeople} from '../vehicles/bus-people.js'
import {Pedalo} from '../render/pedalo.js'
import {RigidGroups} from './visual-batches.js'
import {RemoteRail} from './visual-rail.js'
import {Scooters} from '../vehicles/scooters.js'
import {commuters,imports} from '../vehicles/chassis.js'
import {heavySpecs} from '../vehicles/heavy-spec.js'
import {specs} from '../vehicles/handling.js'
import {angle,clamp,vehicleLength,vehicleWidth} from '../life/math.js'
import {twoWheel} from '../life/two-wheel.js'
import {Plates,Boundaries} from './visual-labels.js'
import {peerVariant,syncRideSeats} from './ride-crew.js'

const cycles=new Map([['bicycle','city'],['trail','trail'],['motorcycle','classic'],
  ['classic','classic'],['road','road'],['enduro','enduro'],['scooter','go'],['go','go']])
const stock=new Map([['retro',0],['cross',1],['pickup',2],['patrolVan',2]])
const garage=new Map(Object.entries({...commuters,...imports}))
const colours=[
  0x434b54,0x325d7d,0xd1cdc3,0x8b9b82,0x737d87,0x4c5546,0xaebed2,
  0xdfd7b8,0x936348,0xa9b8a2,0x527a9c,0xa04d3b,0xb7b8aa,0x344c50,
  0x494649,0xd1cdc0,0x466343,0x567d86,0x657659,0x738281,0xa39575,
  0x667757,0x7d8773,0x952834,0x315569,0xd3cfc5,0xe9ebed,0x69b7ce,
  0x212327,0x665144,0x49584c,0x868984,0x183a68,0xebab33
]

// Body geometry embeds its paint and is cached by the offline renderer.
// Never let an arbitrary network RGB value allocate a new permanent mesh.
function paint(rgb,palette){
  if(!rgb)return palette[0]
  let best=Infinity,choice
  for(const p of palette){
    const d=((p>>16)-(rgb>>16))**2+((p>>8&255)-(rgb>>8&255))**2+((p&255)-(rgb&255))**2
    if(d<best){best=d;choice=p}
  }
  return choice
}

function carFor(p,cop,driverVariant,quality){
  const key=p.car,modelSpec=garage.get(key),heavy=Object.hasOwn(heavySpecs,key)&&heavySpecs[key]
  const model=modelSpec||heavy||stock.has(key)?key:''
  const variant=modelSpec?.variant??stock.get(key)??(heavy?2:
    key==='patrol'||key==='police'?3:key==='bus'||key==='trolley'?4:/^[0-4]$/.test(key)?Number(key):0)
  const police=variant===3||key==='patrolVan',cab=key==='taxi',transit=variant===4
  const hired=cab&&p.ridingCab===true
  const color=police?specs[3].color:cab?(hired?0xffbb29:0x72232c):heavy?heavy.color:p.paint?
    paint(p.paint,modelSpec?.colors||colours):specs[variant].color
  const car={variant,model,color,cab,police,transit,bus:key==='bus',routeNumber:p.routeNumber||'11',driverVariant,
    hp:100,quality,steer:0,wheelAngle:0,pair:cop,siren:cop,riders:[]}
  if(transit){
    car.shortBus=p.shortBus
    car.transitRider=p.transitRider===true
    if(!car.transitRider)car.serviceDriver=driverVariant
  }
  if(police&&!cop)car.borrowed=true
  // Match hire.js: the first fare is the front passenger. Keep the peer's
  // street appearance there and let the fleet assign the regular NPC driver.
  if(hired)Object.assign(car,{hired:true,passengers:1,fares:[driverVariant],driverVariant:undefined})
  return car
}

function rider(model){
  return {kind:twoWheel[model].kind,model,mount:1,side:1,lean:0,turn:0,roll:0,crank:0,ai:true,pushing:0}
}

// Snapshot positions have already been interpolated. The skeleton and wheels
// keep their own animation state; neither is added to the single-player AI.
export class OnlineVisuals {
  constructor(graphics){
    this.view=graphics
    this.root=new T.Group()
    this.root.name='Участники и районы'
    this.plates=new Plates(this.root)
    this.boundaries=new Boundaries(this.root)
    this.rigid=new RigidGroups(this.root)
    this.slots=new Map()
    this.ball=new T.Sphere()
    this.bounds=new T.Box3()
    this.bikes=[]
    this.ordered=[]
    this.time=0
    this.frame=0
  }
  release(s){
    if(s.car)disposeCar(s.model)
    else this.view.cast.dispose(s.model)
    if(s.boat?.model){
      const {top,crank,pedals}=s.boat.model.userData
      crank.dispose()
      pedals.dispose()
      top.material.dispose()
      s.boat.model.removeFromParent()
    }
    this.slots.delete(s.id)
  }
  create(p,cop){
    const id=p.id,seed=Math.abs(id),variant=peerVariant(p)
    const cycle=cycles.get(p.car)
    const boat=p.car==='boat'?new Pedalo(this.root,this.view.world):null
    const car=p.car&&!cycle&&!boat?carFor(p,cop,variant,this.view.q):null
    const actor={variant,poseSeed:seed*.618%5,police:cop,unit:p.weapon==='3'?'special':'dps',
      hp:p.hp,speed:p.speed,scooter:cycle?rider(cycle):null,punch:0,trigger:0,hitReaction:0}
    const model=car?makeCar(car):this.view.cast.create(actor)
    this.root.add(model)
    if(boat)actor.boat={crank:0,helm:0}
    const slot={id,model,actor,car,boat,kind:p.car,paint:p.paint,team:p.team,height:p.y||0,yaw:p.yaw}
    this.slots.set(id,slot)
    return slot
  }
  draw(g,dt){
    const v=this.view,net=g.net
    if(!net){
      this.root.removeFromParent()
      for(const s of this.slots.values())this.release(s)
      return
    }
    const scene=g.room?.scene||v.scene
    if(this.root.parent!==scene)scene.add(this.root)
    dt=clamp(dt||0,0,.2)
    this.time+=dt
    this.frame++
    this.rigid.begin()
    this.plates.begin(v.camera,v.mobile,net.team)
    this.boundaries.draw(g,this.plates)
    this.bikes.length=0
    this.room=net.room||''
    this.range=g.life?.peopleRange||[92,128,155][v.q]
    this.night=Math.max(v.sky.night,v.sky.lamps*.64)
    if(!net.players||net.rideSnapshot!==net.players)syncRideSeats(net,g.player)
    const cam=v.camera.position
    this.ordered.length=0
    let nearby=0
    for(const p of net.peers){
      // Only a vehicle's owner gets a slot. The passenger's snapshot also
      // carries the car type, but represents a seat, never another car.
      if(p.ridingWith||(p.room||'')!==this.room)continue
      this.ordered.push(p)
      if((p.x-cam.x)**2+(p.z-cam.z)**2<45**2)nearby++
    }
    // In a crowd, select the existing medium meshes by projected size.
    // Keep full detail at the same apparent size when aiming or zooming.
    const magnification=clamp(v.camera.projectionMatrix.elements[5]/2,.96,2.4)
    this.crowded=nearby>=(this.crowded?7:10)&&(v.scale??1)<(this.crowded?.96:.9)
    this.detail=magnification*(this.crowded?(v.q?.78:.66):1)
    const own=net.rideVehicle
    if(own&&!this.room&&!g.photo){
      const d=Math.hypot(own.x-cam.x,own.z-cam.z,cam.y-(own.ground||0)-1)
      if(d>1.3&&d<74)this.passengerNames(own,own.ground||0,d,net.id,0)
    }
    this.ordered.sort((a,b)=>(a.x-cam.x)**2+(a.z-cam.z)**2-(b.x-cam.x)**2-(b.z-cam.z)**2)
    for(const p of this.ordered)this.drawOne(g,p,false,dt)
    for(const p of net.cops)this.drawOne(g,p,true,dt)
    for(const s of this.slots.values())if(s.frame!==this.frame)this.release(s)
    if(this.bikes.length){
      this.cycles??=new Scooters(this.root)
      this.cycles.visible=true
      this.cycles.update({player:g.player,scooters:this.bikes,peopleRange:this.range,
        quality:v.q,time:this.time},this.time,this.night)
    }else if(this.cycles)this.cycles.visible=false
    this.rail?.update(g,this.time,this.night,dt)
    this.rigid.finish()
    this.plates.finish()
  }
  drawOne(g,p,cop,dt){
    if((p.room||'')!==this.room)return
    const v=this.view,cam=v.camera.position,h=p.y||0
    const d2=(p.x-cam.x)**2+(p.z-cam.z)**2+(cam.y-h-1)**2
    const limit=p.car&&!cycles.has(p.car)?[165,220,285][v.q]:this.range
    if(d2>limit*limit)return
    if(p.car==='train'||p.car==='trainDriver'){
      this.rail??=new RemoteRail(this.root)
      this.rail.add(g,p)
      if(!p.dead&&!g.photo&&d2<74**2)this.plates.add(p.id,p,h+3.46,Math.sqrt(d2))
      return
    }
    let s=this.slots.get(p.id)
    // A skinned mesh has automatic frustum culling disabled. A tight
    // envelope keeps people immediately behind the camera out of the
    // high-detail draw without cutting off a raised weapon or a fall.
    let visible
    if(!p.car&&!p.dead&&p.anim!=='swim'){
      this.bounds.min.set(p.x-1.22,h-.13,p.z-1.22)
      this.bounds.max.set(p.x+1.22,h+2.28,p.z+1.22)
      visible=v.box.intersectsBox?.(this.bounds)??true
    }else{
      this.ball.center.set(p.x,h+1,p.z)
      this.ball.radius=p.car?(p.car==='bus'||p.car==='trolley'||p.car==='4'?8:
        Object.hasOwn(heavySpecs,p.car)?4.5:3.24):2.15
      visible=v.box.intersectsSphere(this.ball)
    }
    if(!visible){
      if(s){
        s.model.visible=false;s.frame=this.frame
        if(s.boat?.model)s.boat.model.visible=false
      }
      return
    }
    if(s&&(s.kind!==p.car||s.team!==p.team||s.car&&s.paint!==p.paint||
      s.car?.transit&&(s.car.routeNumber!==(p.routeNumber||'11')||s.car.shortBus!==p.shortBus||
        s.car.transitRider!==(p.transitRider===true))||
      s.car?.cab&&!!s.car.hired!==(p.ridingCab===true))){
      this.release(s)
      s=null
    }
    s??=this.create(p,cop)
    s.frame=this.frame
    s.model.visible=true
    const d=Math.sqrt(d2)
    if(s.car)this.vehicle(g,s,p,cop,dt,d)
    else this.person(g,s,p,dt,d)
    if(!cop&&!p.dead&&p.hp>0&&d>1.3&&d<74&&!g.photo){
      const offset=s.car?(s.car.transit?3.56:s.car.variant===2?3.25:2.08):
        p.anim==='swim'?1.93:s.actor.scooter?2.36:2.05
      this.plates.add(p.id,p,h+offset,d)
      if(s.car)this.passengerNames(s.car,h,d,p.id,1)
    }
    s.height=h
    s.yaw=p.yaw
  }
  passengerNames(car,ground,d,id,row){
    if(!car.netSeats)return
    const altitude=ground+(car.transit?3.56:car.variant===2?3.25:2.08)
    for(const rider of car.netSeats){
      if(!rider||rider.local||rider.id===id)continue
      this.plates.add(rider.id,rider,altitude,d,false,row++,car)
    }
  }
  vehicle(g,s,p,cop,dt,d){
    const c=s.car,v=this.view
    c.netSeats=g.net.rideSeats?.get(p.id)
    c.x=p.x;c.z=p.z;c.yaw=p.yaw;c.ground=p.y||0
    c.speed=p.speed||0;c.rain=g.weather?.rain||0
    c.parked=c.uncrewed=cop&&!c.speed
    c.wheelAngle+=c.speed*dt/specs[c.variant].wheel
    c.steer=clamp(angle(p.yaw-s.yaw)/Math.max(dt,.01)*.27,-.45,.45)
    poseCar(s.model,c,this.time,this.night,false,g.minutes)
    s.model.position.y+=c.ground
    const data=s.model.userData.vehicle
    if(!c.transit&&!data.heavy){
      if(this.crowded)data.lod.levels[1].distance=(v.q?18:16)*this.detail
      // The soft contact patch remains at all distances. Small wheel
      // spokes are below one shadow texel at street-view distances.
      data.wheels.castShadow=!this.crowded||d<9*this.detail
      data.roadside.castShadow=!this.crowded||d<31*this.detail
      data.lod.visible=true
      const levels=data.lod.levels
      if(this.crowded&&d>levels[1].distance+1&&d<levels[2].distance*.9)
        this.rigid.add(data.roadside,data.lod)
    }
    const occupants=c.transit?busPeople:streetOccupants
    occupants(s.model,c,v.cast,this.time,dt,v.camera,v.q,g.player)
    v.shadow(c,c.ground+.059,vehicleWidth(c)+1.25,vehicleLength(c)+1.61,c.yaw)
  }
  person(g,s,p,dt,d){
    const n=s.actor,v=this.view,h=p.y||0,b=n.scooter
    n.x=p.x;n.z=p.z;n.yaw=p.yaw;n.speed=p.speed||0
    n.y=p.anim==='jump'?clamp(h,0,1.3):0
    n.vy=(h-s.height)/Math.max(.01,dt)
    n.ground=h-n.y
    n.swimming=p.anim==='swim'
    n.swimMix=n.swimming?1:0
    n.stroke=this.time*.89
    n.crawl=.6
    n.hitReaction=p.hp<n.hp?.23:Math.max(0,n.hitReaction-dt)
    n.hp=p.dead?0:p.hp
    n.focus=p.aim||p.fire
    const weapon=b||n.boat||n.swimming?0:Number(p.weapon)||0
    n.trigger=Math.max(0,n.trigger-dt)
    n.punch=Math.max(0,n.punch-dt)
    if(p.fire&&!s.fire){
      if(!weapon||weapon===4||weapon===5)n.punch=weapon===5?.6:.34
      else n.trigger=weapon===9?.35:.134
    }
    s.fire=p.fire
    if(b){
      b.x=n.x;b.z=n.z;b.yaw=n.yaw;b.ground=h;b.speed=n.speed
      b.roll+=n.speed*dt
      b.crank+=n.speed*dt*.94
      b.footDown=clamp(1-Math.abs(n.speed),0,1)
      b.turn=clamp(angle(p.yaw-s.yaw)/Math.max(dt,.01)*.22,-.4,.4)
      b.lean=b.turn*Math.min(1,Math.abs(n.speed)/9)
      this.bikes.push(b)
    }
    const rig=s.model,elapsed=this.time-(s.posed??-1)
    // Keep root motion at display rate even when distant bones tick at 10 Hz.
    const distance=d/this.detail
    n.seatLOD=Math.min(d,distance)<(rig.userData.lod===0?6:5)?0:
      distance<(rig.userData.lod===2?14:16)?1:2
    if(elapsed>=(distance<15?0:distance<39?.049:.099)||p.fire||s.weapon!==weapon||s.dead!==p.dead){
      v.cast.pose(rig,n,this.time,Math.min(elapsed,.13),weapon)
      rig.userData.rig.castShadow=distance<16
      s.posed=this.time;s.weapon=weapon;s.dead=p.dead
    }else{
      rig.position.set(n.x,h+.014,n.z)
      rig.rotation.y=-p.yaw
    }
    const data=rig.userData
    if(data.weapon&&data.weapon!==9&&data.item?.parent){
      data.item.visible=true
      if(this.crowded&&data.lod&&!data.item.children.length)this.rigid.add(data.item)
    }
    if(n.boat){
      const boat=n.boat
      boat.x=p.x;boat.z=p.z;boat.yaw=p.yaw;boat.speed=n.speed
      boat.crank+=n.speed*dt*1.52
      boat.helm=clamp(angle(p.yaw-s.yaw)/Math.max(dt,.01),-1,1)
      s.boat.update({player:n,t:this.time})
      s.boat.fit(rig,n,this.time)
    }else if(!n.swimming)v.shadow(n,n.ground+(g.room?.04:.06),1.08,b?2.2:1.33,n.yaw)
  }
  dispose(){
    this.root.removeFromParent()
    for(const s of this.slots.values())this.release(s)
    this.rigid.dispose()
    this.rail?.dispose()
    this.cycles?.dispose()
    this.plates.dispose()
    this.boundaries.dispose()
  }
}
