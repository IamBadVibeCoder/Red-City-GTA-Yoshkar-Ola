import {clipInstances} from '../render/frustum.js'
import {pushBack} from '../life/two-wheel.js'
import * as T from 'three'
import { Batch, canvasTexture } from '../render/mesh.js'
import { band, fadeMaterial, pedestrianRange } from '../render/visibility.js'
import { pushOffset } from './scooter-pose.js'
import scooter from './scooter.json' with {type:'json'}

import { surface, models } from './ride-mesh.js'

function decals(){
  const b=new Batch()
  const map=canvasTexture(512,128,(g,w,h)=>{
    g.fillStyle='#ffcb04';g.fillRect(0,0,w,h)
    g.fillStyle='#121616';g.font='bold 59px sans-serif';g.fillText('Яндекс Go',12,62)
    g.font='bold 27px monospace';g.fillText('12 РС 438',343,59)
    for(let i=0;i<36;i++)g.fillRect(i*14,81,8,7)
    g.fillStyle='#172327';g.fillRect(0,91,512,37)
    g.fillStyle='#d2fff9';g.font='bold 30px monospace';g.fillText('GO',7,120)
    g.fillStyle='#76f782';g.fillRect(68,99,15,24);g.fillRect(87,99,15,24)
  },false)
  for(const sign of [-1,1]){
    const x=sign*.037
    const a=[x,.516,-.418],d=[x,.916,-.356],u=[x,.909,-.305],v=[x,.509,-.367]
    const uv=[0,.97,1,.97,1,.41,0,.41]
    b.quad(0xffffff,...sign<0?[a,d,u,v]:[v,u,d,a],uv)
  }
  b.quad(0xffffff,[-.04,1.263,-.315],[.04,1.263,-.315],[.04,1.263,-.252],[-.04,1.263,-.252],
    [0,.28,.22,.28,.22,0,0,0])
  return {geometry:b.geometry(),map}
}

const center=new T.Matrix4(),fork=new T.Matrix4(),wheel=new T.Matrix4()
const rot=new T.Matrix4(),offset=new T.Matrix4(),local=new T.Matrix4()
function around(out,base,y,z,rotation){
  return out.copy(base).multiply(offset.makeTranslation(0,y,z)).multiply(rotation)
    .multiply(offset.makeTranslation(0,-y,-z))
}
function lightGeometry(y,z,w,h,d){
  return new T.BoxGeometry(w,h,d).translate(0,y,z)
}

// Batch by articulated part. One roadside stand and eight moving riders
// share the same draw calls. No geometries are allocated during an update.
export class Scooters {
  constructor(scene){
    this.group=new T.Group()
    this.group.name='Велосипеды, прокат и мотоциклы'
    scene.add(this.group)
    this.parts={}
    this.range=band(88,100)
    this.body=new T.MeshStandardMaterial({vertexColors:true,metalness:.16,roughness:.58,side:T.DoubleSide})
    this.far=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
    fadeMaterial(this.far,this.range)
    this.lamp=new T.MeshBasicMaterial({color:0xe6f4ff})
    this.stop=new T.MeshBasicMaterial({color:0xff311d})
    const brand=decals()
    this.print=new T.MeshBasicMaterial({map:brand.map,side:T.DoubleSide})
    this.batch('sticker',brand.geometry,this.print)
    this.batch('lamp',lightGeometry(1.208,-.376,.051,.041,.004),this.lamp)
    this.batch('brake',lightGeometry(.235,.584,.073,.028,.004),this.stop)
    for(const [name,data] of Object.entries(models)){
      if(name==='helmet')continue
      const far=name.endsWith('-far')
      this.batch(name,surface(data),far?this.far:this.body,!far)
    }
    const contact=canvasTexture(128,96,(g,w,h)=>{
      const gr=g.createRadialGradient(w/2,h/2,1,w/2,h/2,h/2)
      gr.addColorStop(0,'rgba(22,16,11,.72)')
      gr.addColorStop(.51,'rgba(20,14,9,.48)')
      gr.addColorStop(1,'rgba(16,12,10,0)')
      g.fillStyle=gr;g.fillRect(0,0,w,h)
    },false)
    const shade=new T.MeshBasicMaterial({map:contact,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2})
    this.batch('contact',new T.PlaneGeometry(.31,.43).rotateX(-Math.PI/2),shade)
    this.batch('cycle-front',lightGeometry(0,0,.057,.044,.014),this.lamp)
    this.batch('motor-front',lightGeometry(0,0,.158,.073,.018),this.lamp)
    this.batch('round-front',new T.CircleGeometry(.091,14).rotateY(Math.PI),this.lamp)
    this.batch('blink',lightGeometry(0,0,.043,.033,.026),new T.MeshBasicMaterial({color:0xffa523}))
    this.batch('motor-back',lightGeometry(0,0,.148,.038,.009),this.stop)
    for(const [name,data] of Object.entries(scooter))
      this.batch(name,surface(data),name==='distant'?this.far:this.body,name!=='distant')
  }
  get visible(){return this.group.visible}
  set visible(v){this.group.visible=!!v}
  batch(name,geometry,mat,shadow=false) {
    const mesh=this.parts[name]=new T.InstancedMesh(geometry,mat,48)
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    mesh.name=name
    mesh.castShadow=shadow
    mesh.receiveShadow=true
    clipInstances(mesh)
    mesh.count=0
    this.group.add(mesh)
  }
  add(name,matrix){
    const part=this.parts[name]
    if(part.count<part.instanceMatrix.count)part.setMatrixAt(part.count++,matrix)
  }
  at(name,base,x,y,z){
    this.add(name,local.copy(base).multiply(offset.makeTranslation(x,y,z)))
  }
  bike(s,night,t){
    const motor=s.kind==='motorcycle',id=s.model,old=id==='classic',trail=id==='trail'
    const radius=motor?.33:.342
    const type=motor?old?'chrome':'alloy':trail?'wide':'narrow'
    this.add(id+'-body',center)
    around(fork,center,0,motor?-.47:-.39,rot.makeRotationY(-s.turn))
    this.add(id+'-steer',fork)
    rot.makeRotationX(-s.roll/radius)
    wheel.copy(fork).multiply(offset.makeTranslation(0,radius,motor?-.738:-.536)).multiply(rot)
    this.add(type,wheel)
    wheel.copy(center).multiply(offset.makeTranslation(0,radius,motor?.707:.52)).multiply(rot)
    this.add(type,wheel)
    if(!motor){
      this.add('crank',around(wheel,center,.314,.062,rot.makeRotationX(-s.crank)))
      if(!s.parked)this.at('cycle-front',fork,0,trail?.987:1.081,trail?-.509:-.439)
    }else if(!s.parked){
      if(old)this.at('round-front',fork,0,.891,-.771)
      else this.at('motor-front',fork,0,.934,-.819)
      const seat=old?.78:id==='road'?.805:.859
      if(s.braking||night>.28)this.at('motor-back',center,0,seat-.025,.852)
      if(s.blinker&&t%1.12<.52){
        this.at('blink',center,s.blinker*.104,seat-.037,.861)
        this.at('blink',fork,s.blinker*(old?.151:.194),old?.862:.949,old?-.689:-.722)
      }
    }
  }
  update(life,t,night=0){
    for(const part of this.group.children)part.count=0
    const p=life.player||life.view||{x:0,z:0}
    const range=life.peopleRange||pedestrianRange[life.quality]||128
    this.range.value.set(range*.83,range)
    for(const s of life.scooters){
      const d=(s.x-p.x)**2+(s.z-p.z)**2
      if(d>range**2)continue
      const side=pushOffset(s),back=pushBack(s),u=Math.sin(s.yaw),v=Math.cos(s.yaw)
      const fall=s.fallenAt==null?0:Math.min(1,Math.max(0,(life.time-s.fallenAt)*3.3))
      const lean=s.parked?.068+1.41*fall:s.lean*s.mount
      const grade=s.rimGrade??s.grade,lift=s.rimLift??s.deckLift??0
      center.makeRotationY(-s.yaw)
      if(grade)center.multiply(rot.makeRotationX(grade))
      center.multiply(rot.makeRotationZ(lean))
      center.setPosition(s.x+v*side-u*back,(s.ground||0)+lift+.017+.222*fall,s.z+u*side+v*back)
      const motor=s.kind==='motorcycle',go=s.kind==='scooter'
      const budget=(life.quality===0?16:28)+(motor?7:0)
      if(d>budget**2){this.add(go?'distant':motor?'motor-far':'cycle-far',center);continue}
      if(d<18**2&&fall<.32){
        wheel.makeRotationY(-s.yaw)
        if(grade)wheel.multiply(rot.makeRotationX(grade))
        wheel.setPosition(center.elements[12],center.elements[13]+.034,center.elements[14])
        this.at('contact',wheel,0,0,go?-.451:motor?-.738:-.536)
        this.at('contact',wheel,0,0,go?.432:motor?.707:.52)
      }
      if(!go){this.bike(s,night,t);continue}
      this.add('deck',center)
      if(s.parked&&fall<.1)this.add('stand',center)
      if(s.braking||!s.parked&&night>.22)this.add('brake',center)
      around(fork,center,0,-.412,rot.makeRotationY(-s.turn))
      this.add('steering',fork)
      if(d<15**2)this.add('sticker',fork)
      if(!s.parked)this.add('lamp',fork)
      this.add('front',around(wheel,fork,.15,-.451,rot.makeRotationX(-s.roll/.15)))
      this.add('rear',around(wheel,center,.13,.432,rot.makeRotationX(-s.roll/.13)))
    }
    for(const part of this.group.children){
      part.visible=part.count>0
      if(part.visible)part.instanceMatrix.needsUpdate=true
    }
  }
  dispose(){
    this.group.removeFromParent()
    const mats=new Set()
    for(const part of this.group.children){
      mats.add(part.material)
      part.geometry.dispose()
      part.dispose()
    }
    for(const mat of mats){mat.map?.dispose();mat.dispose()}
  }
}
