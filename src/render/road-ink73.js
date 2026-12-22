import {Float32BufferAttribute} from 'three'
import {Batch,color} from './mesh.js'
import {terraceBatch} from './ground-grid.js'

// Clip in barycentric coordinates. Every output face belongs to exactly
// one asphalt triangle, including the long, oblique triangles near a bend.
function crop(poly,axis){
  if(poly.length<3)return []
  let a=poly[poly.length-1],s=a[axis]
  const out=[]
  for(const b of poly){
    const t=b[axis]
    if(s*t<0){
      const f=s/(s-t)
      const u=a[0]+(b[0]-a[0])*f,v=a[1]+(b[1]-a[1])*f
      out.push([u,v,1-u-v])
    }
    if(t>=0)out.push(b)
    a=b;s=t
  }
  return out
}

export class RoadInk extends Batch{
  baseA=[]
  baseB=[]
  // Reuse the exact padded corners and the very same tessellator as the
  // road batch. The tile remains one draw call, also for free-standing
  // markings (parking, playgrounds) which use the normal ground projection.
  over(road,first){
    this.road=road
    this.first=first
  }
  project(){
    const road=this.road,first=this.first,tile=new Batch()
    for(let i=3*first;i<3*first+12;i+=3)tile.vertex(road.pos[i],0,road.pos[i+2],color(0xffffff))
    tile.idx.push(0,1,2,0,2,3)
    terraceBatch(tile,'tar')
    const {idx,pos:p}=tile,frames=this.frames=[]
    for(let i=0;i<idx.length;i+=3){
      const a=3*idx[i],b=3*idx[i+1],c=3*idx[i+2]
      const x=p[a],z=p[a+2],s=p[b],t=p[b+2],m=p[c],n=p[c+2]
      const ux=s-x,uz=t-z,vx=m-x,vz=n-z,area=ux*vz-uz*vx
      if(Math.abs(area)<1e-9)continue
      frames.push({x,z,s,t,m,n,ux,uz,vx,vz,area,
        left:Math.min(x,s,m),top:Math.min(z,t,n),right:Math.max(x,s,m),bottom:Math.max(z,t,n)})
    }
  }
  release(){
    this.frames=undefined
    this.road=undefined
  }
  // An underpass may clip an already projected triangle a second time.
  interpolateSupport(k,a,b,f){
    if(!this.anchored(a)||!this.anchored(b))return
    this.pad()
    for(const lane of [this.baseA,this.baseB]){
      for(let j=0;j<4;j++)lane[4*k+j]=lane[4*a+j]+(lane[4*b+j]-lane[4*a+j])*f
    }
  }
  pad(){
    while(this.baseA.length<this.pos.length/3*4){
      this.baseA.push(0,0,0,0)
      this.baseB.push(0,0,0,0)
    }
  }
  quad(tint,a,b,c,d,uv,ao){
    if(this.road&&!this.frames)this.project()
    if(!this.frames||a[1]!==b[1]||a[1]!==c[1]||a[1]!==d[1])return super.quad(tint,a,b,c,d,uv,ao)
    const x0=Math.min(a[0],b[0],c[0],d[0]),x1=Math.max(a[0],b[0],c[0],d[0])
    const z0=Math.min(a[2],b[2],c[2],d[2]),z1=Math.max(a[2],b[2],c[2],d[2])
    const paint=color(tint),corners=c===d?[a,b,c]:[a,b,c,d]
    const before=this.idx.length
    for(const frame of this.frames){
      if(x1<frame.left||x0>frame.right||z1<frame.top||z0>frame.bottom)continue
      const {x,z,s,t,m,n,ux,uz,vx,vz,area}=frame
      let poly=[]
      for(const p of corners){
        const dx=p[0]-x,dz=p[2]-z
        const u=(dx*vz-dz*vx)/area,v=(dz*ux-dx*uz)/area
        poly.push([u,v,1-u-v])
      }
      for(let k=0;k<3&&poly.length>=3;k++)poly=crop(poly,k)
      if(poly.length<3)continue
      const start=this.pos.length/3
      this.pad()
      for(const [u,v] of poly){
        this.vertex(x+ux*u+vx*v,a[1],z+uz*u+vz*v,paint)
        this.baseA.push(x,z,s,t)
        this.baseB.push(m,n,u,v)
      }
      for(let i=2;i<poly.length;i++)this.idx.push(start,start+i-1,start+i)
    }
    if(before===this.idx.length)super.quad(tint,a,b,c,d,uv,ao)
  }
  anchored(i){
    const j=i*4
    return this.baseA[j]!==this.baseA[j+2]||this.baseA[j+1]!==this.baseA[j+3]
  }
  geometry(){
    this.pad()
    const g=super.geometry()
    g.setAttribute('rcBaseA',new Float32BufferAttribute(this.baseA,4))
    g.setAttribute('rcBaseB',new Float32BufferAttribute(this.baseB,4))
    return g
  }
}
