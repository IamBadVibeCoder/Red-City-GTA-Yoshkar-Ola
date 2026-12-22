import {skyWalk,skyEntry,skyPosition,skyStep,skyOrbit} from './geo/sky-walk.js'
import {gate,gatePoint,portals} from './geo/clock.js'
import {clamp,wrap} from './render/mesh.js'

export const roofLevel=10.667
export function deck(side){
  const south=side<0
  const p=portals[south?0:2],low=south?-13.71:10.768,high=south?-8.145:17.678
  const wall=south?high:low
  return {low,high,wall,back:p.d-p.half,front:p.d+p.half,
    door:gatePoint(wall+side*.96,p.d),heading:south?2.271:-.236}
}

export function onRoof(p,side){
  const {c,s,x,z}=gate
  const u=(p.x-x)*c+(p.z-z)*s,d=(p.z-z)*c-(p.x-x)*s
  const {low,high,front,back}=deck(side)
  return {u,d,inside:u>=low+.6&&u<=high-.6&&d>=back+.76&&d<=front-.76}
}
export function reachRoof(g,side){
  const p=g.player,r=g.room
  if(!r?.terraces?.some(o=>o.side===side)||g.raid||g.dialogue)return
  if(g.life.pending||g.life.wanted||g.remaining>0||g.chase||g.enemies.length)
    return g.hint('Смотровая откроется после срочного дела')
  const visit={side,door:g.door.id,outside:g.outside}
  g.leave(false)
  place(g,visit)
  g.save()
}
function place(g,visit){
  visit.sky=!!g.world.doors[visit.door]?.b.seventh
  const {door,heading}=visit.sky?{door:skyEntry,heading:-.916}:deck(visit.side)
  const p=g.player
  visit.entry=door
  Object.assign(p,door,{terrace:visit,hidden:true,ground:visit.sky?skyWalk.ground:roofLevel,speed:0,yaw:heading,y:0,vy:0,focus:false,trigger:0,swing:null,dodge:0,blocking:false,crouch:0})
  g.weapon=g.reloadUntil=0
  g.aiming=g.cover=g.lockAim=g.photo=false
  g.input?.clear()
  g.cameraYaw=heading;g.pitch=.103
  g.subtitle=null;g.sound.stopVoice()
}
function gallery(g,id,side){
  const d=g.world.doors[id]
  if(d?.b.seventh&&side===-1&&d.tenants[0]?.source==='sky17')return d
  if(!d?.tenants.some(t=>t.name==='Башня'&&t.type==='gallery'&&t.addr==='площадь Пресвятой Девы Марии, 1'))return
  return d
}
export function resumeRoof(g,save){
  const p=g.player,r=save.terrace
  if(!r||![1,-1].includes(r.side)||p.car||p.scooter||p.passenger||p.wheelPass||
    g.dialogue||g.enemies.length||g.chase||g.remaining>0||save.heat)return
  const d=gallery(g,r.door,r.side)
  if(!d||Math.hypot(p.x-d.x,p.z-d.z)>6)return
  place(g,{side:r.side,door:d.id,outside:{x:p.x,z:p.z,yaw:p.yaw,ground:0}})
  if((d.b.seventh?skyPosition(r):onRoof(r,r.side)).inside&&Number.isFinite(r.yaw))Object.assign(p,{x:r.x,z:r.z,yaw:r.yaw})
  if(Number.isFinite(save.view))g.cameraYaw=save.view
  if(Number.isFinite(r.pitch))g.pitch=clamp(r.pitch,-.92,1.14)
}
export function leaveRoof(g){
  const p=g.player,trip=p.terrace
  if(!trip)return
  const d=gallery(g,trip.door,trip.side)
  Object.assign(p,trip.outside,{terrace:null,hidden:false,speed:0,y:0,vy:0})
  g.photo=false
  if(!d)return
  g.enter(d,d.tenants.find(t=>d.b.seventh?t.source==='sky17':t.name==='Башня'))
  const from=g.room?.terraces?.find(o=>o.side===trip.side)
  if(!from)return
  p.x=from.x-trip.side*.37;p.z=from.z
  p.yaw=g.cameraYaw=-trip.side*Math.PI*.5
  g.input?.clear()
  g.room.returnVisit=true
}
export function promenade(g,dt,{forward=0,side=0}){
  const p=g.player,direction=g.cameraYaw+Math.atan2(side,forward)
  const speed=g.photo?0:Math.min(1,Math.hypot(forward,side))*2.9
  const dx=Math.sin(direction)*speed*dt,dz=-Math.cos(direction)*speed*dt
  let pos
  if(p.terrace.sky)pos=skyStep(p,dx,dz)
  else{
    const {low,high,front,back}=deck(p.terrace.side)
    const {u,d}=onRoof({x:p.x+dx,z:p.z+dz},p.terrace.side)
    pos=gatePoint(clamp(u,low+.624,high-.624),clamp(d,back+.783,front-.783))
  }
  p.speed=Math.hypot(pos.x-p.x,pos.z-p.z)/dt
  Object.assign(p,pos)
  if(speed>.01)p.yaw+=wrap(direction-p.yaw)*Math.min(1,dt*13)
}
export function roofLens(g,cam,wide){
  const p=g.player,{side}=p.terrace
  const sin=Math.sin(g.cameraYaw),cos=Math.cos(g.cameraYaw)
  const pitch=clamp(g.pitch,-.77,1.05)
  const level=p.terrace.sky?skyWalk.ground:roofLevel,y=level+1.672
  let d=g.photo?0:2.86
  if(d&&p.terrace.sky)d=skyOrbit(p,sin,cos)
  else if(d){
    const wall=deck(side).wall
    const u=onRoof(p,side).u
    const approach=(sin*gate.c-cos*gate.s)*side
    if(approach>.001)d=Math.min(d,Math.max(0,((u-wall)*side-.37)/approach))
  }
  if(p.terrace.sky&&pitch>.001)d=Math.min(d,1.168/Math.tan(pitch))
  const altitude=Math.max(level+1.375,y+Math.tan(pitch)*d)
  cam.position.set(p.x-sin*d,altitude,p.z+cos*d)
  cam.lookAt(p.x+sin*2,y-2*Math.tan(pitch),p.z-cos*2)
  cam.fov=g.photo?g.zoom:56/Math.pow(wide,.35)
  return d
}
