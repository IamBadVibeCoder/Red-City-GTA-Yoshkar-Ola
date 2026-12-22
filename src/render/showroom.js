import {Color,Scene,PerspectiveCamera,WebGLRenderTarget,DirectionalLight,HemisphereLight,
        SRGBColorSpace,PlaneGeometry,Mesh,MeshBasicMaterial,CanvasTexture} from 'three'
import {makeCar,poseCar,disposeCar} from '../vehicles/index.js'
import {vehicleLength,vehicleWidth} from '../life/math.js'
import {specFor} from '../vehicles/handling.js'

// Reuse the game's context while the game is paused. Only a change of
// selection, paint or angle requests a frame. Nothing runs in the background.
export class Showroom {
  constructor(g,canvas,portrait=false){
    const graphics=g.graphics
    const width=canvas.width=portrait?(g.mobile?252:416):(g.mobile?418:620)
    const height=canvas.height=Math.round(width*(portrait?1.38:.526))
    this.renderer=graphics.renderer
    if(portrait)this.cast=graphics.cast
    const scene=this.scene=new Scene()
    scene.environment=graphics.scene.environment
    scene.environmentIntensity=.83
    scene.background=new Color(0x29303a)
    this.canvas=canvas
    this.ctx=canvas.getContext('2d',{alpha:false})
    this.pixels=this.ctx.createImageData(width,height)
    this.data=new Uint8Array(this.pixels.data.buffer)
    this.target=new WebGLRenderTarget(width,height,{samples:g.mobile?0:2,colorSpace:SRGBColorSpace})
    this.camera=new PerspectiveCamera(27,width/height,.07,64)
    const key=new DirectionalLight(0xffefd7,2.52)
    key.position.set(3.2,5,-4)
    const rim=new DirectionalLight(0xffc48a,3.8)
    rim.position.set(-5.3,1.9,3.2)
    scene.add(key,rim,new HemisphereLight(0xfff9f1,0x956650,1.55))
    const strip=document.createElement('canvas')
    strip.width=strip.height=144
    const c=strip.getContext('2d')
    const tint=c.createRadialGradient(72,72,0,72,72,72)
    for(const [a,b] of [[0,'#000000f5'],[.46,'#000000e0'],[.72,'#0000006c'],[1,'#00000000']])tint.addColorStop(a,b)
    c.fillStyle=tint
    c.fillRect(0,0,144,144)
    this.pad=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({transparent:true,map:new CanvasTexture(strip),depthWrite:false}))
    this.pad.rotation.x=-Math.PI*.5
    scene.add(this.pad)
    this.yaw=-.876
    canvas.onpointerdown=e=>{
      canvas.setPointerCapture(e.pointerId)
      this.start={x:e.clientX,angle:this.yaw}
    }
    canvas.onpointermove=e=>{
      if(!canvas.hasPointerCapture(e.pointerId)||!this.start)return
      this.yaw=this.start.angle+(this.start.x-e.clientX)/canvas.clientWidth*5.6
      this.schedule()
    }
    canvas.onpointercancel=canvas.onlostpointercapture=()=>{this.start=null}
  }
  preview(outfit,barber){
    if(!this.subject){
      this.subject={x:0,z:0,yaw:0,appearance:'Даня',barber,seatLOD:0,hp:100,speed:0}
      this.figure=this.cast.create(this.subject)
      this.scene.add(this.figure)
      this.pad.scale.set(1.7,1.3,1)
      this.centre=.939
      this.size=4.34
      this.yaw=-.233
    }
    this.subject.outfit=outfit
    this.subject.barber=barber
    this.cast.pose(this.figure,this.subject,0,0)
    this.schedule()
  }
  choose(source){
    disposeCar(this.model)
    const car={...source,x:0,z:0,yaw:0,speed:0,parked:true,driven:false,hp:source.hp??100,quality:2}
    this.model=makeCar(car)
    poseCar(this.model,car,.16,.12)
    this.scene.add(this.model)
    const spec=specFor(car)
    const high=spec.height||(car.variant===2?2.135:1.482)
    this.centre=high*.478
    this.size=Math.max(vehicleLength(car)*1.417,high*3.5)
    this.pad.scale.set(vehicleWidth(car)*1.92,vehicleLength(car)*1.58,1)
    this.schedule()
  }
  schedule(){
    if(!this.frame)this.frame=requestAnimationFrame(()=>{this.frame=null;this.draw()})
  }
  draw(){
    const {size,yaw,camera,renderer:r,scene,target,canvas}=this
    if(!canvas.isConnected||r.getContext().isContextLost())return
    camera.position.set(size*Math.sin(yaw),this.centre+size*(this.figure?.088:.216),-size*Math.cos(yaw))
    camera.lookAt(0,this.centre,0)
    const old=r.getRenderTarget()
    try{
      r.setRenderTarget(target)
      r.clear()
      r.render(scene,camera)
    }finally{
      r.setRenderTarget(old)
    }
    r.readRenderTargetPixels(target,0,0,canvas.width,canvas.height,this.data)
    this.ctx.putImageData(this.pixels,0,0)
    canvas.dataset.ready='true'
  }
  dispose(){
    if(this.frame)cancelAnimationFrame(this.frame)
    disposeCar(this.model)
    if(this.figure)this.cast.dispose(this.figure)
    this.pad.geometry.dispose()
    this.pad.material.map.dispose()
    this.pad.material.dispose()
    this.target.dispose()
  }
}
