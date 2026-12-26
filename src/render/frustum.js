import {blocked,screen,facade,envelope,streetView} from './occlusion82.js'
import {Box3,Matrix4,Sphere} from 'three'
import {Footprint} from './footprint.js'

// The index order groups windows by facade and props by street. Preserve
// this order (including depth ties) when omitting off-screen geometry.
const depthViews=new WeakSet()
const spans=new WeakMap()
const identity=new Matrix4()
const sphere=new Sphere(),transform=new Matrix4()
// Small spans keep geometry behind the camera out of the street, shadow
// and reflection passes. Pack bounds into a single buffer to avoid thousands
// of extra Vector3 objects on every neighbourhood change.
const step=3*48
const minGap=step*3
const strip=step/4
const sample=new Box3()
function touches(frustum,list,i){
  const n=i*6
  sample.min.fromArray(list,n)
  sample.max.fromArray(list,n+3)
  return frustum.intersectsBox(sample)
}

// These groups contain only completed city tiles with world-space vertices.
// Keep matrixWorld updates enabled for reparenting and forced updates.
export function staticTile(tile){
  for(const child of tile.children){
    if(!child.isMesh||child.isInstancedMesh||child.isSkinnedMesh||child.children.length)continue
    child.updateMatrix()
    child.matrixAutoUpdate=false
  }
  tile.updateMatrix()
  tile.matrixAutoUpdate=false
  return tile
}

export function trackDepth(light){
  depthViews.add(light.shadow.getFrustum())
}

function blocks(g,margin,pad=margin,occludable=false){
  const pos=g.attributes.position.array,idx=g.index.array
  const whole=new Box3(),list=new Float64Array(6*Math.ceil(idx.length/step))
  // Keep the original three-dimensional bounds for sun and coarse tests.
  // Four narrower XZ ranges let the eye drop individual hidden facades
  // without tightening the vertical test on terrain displaced by shaders.
  const horizontal=new Float32Array(4*Math.ceil(idx.length/strip))
  const vertical=occludable?new Float32Array(horizontal.length):null
  const box=new Box3(),coarse=new Box3()
  let offset=0
  for(let start=0;start<idx.length;start+=strip){
    box.makeEmpty()
    const low=box.min,high=box.max
    const end=Math.min(start+strip,idx.length)
    for(let i=start;i<end;i++){
      const n=idx[i]*3,x=pos[n],y=pos[n+1],z=pos[n+2]
      if(x<low.x)low.x=x
      if(y<low.y)low.y=y
      if(z<low.z)low.z=z
      if(x>high.x)high.x=x
      if(y>high.y)high.y=y
      if(z>high.z)high.z=z
    }
    const slot=start/strip*4
    horizontal[slot]=low.x-pad;horizontal[slot+1]=low.z-pad
    horizontal[slot+2]=high.x+pad;horizontal[slot+3]=high.z+pad
    if(vertical){
      vertical[slot]=low.y-.05
      vertical[slot+1]=high.y+.05
      const padding=Math.max(.2,pad+.1)
      envelope(low.x-padding,low.z-padding,high.x+padding,high.z+padding,vertical,slot+2)
    }
    coarse.union(box)
    if(end<idx.length&&end%step)continue
    whole.union(coarse)
    coarse.expandByScalar(margin)
    coarse.min.toArray(list,offset)
    coarse.max.toArray(list,offset+3)
    offset+=6
    coarse.makeEmpty()
  }
  if(!g.boundingBox)g.boundingBox=whole.clone()
  if(!g.boundingSphere)g.boundingSphere=whole.getBoundingSphere(new Sphere())
  return {list,horizontal,vertical,whole:whole.expandByScalar(margin),full:g.drawRange.count}
}

function clipped(frustum){
  const {list,whole,eye,shadow,canPack}=spans.get(this)
  const g=this.geometry
  const depth=depthViews.has(frustum)
  const draw=depth?shadow:eye,span=depth&&g.userData.depthRange
  draw.view=null
  draw.start=span?span.from:0
  draw.end=span?span.from+span.count:g.index.count
  if(!this.matrixWorld.equals(identity))return frustum.intersectsObject(this)
  if(!frustum.intersectsBox(whole))return false
  if(!depth&&screen.eye&&outsideMaterial(this,frustum,whole))return false
  let i=Math.floor(draw.start/step),j=Math.ceil(draw.end/step)-1
  while(i<=j&&!touches(frustum,list,i))i++
  if(i>j)return false
  while(j>i&&!touches(frustum,list,j))j--
  draw.start=Math.max(draw.start,i*step)
  draw.end=Math.min(draw.end,(j+1)*step)
  if(canPack&&draw.end-draw.start>=(depth?minGap*2:step)){
    // Shadows have their own frustum and no terrain vertex displacement.
    // For the colour pass retain any height at a potentially visible XZ.
    draw.view=depth?frustum:(draw.ground??=new Footprint()).set(frustum)
  }
  return true
}
// Only materials whose own shader already discards every fragment beyond
// range.y are eligible. Ground relief changes the vertical coordinate, so
// testing horizontal distance alone is conservative. Never apply this to
// shadow maps, override materials or local-space meshes.
const limits=new WeakMap(),groundEdges=new WeakMap(),skylines=new WeakMap()
// Skip the whole batch before Three sorts it or uploads its buffers.
// The per-strip pass below still clips partially visible batches. Tiny
// batches keep their original sphere test and need no strip buffers.
function outsideMaterial(mesh,frustum,box){
  const material=mesh.material
  const plane=groundEdges.get(material)?.value
  const limit=plane?.w??limits.get(material)?.value?.y
  if(!(limit>0)||material.wireframe)return false
  const m=screen.eye.matrixWorld.elements
  const x=plane?.x??m[12],z=plane?.y??m[14]
  if(box){
    const dx=Math.max(0,box.min.x-x,x-box.max.x),dz=Math.max(0,box.min.z-z,z-box.max.z)
    if(dx*dx+dz*dz<=(limit+5)**2)return false
  }else{
    const s=mesh.geometry.boundingSphere
    if(!s||(s.center.x-x)**2+(s.center.z-z)**2<=(limit+s.radius+5)**2)return false
  }
  return streetView(frustum)
}
function smallBatch(frustum){
  return frustum.intersectsObject(this)&&(!screen.eye||depthViews.has(frustum)||
    !this.matrixWorld.equals(identity)||!outsideMaterial(this,frustum))
}
// The inner part of the distant skyline is already fully discarded by
// its coverage shader. Account for the maximum possible terrain rise,
// *including* the camera's local tangent, before omitting any triangles.
export function registerSkyline(material,range,uniforms){
  skylines.set(material,{range,uniforms})
}
function innerRadius(layer,camera,box){
  const {rcPlane,rcTilt,rcElevations}=layer.uniforms
  const m=camera.matrixWorld.elements,p=rcPlane.value,t=rcTilt.value
  const radius=layer.range.value.x-5
  if(radius<=0)return 0
  const rise=rcElevations.value.userData.amplitude+Math.abs(96-p.z)+
    (radius+Math.hypot(m[12]-p.x,m[14]-p.y))*Math.hypot(t.x,t.y)
  const dy=rise+Math.max(Math.abs(box.min.y-m[13]),Math.abs(box.max.y-m[13]))
  return Math.max(0,radius*radius-dy*dy)
}
// The edge of the detailed terrain is centred on the main camera even
// when a reflection is drawn from a different point.
export function registerGroundEdge(material,plane){
  groundEdges.set(material,plane)
}
export function registerOuterFade(material,range){
  limits.set(material,range)
}
function beyond(list,i,x,z,r2){
  const n=6*i
  const dx=Math.max(0,list[n]-x,x-list[n+3]),dz=Math.max(0,list[n+2]-z,z-list[n+5])
  return dx*dx+dz*dz>r2
}
function visibleStrip(view,a,k,x,z,r2,inner){
  const l=a[k],t=a[k+1],r=a[k+2],b=a[k+3]
  if(!view.intersectsBox(l,t,r,b))return false
  if(r2){
    const dx=Math.max(0,l-x,x-r),dz=Math.max(0,t-z,z-b)
    if(dx*dx+dz*dz>r2)return false
  }
  if(inner){
    const dx=Math.max(x-l,r-x),dz=Math.max(z-t,b-z)
    if(dx*dx+dz*dz<inner)return false
  }
  return true
}
function direct(renderer,scene,camera,geometry,material){
  const data=spans.get(this),{eye,list}=data
  let {start,end}=eye,x=0,z=0,r2=0,inner=0
  const plane=groundEdges.get(material)?.value
  const limit=plane?.w??limits.get(material)?.value?.y
  if(limit>0&&camera?.isPerspectiveCamera&&!camera.isArrayCamera&&
     !scene?.overrideMaterial&&this.matrixWorld.equals(identity)){
    const m=camera.matrixWorld.elements
    x=plane?.x??m[12];z=plane?.y??m[14];r2=(limit+5)**2
    let i=Math.floor(start/step),j=Math.ceil(end/step)-1
    while(i<=j&&beyond(list,i,x,z,r2))i++
    while(j>i&&beyond(list,j,x,z,r2))j--
    start=Math.min(end,Math.max(start,i*step))
    end=Math.min(end,(j+1)*step)
  }
  const view=!scene?.overrideMaterial&&!material?.wireframe&&!camera?.isArrayCamera&&this.frustumCulled&&eye.view
  if(view&&data.skyline&&camera?.isPerspectiveCamera){
    const layer=skylines.get(material)
    if(layer){
      inner=innerRadius(layer,camera,this.geometry.boundingBox)
      x=camera.matrixWorld.elements[12]
      z=camera.matrixWorld.elements[14]
    }
  }
  const masks=screen.eye===camera&&screen.cones.length&&data.vertical?screen:null
  select(this.geometry,data,start,end,view,false,x,z,r2,inner,masks)
}
function depth(){
  const data=spans.get(this),{start,end,view}=data.shadow
  select(this.geometry,data,start,end,this.frustumCulled&&view,true,0,0,0)
}
function restore(){
  const g=this.geometry,data=spans.get(this)
  if(data.packed)g.index.array=data.original
  g.setDrawRange(0,data.full)
}

// The distant ground is a flat grid translated in 32 m increments. Its
// vertex shader bends it vertically, so clipping its original bounding
// box against the lens could remove an entire hillside. Project each
// camera onto XZ instead, and translate its half-planes into grid space.
function gridView(frustum){
  const {eye}=spans.get(this),m=this.matrixWorld.elements
  eye.view=null
  transform.copy(this.matrixWorld).setPosition(0,0,0)
  if(transform.equals(identity)){
    const view=eye.view=eye.ground.set(frustum)
    const l=view.lines
    for(let i=0;i<view.length;i+=3)l[i+2]+=l[i]*m[12]+l[i+1]*m[14]
  }
  return true
}
export function clipGroundGrid(mesh){
  const g=mesh.geometry,data=blocks(g,.1)
  data.eye={start:0,end:g.index.count,ground:new Footprint()}
  spans.set(mesh,data)
  mesh.frustumCulled=true
  mesh.intersectsFrustum=gridView
  mesh.onBeforeRender=direct
  mesh.onAfterRender=restore
}

// Large batches can wrap around the camera. Keep one draw and reuse a
// same-size scratch buffer only if a hidden run separates visible spans.
// The original index array is restored for raycasts and the next pass.
function select(g,data,start,end,view,depth,x,z,r2,inner=0,masks=null){
  const list=data.list,index=g.index
  const span=depth?step:strip,skip=depth?minGap:strip*2
  let gap=-1,count=0,dirty=false,segments=0
  if(view&&end-start>=skip){
    for(let i=Math.floor(start/span);i*span<end;i++){
      const visible=depth?touches(view,list,i):visibleStrip(view,data.horizontal,i*4,x,z,r2,inner)
      if(!visible||masks&&blocked(masks,data.horizontal,data.vertical,i)){
        if(gap<0)gap=Math.max(start,i*span)
      }else if(gap>=0){
        if(gap===start||i*span-gap>=skip){
          if(gap>start){
            if(!data.runs){
              data.original=index.array
              data.buffer=new index.array.constructor(index.count)
              data.runs=new Uint32Array(2+data.horizontal.length/2)
            }
            if(data.runs[segments]!==start||data.runs[segments+1]!==gap)dirty=true
            data.runs[segments++]=start;data.runs[segments++]=gap
          }
          start=i*span
        }
        gap=-1
      }
    }
    if(gap>=0)end=gap
  }
  if(!segments){
    if(data.packed){
      index.clearUpdateRanges()
      index.needsUpdate=true
      data.packed=false
    }
    g.setDrawRange(start,end-start)
    return
  }
  const {runs,buffer,original}=data
  if(!data.packed||dirty||data.length!==segments||runs[segments]!==start||runs[segments+1]!==end){
    runs[segments]=start;runs[segments+1]=end
    // Pack backwards to keep the end of the last visible span. In
    // particular, retain the colour-only trim beyond a shadow prefix.
    for(let k=segments;k>=0;k-=2){
      const a=runs[k],b=runs[k+1]
      count+=b-a
      buffer.set(original.subarray(a,b),end-count)
    }
    data.count=count
    data.length=segments
    index.clearUpdateRanges()
    index.addUpdateRange(end-count,count)
    index.needsUpdate=true
  }
  data.packed=true
  index.array=buffer
  g.setDrawRange(end-data.count,data.count)
}

// These batches can be hidden behind a solid wall. Only district wall
// panels contribute occluders. Wind motion is included in the bounds.
const screened=new Set(['district','details','plain','brick','panel','brickwork','retail','workshop','cottage','ornament','factory','skyline',
  'leaves','spruce','shrubs','paving','tar','sand'])
export function clipStatic(mesh,margin=.05,horizontalMargin=margin,kind){
  if(!mesh||!mesh.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||!mesh.frustumCulled)return mesh
  const g=mesh.geometry
  if(!g.index||g.attributes.position.itemSize!==3||g.attributes.position.isInterleavedBufferAttribute||
    g.drawRange.start||g.drawRange.count<g.index.count)return mesh
  if(g.index.count<3*64){
    if(kind&&kind!=='skyline'&&!Array.isArray(mesh.material)&&!g.groups.length)mesh.intersectsFrustum=smallBatch
    return mesh
  }
  const data=blocks(g,margin,horizontalMargin,screened.has(kind))
  if(kind==='district')facade(mesh,data,step,touches)
  // Pond borrows horizon geometry directly, bypassing our draw callbacks.
  // Keep the entire GPU index intact for those proxies and material groups.
  data.canPack=!mesh.material?.userData?.distant&&!Array.isArray(mesh.material)&&!g.groups.length
  data.eye={start:0,end:g.index.count}
  const range=g.userData.depthRange
  data.shadow={start:range?.from??0,end:range?range.from+range.count:g.index.count}
  spans.set(mesh,data)
  mesh.intersectsFrustum=clipped
  mesh.onBeforeRender=direct
  mesh.onAfterRender=restore
  mesh.onBeforeShadow=depth
  mesh.onAfterShadow=restore
  return mesh
}

// Only the Horizon/Pond pair opts into sharing a packed index. Preserve
// the original 3D margins. The XZ-only test needs just 10 cm of padding.
export function clipSkyline(mesh){
  clipStatic(mesh,64,.1,'skyline')
  const data=spans.get(mesh)
  if(!data)return
  data.skyline=data.canPack=true
}
export function mirrorSkyline(mesh){
  const data=spans.get(mesh)
  if(data?.skyline&&data.packed){
    // restore() already put the CPU array back. Force the full upload
    // before Pond uses this geometry through its separate proxy.
    const index=mesh.geometry.index
    index.clearUpdateRanges()
    index.needsUpdate=true
    data.packed=false
  }
}

// A group of bicycles or parked cars can straddle two streets. Avoid a
// large sphere spanning both and respect the current per-frame transforms.
function anyInstance(frustum){
  const g=this.geometry
  if(!g.boundingSphere)g.computeBoundingSphere()
  for(let i=0;i<this.count;i++){
    this.getMatrixAt(i,transform)
    sphere.copy(g.boundingSphere).applyMatrix4(transform).applyMatrix4(this.matrixWorld)
    sphere.radius+=.03
    if(frustum.intersectsSphere(sphere))return true
  }
  return false
}
export function clipInstances(mesh){
  mesh.frustumCulled=true
  mesh.intersectsFrustum=anyInstance
  return mesh
}
