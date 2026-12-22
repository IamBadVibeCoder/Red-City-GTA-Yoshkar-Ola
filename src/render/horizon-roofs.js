import {DistrictBatch} from './district-batch.js'
import {Color,BufferAttribute,BufferGeometry} from 'three'
import {Earcut} from 'three/src/extras/Earcut.js'

// A city block can include concave apartment buildings. Retain the
// actual plan and holes in the horizon, even though details have faded out.
// Individual vertex normals and UVs must not be shared with the window walls.
const faces=new WeakMap()
const colors=new Map()
function flatRoof(shape){
  let t=faces.get(shape)
  if(!t){
    const a=Earcut.triangulate(shape.p)
    t=new Uint16Array(a.length)
    for(let i=0;i<a.length;i+=3){
      t[i]=a[i]
      t[i+1]=a[i+2]
      t[i+2]=a[i+1]
    }
    faces.set(shape,t)
  }
  return t
}
export function horizonRoof(batch,shape,h,shade){
  // Negative U encodes window lights. The large projection scale keeps
  // all roof UVs neutral, including the western suburbs and courtyards.
  if(shape.holes?.length)return batch.horizontal(shade,shape,h,1e6)
  const p=shape.p
  if(p.length===8){
    batch.quad(shade,[p[0],h,p[1]],[p[2],h,p[3]],[p[4],h,p[5]],[p[6],h,p[7]])
    return
  }
  const triangles=flatRoof(shape)
  let c=colors.get(shade)
  if(!c)colors.set(shade,c=new Color(shade))
  if(batch.appendRoof)return batch.appendRoof(p,h,c,triangles)
  const n=batch.pos.length/3
  for(let i=0;i<p.length;i+=2)batch.vertex(p[i],h,p[i+1],c)
  for(const i of triangles)batch.idx.push(n+i)
}

// Horizon walls, road strips and tree silhouettes are flat quads. Defer
// complex roofs until the other vertices are known, then append exactly
// one vertex per polygon point with a vertical normal and neutral UVs.
export class HorizonBatch extends DistrictBatch{
  roofs=[]
  roofPoints=0
  roofIndices=0
  appendRoof(p,h,c,t){
    this.roofs.push({p,h,c,t})
    this.roofPoints+=p.length/2
    this.roofIndices+=t.length
  }
  geometry(){
    if(!this.roofs.length){
      // Pond uses these bounds before the main camera's frustum pass.
      const geometry=super.geometry()
      geometry.computeBoundingSphere()
      return geometry
    }
    let k=this.count
    const n=k+this.roofPoints,quads=this.idx
    while(this.capacity<n)this.grow()
    const vertices=this.positions,normal=this.normals,col=this.colors
    const indices=new (n>65534?Uint32Array:Uint16Array)(quads.length+this.roofIndices)
    indices.set(quads)
    let j=quads.length
    for(const {p,h,c,t} of this.roofs){
      const offset=k
      const r=Math.round(c.r*255),g=Math.round(c.g*255),b=Math.round(c.b*255)
      for(let i=0;i<p.length;i+=2){
        const a=3*k++
        vertices[a]=p[i];vertices[a+1]=h;vertices[a+2]=p[i+1]
        normal[a+1]=127
        col[a]=r;col[a+1]=g;col[a+2]=b
      }
      for(const index of t)indices[j++]=offset+index
    }
    const geometry=new BufferGeometry()
    geometry.setAttribute('position',new BufferAttribute(vertices.subarray(0,n*3),3))
    geometry.setAttribute('uv',new BufferAttribute(this.uv.subarray(0,n*2),2))
    geometry.setAttribute('color',new BufferAttribute(col.subarray(0,n*3),3,true))
    geometry.setAttribute('normal',new BufferAttribute(normal.subarray(0,n*3),3,true))
    geometry.setIndex(new BufferAttribute(indices,1))
    geometry.computeBoundingSphere()
    return geometry
  }
}
