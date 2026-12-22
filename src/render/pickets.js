import * as T from 'three'
import {Batch,canvasTexture,random} from './mesh.js'
import {band,fadeMaterial} from './visibility.js'

const shape=new T.Object3D(),paint=new T.Color(),up=new T.Vector3()
function planks(){
  const b=new Batch()
  b.quad(0xffffff,[-.5,-.05,0],[.5,-.05,0],[.5,1.5,0],[-.5,1.5,0],undefined,.57)
  // The dark end grain is visible edge-on from either side. The two
  // broad faces and their metal cap are baked into the sheet.
  b.quad(0x867a6b,[-.48,-.05,-.055],[-.48,-.05,.055],[-.48,1.51,.055],[-.48,1.51,-.055],[.01,0,.035,0,.035,1,.01,1],.54)
  const map=canvasTexture(2048,320,(c,W,h)=>{
    const w=W/4
    const rng=random(6756)
    for(let i=0;i<16;i++){
      const x=i*32,top=Math.floor(rng()*6)
      const gradient=c.createLinearGradient(x,0,x+32,0)
      gradient.addColorStop(0,'#2f2922')
      gradient.addColorStop(.05,'#fff')
      gradient.addColorStop(.16,'#eae6d9')
      gradient.addColorStop(.91,'#bfc4bf')
      gradient.addColorStop(1,'#928985')
      c.fillStyle=gradient;c.fillRect(x,top,30,h)
      c.fillStyle='rgba(42,27,19,'+rng()*.23+')'
      c.fillRect(x,top,30,h)
      for(let j=0;j<93;j++){
        c.fillStyle=rng()>.3?'#44322816':'#fff3'
        c.fillRect(x+1+rng()*28,top+rng()*h,1,rng()*132)
      }
      for(const row of [42,253]){
        c.fillStyle='#372d21';c.fillRect(x+14,row,3.8,4)
        c.fillStyle='#d5dce1';c.fillRect(x+14,row,3,1)
      }
    }
    // Galvanised corrugated steel. A cut edge, folded ridges, drips
    // and exposed fasteners stay visible in the near field.
    c.fillStyle='#c2c4c0';c.fillRect(w,0,w,h)
    for(let i=0;i<16;i++){
      const x=w+i*32
      const g=c.createLinearGradient(x,0,x+32,0)
      for(const [u,color] of [[0,'#93979a'],[.09,'#fefefe'],[.18,'#ecebe9'],[.31,'#808282'],[.45,'#a4a8aa'],[1,'#c7c7c4']])g.addColorStop(u,color)
      c.fillStyle=g;c.fillRect(x,0,32,h)
      for(const y of [65,245]){
        c.fillStyle='#363231';c.fillRect(x+5,y,4,4)
        c.fillStyle='#ece6da';c.fillRect(x+4,y-1,4,3)
        c.fillStyle='#68381d42';c.fillRect(x+6,y+4,2,rng()*23)
      }
    }
    for(let i=0;i<8;i++){
      const y=i*40
      c.fillStyle='#5e5651';c.fillRect(w*2,y,w,40)
      const g=c.createLinearGradient(0,y,0,y+38)
      g.addColorStop(0,'#ddd4bc');g.addColorStop(.3,'#d1c9b9');g.addColorStop(.92,'#aea897');g.addColorStop(1,'#8e8879')
      c.fillStyle=g;c.fillRect(w*2,y,w,38)
      for(let j=0;j<90;j++){
        c.fillStyle=rng()>.3?'#4432281c':'#ffffff21'
        c.fillRect(w*2+rng()*471,y+rng()*37,rng()*210,1)
      }
      for(const x of [30,469]){
        c.fillStyle='#494341';c.fillRect(w*2+x,y+14,4,5)
        c.fillStyle='#ece6da';c.fillRect(w*2+x,y+14,4,2)
      }
    }
    for(let j=0;j<3;j++){
      const x=w*j
      c.fillStyle='#f2efe9';c.fillRect(x,0,w,3)
      c.fillStyle='#5e5853';c.fillRect(x,3,w,2)
      c.fillStyle='#403e3d';c.fillRect(x,0,24,h)
      c.fillStyle='#b0a9a0';c.fillRect(x,0,18,h)
      c.fillStyle='#e7e5df';c.fillRect(x,0,3,h)
      for(let i=0;i<525;i++){
        c.fillStyle=rng()<.72?'#412e2266':'#cec4a22b'
        const r=rng()
        c.fillRect(x+rng()*(w-5),h-4-r*r*52,1+rng()*4,7)
      }
      const dust=c.createLinearGradient(0,242,0,320)
      dust.addColorStop(0,'#45392900');dust.addColorStop(1,'#392b22b5')
      c.fillStyle=dust;c.fillRect(x,242,w,78)
    }
    // Green welded mesh panels in residential playgrounds.
    const wire=3*w
    c.fillStyle='#f0f3e8'
    for(let x=14;x<w-2;x+=19)c.fillRect(wire+x,3,4.03,h-6)
    for(let y=8;y<h-5;y+=44)c.fillRect(wire,y,w,3.67)
    c.fillRect(wire,0,13,h)
    c.fillRect(wire,2,w,5)
    c.fillRect(wire,h-13,w,6)
    c.fillStyle='#859084'
    c.fillRect(wire+8,0,5,h)
  },false)
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.49})
  material.onBeforeCompile=shader=>{
    shader.vertexShader='attribute float panelSurface;\n'+shader.vertexShader.replace(
      '#include <uv_vertex>', '#include <uv_vertex>\nvMapUv.x=(panelSurface+mix(.004,.996,vMapUv.x))/4.;')
  }
  fadeMaterial(material,band(198,281))
  return {geometry:b.geometry(),material}
}
export class Plots{
  constructor(scene){
    this.scene=scene
    this.panels=[]
  }
  update(f){
    if(!f.world.layers.plotFence)return
    if(this.last===f.focus&&f.brokenAt===this.hit&&(!f.brokenAt||f.clock-f.brokenAt>.92))return
    if(this.last!==f.focus){
      this.last=f.focus
      const {x,z}=f.focus
      this.panels=f.world.near(x,z,307,'plotFence').filter(p=>(p.x-x)**2+(p.z-z)**2<305**2)
    }
    this.hit=f.brokenAt
    if(!this.panels.length){
      if(this.mesh)this.mesh.visible=false
      return
    }
    if(!this.mesh||this.mesh.instanceMatrix.count<this.panels.length){
      this.resources??=planks()
      this.mesh?.removeFromParent();this.mesh?.dispose()
      const m=this.mesh=new T.InstancedMesh(this.resources.geometry,this.resources.material,Math.max(512,this.panels.length*2))
      this.finish=new T.InstancedBufferAttribute(new Uint8Array(m.instanceMatrix.count),1)
      this.resources.geometry.setAttribute('panelSurface',this.finish)
      m.frustumCulled=false
      m.castShadow=true;m.receiveShadow=true
      this.scene.add(m)
    }
    const m=this.mesh
    m.visible=true;m.count=0
    for(const p of this.panels){
      const key=f.history.size?'picket_'+Math.round(p.x*10)+'_'+Math.round(p.z*10):null
      if(key&&f.history.get(key)===0){
        const o=f.objects.get(key)
        if(!o?.fallen||o.fallen<0)continue
        const elapsed=Math.max(0,f.clock-o.fallen)
        if(elapsed>.84)continue
        shape.position.set(p.x,0,p.z)
        shape.scale.set(p.width,1,1)
        shape.rotation.set(0,-p.angle,0)
        shape.rotateOnWorldAxis(up.set(Math.cos(o.direction),0,-Math.sin(o.direction)),Math.min(1.54,elapsed*elapsed*6.92))
        shape.position.y=.051
        shape.scale.y=Math.min(1,(.84-elapsed)*5)
      }
      this.finish.array[m.count]=p.finish||0
      if(!key||f.history.get(key)!==0){
        const c=Math.cos(p.angle),s=Math.sin(p.angle)
        shape.matrix.set(c*p.width,0,-s,p.x,0,1,0,0,s*p.width,0,c,p.z,0,0,0,1)
      }else shape.updateMatrix()
      m.setMatrixAt(m.count,shape.matrix)
      m.setColorAt(m.count++,paint.set(p.color??0x9e774f))
    }
    this.finish.needsUpdate=true
    m.instanceMatrix.needsUpdate=true
    if(m.instanceColor)m.instanceColor.needsUpdate=true
  }
}
