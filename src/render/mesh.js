import * as T from 'three'

const palette = new Map()
export const color = c => {
  if (palette.has(c)) return palette.get(c)
  let result = new T.Color(c)
  palette.set(c,result)
  return result
}
export function random(seed) {
  let n = (seed|0) ^ 0x7d1f6b49
  return () => {
    n ^= n << 13
    n ^= n >>> 17
    n ^= n << 5
    return (n>>>0)/4294967296
  }
}
export const clamp = (v,lo,hi) => Math.min(hi,Math.max(lo,v))
export const mix = (x,y,f) => x + (y-x)*f
export const bearing = (a,b) => Math.atan2(b.x-a.x,a.z-b.z)
export const wrap = a => Math.atan2(Math.sin(a),Math.cos(a))
const flat = [0,0,1,0,1,1,0,1]
const temp = new T.Color()
export const shade = (c,f) => temp.copy(color(c)).multiplyScalar(f).getHex()
function points(p) {
  const arr = []
  for (let i=0;i<p.length;i+=2) arr.push(new T.Vector2(p[i],p[i+1]))
  return arr
}
// Static geometry is grouped by surface so individual cornices, windows and
// road segments don't consume separate draw calls.
export class Batch {
  pos=[]; rgb=[]; tex=[]; idx=[]
  vertex(x,y,z,c,u=0,v=0,m=1) {
    this.pos.push(x,y,z)
    this.rgb.push(c.r*m,c.g*m,c.b*m)
    this.tex.push(u,v)
  }
  quad(c,a,b,d,e,uv=flat,ao=1) {
    const n=this.pos.length/3, col=color(c)
    this.vertex(...a,col,uv[0],uv[1],ao)
    this.vertex(...b,col,uv[2],uv[3],ao)
    this.vertex(...d,col,uv[4],uv[5])
    this.vertex(...e,col,uv[6],uv[7])
    this.idx.push(n,n+1,n+2,n,n+2,n+3)
  }
  // Local right is (cos(angle),sin(angle)) in the XZ plane.
  box(c,x,y,z,w,h,d,angle=0) {
    const sx=Math.sin(angle),cx=Math.cos(angle)
    const u=w*cx/2,v=w*sx/2,r=-d*sx/2,s=d*cx/2,t=y+h/2,l=y-h/2
    const a=[x-u-r,l,z-v-s],b=[x+u-r,l,z+v-s],f=[x+u+r,l,z+v+s],g=[x-u+r,l,z-v+s]
    const A=[a[0],t,a[2]],B=[b[0],t,b[2]],F=[f[0],t,f[2]],G=[g[0],t,g[2]]
    this.quad(c,b,a,A,B,flat,.8)
    this.quad(c,f,b,B,F,flat,.8)
    this.quad(c,g,f,F,G,flat,.8)
    this.quad(c,a,g,G,A,flat,.8)
    this.quad(c,A,G,F,B)
    this.quad(c,b,f,g,a)
  }
  cylinder(c,x,y,z,r,h,top=r,n=8,angle=0) {
    const col=color(c)
    for (let i=0;i<n;++i) {
      const a=i*Math.PI*2/n+angle,b=(i+1)*Math.PI*2/n+angle
      const ax=Math.cos(a),az=Math.sin(a),bx=Math.cos(b),bz=Math.sin(b)
      const u=[x+r*ax,y,z+r*az],v=[x+r*bx,y,z+r*bz]
      const U=[x+top*ax,y+h,z+top*az],V=[x+top*bx,y+h,z+top*bz]
      this.quad(c,v,u,U,V,flat,.72)
      if(top) {
        const k=this.pos.length/3
        this.vertex(...V,col); this.vertex(...U,col); this.vertex(x,y+h,z,col)
        this.idx.push(k,k+1,k+2)
      }
    }
  }
  horizontal(c,shape,y,scale=1) {
    const outer=points(shape.p),holes=(shape.holes||[]).map(points)
    const triangles=T.ShapeUtils.triangulateShape(outer,holes)
    const col=color(c),n=this.pos.length/3
    for(const ring of [outer,...holes])for (const p of ring) this.vertex(p.x,y,p.y,col,p.x/scale,-p.y/scale)
    for(const [a,b,d] of triangles)this.idx.push(n+a,n+d,n+b)
  }
  strip(c,x1,z1,x2,z2,width,y,repeat=4,extend=0,slide=0) {
    const dx=x2-x1,dz=z2-z1,len=Math.hypot(dx,dz)
    if(len<.001)return
    const u=dx/len,v=dz/len,l=slide-width*.5,r=l+width
    x1-=u*extend;z1-=v*extend;x2+=u*extend;z2+=v*extend
    this.quad(c,[x1-v*l,y,z1+u*l],[x1-v*r,y,z1+u*r],[x2-v*r,y,z2+u*r],[x2-v*l,y,z2+u*l],
      [0,0,width/repeat,0,width/repeat,len/repeat,0,len/repeat])
  }
  geometry() {
    const g=new T.BufferGeometry()
    for (const [k,v,n] of [['position',this.pos,3],['color',this.rgb,3],['uv',this.tex,2]]) g.setAttribute(k,new T.Float32BufferAttribute(v,n))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    return g
  }
  build(mat,parent,casts=false,receives=true) {
    if(!this.pos.length)return null
    const o=new T.Mesh(this.geometry(),mat)
    o.castShadow=casts
    o.receiveShadow=receives
    parent.add(o)
    return o
  }
}
export function canvasTexture(w,h,paint,repeat=true) {
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  paint(c.getContext('2d'),w,h)
  const tx=new T.CanvasTexture(c)
  tx.colorSpace=T.SRGBColorSpace
  if(repeat)tx.wrapS=tx.wrapT=T.RepeatWrapping
  tx.anisotropy=4
  return tx
}
export function disposeGroup(group) {
  group.removeFromParent()
  group.traverse(o=>{
    if(o.userData.ownMaterial){o.material.map?.dispose();o.material.dispose()}
    if(o.isMesh && !o.userData.shared)o.geometry.dispose()
    if(o.isInstancedMesh) o.dispose()
  })
}
