import * as T from 'three'
import {Batch} from './mesh.js'

// Most neighbourhood geometry is a flat quad: a bay, a window or an
// architectural detail. Build its four vertices in place, reuse the normal,
// and pack colour and orientation into six bytes instead of six floats.
const palette=new Map()
const flat=[0,0,1,0,1,1,0,1]
let sharedIndices
function indices(n) {
  const size=n*1.5
  if(!sharedIndices||size>sharedIndices.length) {
    const a=sharedIndices=new Uint32Array(2**Math.ceil(Math.log2(Math.max(128,size))))
    for(let i=0,k=0;i<a.length;i+=6,k+=4){
      a[i]=k;a[i+1]=k+1;a[i+2]=k+2;a[i+3]=k;a[i+4]=k+2;a[i+5]=k+3
    }
  }
  return sharedIndices.subarray(0,size)
}
function resize(input,n) {
  const fresh=new input.constructor(n)
  fresh.set(input)
  return fresh
}
export class DistrictBatch {
  count=0
  capacity=192
  positions=new Float32Array(this.capacity*3)
  normals=new Int8Array(this.capacity*3)
  colors=new Uint8Array(this.capacity*3)
  uv=new Float32Array(this.capacity*2)
  get pos(){return this.positions.subarray(0,this.count*3)}
  get rgb(){return this.colors.subarray(0,this.count*3)}
  get tex(){return this.uv.subarray(0,this.count*2)}
  get idx(){return indices(this.count)}
  grow(){
    const n=this.capacity*=2
    this.positions=resize(this.positions,n*3)
    this.normals=resize(this.normals,n*3)
    this.colors=resize(this.colors,n*3)
    this.uv=resize(this.uv,n*2)
  }
  quad(c,a,b,d,e,t=flat,ao=1) {
    if(this.count>=this.capacity)this.grow()
    let tint=palette.get(c)
    if(!tint){tint=new T.Color(c);palette.set(c,tint)}
    const i=this.count*3,j=this.count*2
    this.count+=4
    const p=this.positions,n=this.normals,col=this.colors,uv=this.uv
    const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
    const u=d[0]-a[0],v=d[1]-a[1],w=d[2]-a[2]
    let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
    if(nx===0&&ny===0&&nz===0){
      const U=e[0]-a[0],V=e[1]-a[1],W=e[2]-a[2]
      nx=v*W-w*V;ny=w*U-u*W;nz=u*V-v*U
    }
    const inv=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1)
    const X=Math.round(nx*inv),Y=Math.round(ny*inv),Z=Math.round(nz*inv)
    p[i]=a[0];p[i+1]=a[1];p[i+2]=a[2]
    p[i+3]=b[0];p[i+4]=b[1];p[i+5]=b[2]
    p[i+6]=d[0];p[i+7]=d[1];p[i+8]=d[2]
    p[i+9]=e[0];p[i+10]=e[1];p[i+11]=e[2]
    const red=tint.r*255,green=tint.g*255,blue=tint.b*255
    for(let k=i;k<i+12;k+=3){
      const f=k<i+6?ao:1
      col[k]=red*f+.5;col[k+1]=green*f+.5;col[k+2]=blue*f+.5
      n[k]=X;n[k+1]=Y;n[k+2]=Z
    }
    for(let k=0;k<8;k++)uv[j+k]=t[k]
  }
  horizontal(c,shape,y,scale=1){
    // Roof outlines can be concave and contain courtyard rings. Reuse
    // Batch triangulation and repeat the final vertex for the index buffer.
    const temp=new Batch()
    temp.horizontal(c,shape,y,scale)
    const v=i=>temp.pos.slice(3*i,3*i+3)
    const uv=i=>temp.tex.slice(2*i,2*i+2)
    for(let i=0;i<temp.idx.length;i+=3){
      const a=temp.idx[i],b=temp.idx[i+1],d=temp.idx[i+2]
      this.quad(c,v(a),v(b),v(d),v(d),[...uv(a),...uv(b),...uv(d),...uv(d)])
    }
  }
  strip(...args){ Batch.prototype.strip.apply(this,args) }
  box(c,x,y,z,w,h,d,angle=0) { Batch.prototype.box.call(this,c,x,y,z,w,h,d,angle) }
  cylinder(c,x,y,z,r,h,top=r,n=8,angle=0) {
    const center=[x,y+h,z]
    for(let i=0;i<n;i++){
      const a=i*Math.PI*2/n+angle,b=(i+1)*Math.PI*2/n+angle
      const ax=Math.cos(a),az=Math.sin(a),bx=Math.cos(b),bz=Math.sin(b)
      const u=[x+r*ax,y,z+r*az],v=[x+r*bx,y,z+r*bz]
      const U=[x+top*ax,y+h,z+top*az],V=[x+top*bx,y+h,z+top*bz]
      this.quad(c,v,u,U,V,flat,.72)
      if(top)this.quad(c,V,U,center,center)
    }
  }
  geometry(){
    const g=new T.BufferGeometry()
    const n=this.count
    g.setAttribute('position',new T.BufferAttribute(this.pos,3))
    g.setAttribute('uv',new T.BufferAttribute(this.tex,2))
    g.setAttribute('color',new T.BufferAttribute(this.rgb,3,true))
    g.setAttribute('normal',new T.BufferAttribute(this.normals.subarray(0,n*3),3,true))
    g.setIndex(new T.BufferAttribute(n>65534?this.idx:new Uint16Array(this.idx),1))
    return g
  }
  build(mat,parent,casts=false,receives=true) {
    return Batch.prototype.build.call(this,mat,parent,casts,receives)
  }
}
