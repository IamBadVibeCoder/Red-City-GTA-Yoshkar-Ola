import {BufferAttribute,BufferGeometry,Float32BufferAttribute,Mesh} from 'three'
import {Earcut} from 'three/src/extras/Earcut.js'
import {Batch,color} from './mesh.js'

// Recentring the ground changes which terraces are visible, but the
// original polygons from the area and shoreline layers are immutable.
// Retain only their triangulation. Cutaways, height, colour and UVs are
// still generated independently for each surface.
const polygons=new WeakMap()
function outline(ring){
  const n=ring.length
  return n>4&&ring[0]===ring[n-2]&&ring[1]===ring[n-1]?ring.slice(0,-2):ring
}
function polygon(shape){
  let saved=polygons.get(shape)
  if(saved)return saved
  let points=outline(shape.p)
  const holes=[]
  if(shape.holes?.length){
    points=Array.from(points)
    for(const ring of shape.holes){
      holes.push(points.length/2)
      for(const value of outline(ring))points.push(value)
    }
  }
  const indices=Earcut.triangulate(points,holes)
  saved={points,indices}
  if(points.length>=24)polygons.set(shape,saved)
  return saved
}

// Preserve the Float32 rounding, cross product order and normalisation
// of BufferGeometry.computeVertexNormals. One ground mesh can cover
// multiple square kilometres. Allow its creation to span several frames
// without attaching partial geometry or changing the index order.
function* normals(g){
  const p=g.attributes.position.array,index=g.index.array
  const n=new Float32Array(p.length)
  for(let start=0;start<index.length;start+=12288){
    const end=Math.min(start+12288,index.length)
    for(let i=start;i<end;i+=3){
      const a=index[i]*3,b=index[i+1]*3,c=index[i+2]*3
      const x=p[c]-p[b],y=p[c+1]-p[b+1],z=p[c+2]-p[b+2]
      const u=p[a]-p[b],v=p[a+1]-p[b+1],w=p[a+2]-p[b+2]
      const nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
      n[a]+=nx;n[a+1]+=ny;n[a+2]+=nz
      n[b]+=nx;n[b+1]+=ny;n[b+2]+=nz
      n[c]+=nx;n[c+1]+=ny;n[c+2]+=nz
    }
    yield
  }
  for(let start=0;start<n.length;start+=24576){
    const end=Math.min(start+24576,n.length)
    for(let i=start;i<end;i+=3){
      const x=n[i],y=n[i+1],z=n[i+2]
      const scale=1/(Math.sqrt(x*x+y*y+z*z)||1)
      n[i]=x*scale;n[i+1]=y*scale;n[i+2]=z*scale
    }
    yield
  }
  const attribute=new BufferAttribute(n,3)
  attribute.needsUpdate=true
  g.setAttribute('normal',attribute)
}

export class AreaBatch extends Batch{
  horizontal(c,shape,y,scale=1){
    const {points,indices}=polygon(shape)
    const tint=color(c),base=this.pos.length/3
    for(let i=0;i<points.length;i+=2){
      const x=points[i],z=points[i+1]
      this.vertex(x,y,z,tint,x/scale,-z/scale)
    }
    for(let i=0;i<indices.length;i+=3)this.idx.push(base+indices[i],base+indices[i+2],base+indices[i+1])
  }
  *buildSurface(material,parent,casts){
    if(this.pos.length<4096*3)return this.build(material,parent,casts)
    const g=new BufferGeometry()
    yield
    g.setAttribute('position',new Float32BufferAttribute(this.pos,3))
    g.setAttribute('color',new Float32BufferAttribute(this.rgb,3))
    g.setAttribute('uv',new Float32BufferAttribute(this.tex,2))
    yield
    g.setIndex(this.idx)
    yield* normals(g)
    g.computeBoundingSphere()
    yield
    const mesh=new Mesh(g,material)
    mesh.castShadow=casts
    mesh.receiveShadow=true
    parent.add(mesh)
    return mesh
  }
}
