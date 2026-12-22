import * as T from 'three'
import {Batch,clamp} from './mesh.js'
import {specFor} from '../vehicles/handling.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'
import {practiceStops,parkingBay,garageBox} from '../geo/training.js'

function guide(){
  const b=new Batch(),white=0xffffff
  function strip(x1,z1,x2,z2,w){
    const d=Math.hypot(x1-x2,z1-z2)
    const x=(z2-z1)*w/(2*d),z=(x1-x2)*w/(2*d)
    b.quad(white,[x1+x,0,z1+z],[x2+x,0,z2+z],[x2-x,0,z2-z],[x1-x,0,z1-z])
  }
  for(const v of [-1,1]){
    for(const k of [-1,1]){
      strip(v,.97*k,v,1.04*k,.046)
      strip(v,1.04*k,v*.67,1.04*k,.046)
      strip(v,1.04*k,v,.67*k,.046)
    }
    strip(0,-.55,.47*v,-.14,.136)
  }
  strip(0,-.545,0,.53,.144)
  return new T.Mesh(b.geometry(),new T.MeshBasicMaterial({side:T.DoubleSide,
    transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2,toneMapped:false}))
}

export function practiceView(graphics,g){
  const r=g.practice
  if(!r){
    if(graphics.lesson)graphics.lesson.visible=graphics.tracks.visible=false
    return
  }
  if(!graphics.lesson){
    graphics.lesson=guide()
    graphics.lesson.renderOrder=3
    graphics.tracks=tracks()
    graphics.scene.add(graphics.lesson,graphics.tracks)
  }
  const target=practiceStops[r.index],o=graphics.lesson
  drawTracks(graphics.tracks,r,g.inCabin)
  const box=r.index===7?parkingBay:r.index===13?garageBox:null
  o.visible=true
  o.position.set(target.x,.074,target.z)
  o.rotation.y=-target.yaw
  if(box)o.scale.set(box.w*.49,1,box.l*.468)
  else o.scale.set(1.34,1,1.73)
  o.material.color.setHex(r.stop?0x64ffb7:r.align?0xff7959:0xffc247)
  o.material.opacity=.79+.158*Math.sin(g.t*4)
}

export function trainingLens(g,camera,wide){
  const u=Math.sin(g.cameraYaw),v=Math.cos(g.cameraYaw),p=g.player
  const factor=g.practice.overhead
  const distance=7.25+3.99*factor
  const height=clamp(2+7.82*Math.tan(clamp(g.pitch,.06,.98)),2.68,13.8)
  const reach=height+(14.63-height)*factor
  const aim=1.46-5.64*factor
  camera.position.set(p.x-distance*u,reach,p.z+distance*v)
  camera.lookAt(p.x+u*aim,.51,p.z-v*aim)
  camera.fov=(61+factor*5)/Math.pow(wide,.18)
  return distance
}

function tracks(){
  const b=new Batch()
  for(let i=0;i<24;i++){
    const c=i%12<2?0xff6549:i%12<5?0xffcf59:0xa7f2e7
    b.quad(c,[0,0,0],[0,0,0],[0,0,0],[0,0,0])
  }
  const mesh=new T.Mesh(b.geometry(),new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,
    transparent:true,depthWrite:false,opacity:.81,toneMapped:false}))
  mesh.geometry.attributes.position.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled=false
  mesh.renderOrder=4
  return mesh
}

// Trace the two rear body corners along the chassis curvature. The guide
// vanishes in the cockpit and when leaving the reverse exercise.
function drawTracks(o,r,cabin){
  o.visible=!cabin&&r.overhead>.12
  if(!o.visible)return
  const c=r.car
  o.rotation.y=-c.yaw;o.position.set(c.x,.09,c.z)
  const edge=vehicleLength(c)*.5+.08,half=vehicleWidth(c)*.5
  const turn=Math.tan(c.wheelAngle||0)/specFor(c).span
  o.material.opacity=.88*r.overhead
  const p=o.geometry.attributes.position
  let i=0
  const mark=(d,lateral)=>{
    const yaw=-turn*d,a=Math.sin(yaw),b=Math.cos(yaw)
    const x=(Math.abs(turn)>.0001?(1-b)/turn:0)-edge*a+lateral*b
    const z=(Math.abs(turn)>.0001?-a/turn:d)+edge*b+lateral*a
    p.setXYZ(i++,x,0,z)
  }
  for(const s of [-1,1])for(let n=0;n<12;n++){
    const a=n*.506,b=a+.442
    mark(a,s*half-.049);mark(a,s*half+.049)
    mark(b,s*half+.049);mark(b,s*half-.049)
  }
  p.needsUpdate=true
}
