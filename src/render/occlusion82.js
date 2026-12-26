import {Vector3,DoubleSide,DataUtils,Matrix4} from 'three'
import {terrainNode} from '../geo/elevation.js'
import grid from '../geo/relief-grid.json' with {type:'json'}

// Extract only vertical opaque wall panels from the actual finished mesh.
// Join floors only across exact shared edges. A missing shop bay, passage
// or a single broken seam splits the occluder. Never use footprint bounds.
const walls=new WeakMap()
export function facade(mesh,ranges,step,touches){
  const pos=mesh.geometry.attributes.position.array
  const columns=[],open=new Map()
  for(let i=0;i<pos.length;i+=12){
    const x=pos[i],z=pos[i+2],X=pos[i+3],Z=pos[i+5]
    if(x!==pos[i+9]||z!==pos[i+11]||X!==pos[i+6]||Z!==pos[i+8])continue
    if((X-x)**2+(Z-z)**2<2.25)continue
    const a=pos[i+1],b=pos[i+4],A=pos[i+10],B=pos[i+7]
    if(A-a<1.6||B-b<1.6)continue
    const id=x*65536+z,block=Math.floor((i/2)/step)
    let w=open.get(id)
    if(w&&w.x===x&&w.z===z&&w.X===X&&w.Z===Z&&w.A===a&&w.B===b){
      w.end=block;w.A=A;w.B=B;w.left.push(A);w.right.push(B)
    }else{
      w={x,z,X,Z,a,b,A,B,start:block,end:block,left:[a,A],right:[b,B]}
      columns.push(w)
      open.set(id,w)
    }
  }
  const spans=[]
  let prev,span
  for(const w of columns){
    if(w.A-w.a<4||w.B-w.b<4)continue
    if(!prev||prev.X!==w.x||prev.Z!==w.z||
      prev.right.length!==w.left.length||prev.right.some((v,i)=>v!==w.left[i])||
      Math.abs((w.X-w.x)*span.nz-(w.Z-w.z)*span.nx)>.004||
      (w.X-w.x)*span.nx+(w.Z-w.z)*span.nz<=0||
      Math.abs((w.X-span.x)*span.nz-(w.Z-span.z)*span.nx)>.012){
      const len=Math.hypot(w.X-w.x,w.Z-w.z)
      span={x:w.x,z:w.z,nx:(w.X-w.x)/len,nz:(w.Z-w.z)/len,cols:[]}
      spans.push(span)
    }
    prev=w
    span.cols.push(w)
  }
  const keep=spans.filter(s=>{
    const v=s.cols.at(-1),dx=v.X-s.x,dz=v.Z-s.z
    s.cx=s.x+dx/2;s.cz=s.z+dz/2;s.size=Math.hypot(dx,dz)*.5
    return s.size>2.8
  })
  // Floor-by-floor records are only needed while checking shared seams.
  for(const s of keep)for(const col of s.cols)col.left=col.right=null
  if(keep.length)walls.set(mesh,{groups:keep,ranges,touches})
}

// The relief texture is bilinearly filtered. Its sampled value at every
// vertex lies within the node extrema. Bound a little more than the XZ box,
// including the case where the shader blends back to the camera tangent.
const heightCache=new Map()
export function envelope(x,z,X,Z,result,k){
  if(X-x>160||Z-z>160){result[k]=-1000;result[k+1]=1000;return}
  const i=Math.floor((x-grid.x)/grid.step),j=Math.floor((z-grid.z)/grid.step)
  const I=Math.ceil((X-grid.x)/grid.step),J=Math.ceil((Z-grid.z)/grid.step)
  const key=((i*2048+j)*8+I-i)*8+J-j
  let pair=heightCache.get(key)
  if(!pair){
    let lo=Infinity,hi=-Infinity
    for(let b=j;b<=J;b++)for(let a=i;a<=I;a++){
      const v=terrainNode(a,b)
      lo=Math.min(lo,v);hi=Math.max(hi,v)
    }
    pair=[lo-.35,hi+.35]
    heightCache.set(key,pair)
  }
  result[k]=pair[0];result[k+1]=pair[1]
}

function displacement(x,z,u){
  const c=u.rcPlane.value,t=u.rcTilt.value,dx=x-c.x,dz=z-c.y
  const f=Math.min(1,Math.max(0,(Math.sqrt(dx*dx+dz*dz)-t.z)/(t.w-t.z)))
  if(!f)return 0
  const data=u.rcElevations.value.image.data
  const i=(x-grid.x)/grid.step,j=(z-grid.z)/grid.step
  const k=Math.floor(j)*grid.w+Math.floor(i),a=i-Math.floor(i),b=j-Math.floor(j)
  const float=DataUtils.fromHalfFloat
  const v=(float(data[k])*(1-a)+float(data[k+1])*a)*(1-b)+
    (float(data[k+grid.w])*(1-a)+float(data[k+grid.w+1])*a)*b
  return f*f*(3-2*f)*(v+96-c.z-dx*t.x-dz*t.y)
}

// Relative to the eye, P = alpha A + beta B is inside the horizontal
// wedge if both coefficients are positive. Their sum is the depth ratio.
export function makeCone(x,z,X,Z,bottom,top){
  let det=x*Z-z*X
  if(det<0){[x,X]=[X,x];[z,Z]=[Z,z];det=-det}
  const width=Math.hypot(X-x,Z-z)
  if(!(bottom<0&&top>0&&det>width*3&&width>=5))return null
  return {a:Z/det,b:-X/det,c:-z/det,d:x/det,bottom,top,
    score:(top-bottom)*det/((x*x+z*z)*(X*X+Z*Z))**.75}
}

const point=new Vector3(),identity=new Matrix4()
const cones=[],views=new WeakMap()
export const screen={cones,eye:null,removed:0}
// The renderer owns a different Frustum object and reuses it across
// passes. Never apply the street camera's limits to another view.
export function streetView(frustum){
  const view=screen.eye&&views.get(screen.eye)
  if(!view||view.scene?.overrideMaterial)return false
  for(let i=0;i<6;i++)if(!view.frustum.planes[i].equals(frustum.planes[i]))return false
  return true
}
export function collect(terrain,camera,frustum,uniforms){
  cones.length=0
  screen.eye=null;screen.removed=0
  if(!camera.isPerspectiveCamera||camera.isArrayCamera)return
  screen.eye=camera
  views.set(camera,{frustum,scene:terrain.scene})
  const near=frustum.planes[5],eye=camera.position,c=uniforms.rcPlane.value,t=uniforms.rcTilt.value
  screen.x=eye.x;screen.z=eye.z;screen.y=eye.y;screen.h=c.z;screen.tx=t.x;screen.tz=t.y
  for(const {mesh:tile} of terrain.active.values()){
    if(!tile.visible||tile.parent&&!tile.parent.visible||!tile.matrix.equals(identity))continue
    for(const mesh of tile.children){
      const info=walls.get(mesh)
      if(!info||!mesh.visible||!mesh.layers.test(camera.layers)||!mesh.matrix.equals(identity))continue
      const {groups,ranges,touches}=info
      const m=mesh.material
      if(!m.visible||m.side!==DoubleSide||m.transparent||m.wireframe||!m.depthWrite||!m.depthTest||m.alphaTest||m.clippingPlanes?.length)continue
      for(const group of groups){
        if((group.cx-eye.x)**2+(group.cz-eye.z)**2>(group.size+95)**2)continue
        let first,last,low=-Infinity,high=Infinity
        for(const v of group.cols){
          const x=v.x-eye.x,z=v.z-eye.z,X=v.X-eye.x,Z=v.Z-eye.z
          // A building can separately lose the first and last coarse
          // ranges to the unprojected frustum. Both endpoint groups must
          // survive, which also retains all the groups between them.
          if(x*x+z*z>110**2||X*X+Z*Z>110**2||
              !touches(frustum,ranges.list,v.start)||
              (v.start!==v.end&&!touches(frustum,ranges.list,v.end))||
              !frustum.containsPoint(point.set((v.x+v.X)*.5,(v.a+v.b+v.A+v.B)*.25,(v.z+v.Z)*.5))){
            if(first)break
            continue
          }
          const da=displacement(v.x,v.z,uniforms),db=displacement(v.X,v.Z,uniforms)
          const bot=Math.max(v.a+da,v.b+db)-eye.y+.35,cap=Math.min(v.A+da,v.B+db)-eye.y-.35
          // Reject any panel that might intersect the actual near clip
          // plane after the terrain shader displaces its endpoints.
          if(!(bot<0&&cap>0&&cap<75&&bot>-75)||
              near.distanceToPoint(point.set(v.x,v.a+da,v.z))<.45||
              near.distanceToPoint(point.set(v.X,v.b+db,v.Z))<.45||
              near.distanceToPoint(point.set(v.x,v.A+da,v.z))<.45||
              near.distanceToPoint(point.set(v.X,v.B+db,v.Z))<.45){
            if(first)break
            continue
          }
          if(!first)first=v
          last=v
          low=Math.max(low,bot);high=Math.min(high,cap)
        }
        if(!first)continue
        const cone=makeCone(first.x-eye.x,first.z-eye.z,last.X-eye.x,last.Z-eye.z,low,high)
        if(cone)cones.push(cone)
      }
    }
  }
  if(!cones.length)return
  cones.sort((a,b)=>b.score-a.score)
  if(cones.length>5)cones.length=5
}

export function blocked(ctx,h,v,i){
  const k=i*4
  const x=h[k]-ctx.x,z=h[k+1]-ctx.z,X=h[k+2]-ctx.x,Z=h[k+3]-ctx.z
  for(let j=0;j<ctx.cones.length;j++){
    const q=ctx.cones[j]
    const a=q.a*(q.a>0?x:X)+q.b*(q.b>0?z:Z)
    if(a<.018)continue
    const b=q.c*(q.c>0?x:X)+q.d*(q.d>0?z:Z)
    if(b<.018)continue
    const u=q.a+q.c,w=q.b+q.d
    const scale=(u*(u>0?x:X)+w*(w>0?z:Z))*.986
    if(scale<1.06)continue
    const upper=ctx.tx*(ctx.tx>0?X:x)+ctx.tz*(ctx.tz>0?Z:z)
    const lower=ctx.tx*(ctx.tx>0?x:X)+ctx.tz*(ctx.tz>0?z:Z)
    if(v[k]-ctx.y+Math.min(0,v[k+2]-ctx.h-upper)<=q.bottom*scale)continue
    if(v[k+1]-ctx.y+Math.max(0,v[k+3]-ctx.h-lower)>=q.top*scale)continue
    ctx.removed++
    return true
  }
  return false
}
