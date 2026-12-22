import {frameStatus,startCard} from '../src/postcards.js'
import {bearing} from '../src/render/mesh.js'
import {dist} from '../src/geo/index.js'

// Use local traffic and the park timetable. Do not place a vehicle in
// front of the camera or change its path just to make a shot possible.
export function seek(g,id,pos) {
  g.load(true,{explore:{location:pos,minutes:805}})
  startCard(g,id)
  const p=g.player,rider=id==='ride',bus=id==='transit'
  g.openCamera()
  let seen=0,status=''
  for(let i=0;i<1160;i++){
    g.step(1/30,{})
    const pool=bus?g.life.cars:rider?g.life.scooters:g.boats
    for(const n of pool||[]){
      if(bus?!n.transit:rider?!n.rider:!n.active)continue
      if(dist(p,n)<(rider?3:bus?10:17)||dist(p,n)>(rider?16:bus?26:47))continue
      seen++
      g.cameraYaw=bearing(p,n)
      const height=rider?1.18:bus?1.55:-2.28
      g.pitch=-Math.atan2(height+(n.ground||0)-1.67-(p.ground||0),dist(p,n))
      g.zoom=bus?38:rider?34:24
      g.graphics.lens(g)
      const result=frameStatus(g)
      status=result?.status
      if(status==='ready'&&result.id===id)return {status,id,model:n.model??n.routeNumber,i,range:+dist(p,n).toFixed(2),x:p.x,z:p.z}
    }
  }
  return {id,status,seen}
}
export const route=[
  ['transit',{x:1180.4,z:-416.5}],
  ['transit',{x:-1659.15,z:-1762.61}],
  ['ride',{x:1308.4,z:-31.4}],
  ['ride',{x:1331.93,z:-104.84}],
  ['cruise',{x:945,z:-381}],
  ['cruise',{x:941,z:-340}]
]
if(import.meta.main){
  const {Run}=await import('../src/run.js')
  const {Graphics}=await import('../src/render/graphics.js')
  const {PerspectiveCamera}=await import('three')
  const {World}=await import('../src/geo/index.js')
  const {default:q}=await import('../public/data/world.json',{with:{type:'json'}})
  globalThis.innerWidth=844
  globalThis.innerHeight=390
  const world=new World(q)
  const g=new Run({world,mobile:true,settings:{quality:0,aim:true},hint(){},sound:{fx(){},speak(){},stopVoice(){}}})
  g.graphics=Object.assign(Object.create(Graphics.prototype),{world,camera:new PerspectiveCamera(55,innerWidth/innerHeight,.08,1200)})
  for(const [id,p] of route)console.log(JSON.stringify(seek(g,id,p)))
}
