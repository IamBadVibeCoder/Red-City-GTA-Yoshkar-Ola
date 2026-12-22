import {landing} from './landing.js'
import {invite} from './visits.js'
import {printAll} from './press.js'
import { Scene, HemisphereLight, DirectionalLight, Color } from 'three'
import { Kit } from './kit.js'
import { plan } from './plan.js'
import { setup } from './room.js'
export { venue } from './venues.js'

export function makeRoom(door, tenant = door.tenants?.[0]) {
  const {width,depth,height,shop,footprint,profile} = plan(door,tenant)
  const home=shop.category==="residential"
  const scene = new Scene()
  scene.name = tenant?.name || shop.label
  scene.background = new Color(0x151b27)
  const fill = new HemisphereLight(0xfffaf0,0xeccba9,1.94)
  const window = new DirectionalLight(0xe4f1ff,1.7)
  window.position.set(-4,7,5)
  scene.add(fill,window)

  const kit = new Kit(), obstacles = [], extra = [], lights = []
  const wall = -depth/2, zCounter = wall + 1.94
  const start = { x: 0, z: depth/2-2.22, yaw: 0 }
  const exit = { x: 0, z: depth/2-.58, yaw: Math.PI }
  const counter = { x: 0, z: zCounter + 1.03, yaw: 0 }
  const clerk = home||profile?.family==='suite'?null:{ x: width>6.2?.27:.07, z: zCounter - .89, yaw: Math.PI }
  if(profile?.sideEntry){
    // Narrow pavilions use the long wall for the entrance. Leave enough
    // space for the shoulder camera to look down the aisle from the door.
    Object.assign(start,{x:-.27,z:.26,yaw:0})
    Object.assign(exit,{x:width/2-.47,z:.05,yaw:Math.PI*.5})
  }
  if(profile?.family==='parcel')clerk.x=-.274*profile.side
  if(profile?.family==='pickup')clerk.x=.094*profile.side
  function block(x,z,w,d) {
    obstacles.push({x,z,halfX:w/2,halfZ:d/2})
  }
  function blocked(x,z,r=.35,previous=0) {
    if (Math.abs(x)+r>width/2 || Math.abs(z)+r>depth/2) return true
    if(layout.balcony){
      if(layout.balcony.blocked(x,z,r,previous))return true
      if(layout.balcony.upper(x,z,previous))return false
    }
    if(layout.home?.blocked(x,z,r,previous))return true
    for (const o of obstacles) {
      const dx = Math.max(0, Math.abs(x-o.x)-o.halfX)
      const dz = Math.max(0, Math.abs(z-o.z)-o.halfZ)
      if (dx*dx + dz*dz < r*r || (r===0 && dx===0 && dz===0)) return true
    }
    return false
  }
  const build=home?landing:setup
  const layout={ profile,door,scene, width, depth, height, zCounter, shop, tenant, kit, block, extra, lights, obstacles }
  build(layout)
  if(layout.suite){
    Object.assign(start,layout.suite.start)
    Object.assign(exit,layout.suite.exit)
    Object.assign(counter,layout.suite.bed)
  }
  if(layout.retailDesk){
    const {x,z}=layout.retailDesk
    Object.assign(counter,{x,z:z+1.092})
    Object.assign(clerk,{x,z:z-.889})
  }
  if(layout.home){
    Object.assign(start,layout.home.entry)
    Object.assign(exit,layout.home.exit)
    Object.assign(counter,{x:layout.home.hasLift?1.26:.98,z:-.378})
  }
  kit.finish(scene)
  printAll(layout)
  function dispose() {
    layout.suite?.dispose()
    layout.mirror?.dispose()
    layout.keyboard?.stop()
    layout.demonstration?.stop()
    layout.station?.dispose()
    kit.dispose()
    for (const item of extra) {
      item.removeFromParent()
      if(item.isInstancedMesh)item.dispose()
      item.material.map?.dispose()
      item.material.dispose()
      item.geometry.dispose()
    }
    extra.length = 0
    scene.remove(fill,window,...lights)
  }
  const room={door,screens:kit.screens,guards:layout.guards,cases:layout.cases,glass:layout.glass,directory:layout.directory,portals:layout.portals,profile,scene, start, exit, clerk, counter, blocked, dispose, width, depth, height, footprint, shop}
  if(profile?.entryPositions){
    const [main,other]=profile.entryPositions
    start.x=exit.x=main
    const gate=other!=null&&door.b.doors.find(d=>d.shopExit62&&d.alternate===door.id)
    if(gate)room.shopExit={x:other,z:exit.z,entry:{...start,x:other},door:gate}
  }
  if(layout.streetLanding){
    const {rise,floor,headroom}=layout.streetLanding
    start.ground=exit.ground=rise
    Object.assign(room,{streetLanding:layout.streetLanding,floor,headroom})
  }
  if(layout.shopDoors)room.shopDoors=layout.shopDoors
  if(layout.fieldGate)room.fieldGate=layout.fieldGate
  if(layout.terraces)room.terraces=layout.terraces
  if(layout.showPhoto)room.showPhoto=layout.showPhoto
  if(layout.canopy)Object.assign(room,{floor:()=>0,headroom:layout.canopy})
  if(layout.balcony)Object.assign(room,{balcony:layout.balcony,floor:layout.balcony.floor,headroom:layout.balcony.headroom})
  if(layout.mirror)room.mirror=layout.mirror
  if(layout.objects)room.objects=layout.objects
  if(layout.drill)room.drill=layout.drill
  if(layout.station)room.station=layout.station
  if(layout.track)room.track=layout.track
  if(layout.suite){
    room.suite=layout.suite
    room.suite.bed=counter
  }
  if(layout.home)Object.assign(room,{home:layout.home,floor:layout.home.floor,headroom:layout.home.headroom})
  const warm=home||layout.wood
  fill.color.set(warm?0xffe6cc:0xf9fcff)
  fill.groundColor.set(warm?0xa88674:0xb39f93)
  fill.intensity=profile?.hyper?2.16:home?1.32:warm?1.48:1.55
  const stepLight=minutes=>{
    layout.clock?.tick(minutes)
    const f=minutes<510?(minutes-332)/178:minutes>995?(1140-minutes)/145:1
    layout.lighting.cells.w=Math.max(0,Math.min(1,f))
    window.intensity=(home?.38:warm?.72:.91)+layout.lighting.cells.w*.43
  }
  stepLight(980)
  room.stepLight=stepLight
  invite(room,(layout.seed^(door.id||0))>>>0,layout.waiting,layout.hosts)
  if(room.station){
    const update=room.update
    room.update=(dt,player,minutes=720)=>room.station.update(dt,player,minutes,update(dt,player,minutes))
  }
  if(layout.projection||layout.keyboard||layout.demonstration||layout.cases?.length){
    room.screen=layout.screen
    const update=room.update
    room.update=(dt,player,minutes)=>{
      if(layout.cases)for(const c of layout.cases)if(c.move&&!c.move(dt))c.move=null
      layout.projection?.(dt)
      layout.keyboard?.advance(dt)
      layout.demonstration?.advance(dt,player)
      return update(dt,player,minutes)
    }
  }
  return room
}
