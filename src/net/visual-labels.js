import * as T from 'three'
import {Batch,clamp} from '../render/mesh.js'
import {nameColour} from './relations.js'

const teamColour={r:0xff625d,s:0x45c9ff}
const gold=0xffc159,white=0xfff8ea,ink=0x171b26
const colour=k=>teamColour[k]||gold
const projected=new T.Vector3(),tint=new T.Color(),centre=new T.Vector3(),right=new T.Vector3(),up=new T.Vector3()
const slots=64,columns=4,w=256,h=56
const solid=[.001,.999,.001,.999]

// One atlas for the entire session. Health, protection, capture and contested
// colours use tiny solid quads, so taking damage never rerasterises the text.
export class Plates {
  constructor(parent){
    const c=document.createElement('canvas')
    c.width=w*columns;c.height=h*slots/columns
    this.ctx=c.getContext('2d')
    this.ctx.fillStyle='white'
    this.ctx.fillRect(0,0,6,6)
    this.slots=new Map()
    this.frame=0
    this.bounds=new Float32Array(slots*4)
    this.idle=Array.from({length:slots-1},(_,i)=>slots-1-i)
    this.texture=new T.CanvasTexture(c)
    this.texture.colorSpace=T.SRGBColorSpace
    this.texture.generateMipmaps=false
    this.texture.minFilter=T.LinearFilter
    const mat=new T.MeshBasicMaterial({map:this.texture,depthTest:true,depthWrite:false,transparent:true,
      vertexColors:true,toneMapped:false,fog:false})
    const geo=new T.BufferGeometry(),indices=[]
    for(let i=0;i<slots*4;i++){
      const n=i*4
      indices.push(n,n+1,n+2,n,n+2,n+3)
    }
    geo.setIndex(indices)
    for(const [key,n] of [['position',3],['uv',2],['color',3]]){
      const attr=new T.BufferAttribute(new Float32Array(slots*16*n),n)
      geo.setAttribute(key,attr.setUsage(T.DynamicDrawUsage))
    }
    this.mesh=new T.Mesh(geo,mat)
    this.mesh.frustumCulled=false
    this.mesh.renderOrder=10
    parent.add(this.mesh)
  }
  begin(camera,mobile,viewer){
    this.viewer=viewer
    this.mobile=mobile
    this.count=0
    this.used=0
    this.dirty=false
    this.camera=camera
    this.frame++
    right.setFromMatrixColumn(camera.matrixWorld,0)
    up.setFromMatrixColumn(camera.matrixWorld,1)
  }
  text(key,name,team,nick){
    let plate=this.slots.get(key)
    if(!plate){
      // Keep recently offscreen labels warm. Turning around must not
      // upload the whole atlas every time a name crosses a frustum edge.
      if(!this.idle.length){
        let oldest
        for(const [id,tile] of this.slots){
          if(!oldest||tile.last<oldest.last)oldest={id,last:tile.last,i:tile.i}
        }
        if(!oldest||oldest.last===this.frame)return
        this.slots.delete(oldest.id)
        this.idle.push(oldest.i)
      }
      this.slots.set(key,plate={i:this.idle.pop()})
    }
    plate.last=this.frame
    if(plate.uv&&plate.name===name&&plate.team===team&&plate.nick===nick)return plate
    plate.nick=nick
    plate.name=name;plate.team=team
    const ctx=this.ctx,x=plate.i%columns*w,y=Math.floor(plate.i/columns)*h
    ctx.clearRect(x,y,w,h)
    ctx.font='bold 32px sans-serif'
    const width=plate.width=Math.min(w-6,Math.ceil(ctx.measureText(name).width)+43)
    ctx.fillStyle='rgba(12,16,24,.9)'
    ctx.fillRect(x+2,y+2,width,51)
    ctx.fillStyle=nick||'#'+tint.setHex(colour(team)).getHexString()
    ctx.fillRect(x+2,y+2,9,51)
    ctx.fillStyle=nick||'#fff9eb'
    ctx.textBaseline='middle'
    ctx.fillText(name,x+23,y+27,width-36)
    const W=ctx.canvas.width,H=ctx.canvas.height
    plate.uv=[(x+2)/W,1-(y+53)/H,(x+2+width)/W,1-(y+2)/H]
    this.dirty=true
    return plate
  }
  rect(l,b,r,t,hex,uv=solid){
    const {position,color,uv:coord}=this.mesh.geometry.attributes
    tint.setHex(hex)
    for(let j=0;j<4;j++){
      const i=this.count++,u=j===1||j===2
      const x=u?r:l,y=j>1?t:b
      position.setXYZ(i,centre.x+x*right.x+y*up.x,centre.y+x*right.y+y*up.y,centre.z+x*right.z+y*up.z)
      color.setXYZ(i,tint.r,tint.g,tint.b)
      coord.setXY(i,uv[u?2:0],uv[j>1?3:1])
    }
  }
  add(key,subject,altitude,distance,zone=false,seat=0,anchor=subject){
    if(this.count>=(slots-1)*16)return
    const team=zone?subject.owner:subject.team,nick=zone?null:nameColour(this.viewer,team)
    const accent=zone?colour(team):parseInt(nick.slice(1),16)
    centre.set(anchor.x,altitude,anchor.z)
    const k=distance/this.camera.projectionMatrix.elements[5]
    const height=k*(this.mobile?1.64:1.13)*(zone?.068:clamp(.065-distance*.00057,.046,.061))
    if(seat){
      // Offset in the camera plane so passengers stay legible in a turn.
      // Busy buses wrap after four names instead of growing off the top.
      const col=Math.floor(seat/4),scale=distance>43?k*.022:height
      centre.addScaledVector(up,(seat%4)*scale*1.35)
      centre.addScaledVector(right,(col%2?1:-1)*Math.ceil(col/2)*scale*5.2)
    }
    projected.copy(centre).project(this.camera)
    if(projected.z< -1||projected.z>1||Math.abs(projected.x)>1.21||Math.abs(projected.y)>1.12)return
    if(!zone&&distance>43){
      const r=k*.010
      this.rect(-r,0,r,r*2,accent)
      return
    }
    const name=zone?(subject.hot?'★ ':'')+subject.name:subject.name
    const tile=this.text(key,name,team,nick)
    if(!tile)return
    const half=height*tile.width/102
    // A dense group in a street should not turn into a wall of text.
    const ww=half/(k*this.camera.aspect),hh=height/k
    const l=projected.x-ww,r=projected.x+ww,b=projected.y-hh*.2,t=projected.y+hh
    const box=this.bounds
    for(let i=0;i<this.used;i+=4){
      if(l<box[i+1]&&r>box[i]&&b<box[i+3]&&t>box[i+2])return
    }
    box[this.used++]=l;box[this.used++]=r;box[this.used++]=b;box[this.used++]=t
    this.rect(-half,0,half,height,zone?white:0xffffff,tile.uv)
    const value=zone?subject.progress:subject.hp
    if(value>0||!zone){
      const bar=height*.156
      this.rect(-half,-bar,half,0,ink)
      if(value>0)this.rect(-half,-bar,-half+half*2*Math.min(1,value/100),0,
        zone?colour(subject.capture):subject.shield?gold:accent)
    }
  }
  finish(){
    if(this.dirty)this.texture.needsUpdate=true
    this.mesh.visible=this.count>0
    if(!this.count)return
    const g=this.mesh.geometry
    g.setDrawRange(0,this.count/4*6)
    for(const a of Object.values(g.attributes)){
      a.clearUpdateRanges()
      a.addUpdateRange(0,this.count*a.itemSize)
      a.needsUpdate=true
    }
  }
  dispose(){
    this.mesh.removeFromParent()
    this.mesh.geometry.dispose()
    this.mesh.material.dispose()
    this.texture.dispose()
  }
}

// The low broken line remains visible from the street without a tall
// translucent cylinder obscuring gunfights. The centre has a smaller target.
function districtRing(){
  const b=new Batch()
  const at=(a,r)=>[Math.cos(a)*r,0,Math.sin(a)*r]
  for(let i=0;i<96;i++){
    const a=i*Math.PI/48,d=Math.PI/48
    const stripe=(r,l,len)=>b.quad(0xffffff,at(a,r),at(a,l),at(a+len,l),at(a+len,r))
    stripe(.992,1,d)
    if(i%4===0)stripe(.969,.992,d*.36)
    if(i%4<3)stripe(.058,.065,d)
  }
  return b.geometry()
}

export class Boundaries {
  constructor(parent){
    this.geometry=districtRing()
    this.parent=parent
    this.rings=[]
  }
  draw(g,plates){
    let count=0
    const {camera}=plates
    if(!g.room)for(const z of g.net.zones||[]){
      const d=Math.hypot(z.x-camera.position.x,z.z-camera.position.z)
      if(d>164)continue
      let ring=this.rings[count]
      if(!ring){
        const mat=new T.MeshBasicMaterial({transparent:true,opacity:.8,depthWrite:false,
          polygonOffset:true,polygonOffsetFactor:-1,side:T.DoubleSide,toneMapped:false})
        mat.forceSinglePass=true
        ring=new T.Mesh(this.geometry,mat)
        this.rings.push(ring)
        this.parent.add(ring)
      }
      count++
      ring.visible=true
      ring.position.set(z.x,.123,z.z)
      ring.scale.setScalar(z.radius)
      ring.material.color.setHex(colour(z.owner))
      if(z.capture&&z.progress)ring.material.color.lerp(tint.setHex(colour(z.capture)),.52+.39*Math.sin(g.t*5))
      ring.material.opacity=z.hot?.83+.16*Math.sin(g.t*4):.81
      if(d>4.5&&d<136)plates.add('z'+z.id,z,3.55,d,true)
    }
    for(let i=count;i<this.rings.length;i++)this.rings[i].visible=false
  }
  dispose(){
    this.geometry.dispose()
    for(const ring of this.rings){
      ring.removeFromParent()
      ring.material.dispose()
    }
  }
}
