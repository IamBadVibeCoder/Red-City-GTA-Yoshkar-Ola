import {Box3,Matrix4,Sphere} from 'three'

// One draw per material. The index order already groups windows by facade
// and props by street. Trim complete runs at the two ends of the buffer,
// without moving vertices or modifying depth ties in the middle.
const depthViews=new WeakSet()
const spans=new WeakMap()
const identity=new Matrix4()
const sphere=new Sphere(),transform=new Matrix4()
// Small spans keep geometry behind the camera out of the street, shadow
// and reflection passes. Pack bounds into a single buffer to avoid thousands
// of extra Vector3 objects on every neighbourhood change.
const step=3*48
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

function blocks(g,margin){
  const pos=g.attributes.position.array,idx=g.index.array
  const whole=new Box3(),list=new Float64Array(6*Math.ceil(idx.length/step))
  const box=new Box3()
  let offset=0
  for(let start=0;start<idx.length;start+=step){
    box.makeEmpty()
    const low=box.min,high=box.max
    const end=Math.min(start+step,idx.length)
    for(let i=start;i<end;i++){
      const n=idx[i]*3,x=pos[n],y=pos[n+1],z=pos[n+2]
      if(x<low.x)low.x=x
      if(y<low.y)low.y=y
      if(z<low.z)low.z=z
      if(x>high.x)high.x=x
      if(y>high.y)high.y=y
      if(z>high.z)high.z=z
    }
    whole.union(box)
    box.expandByScalar(margin)
    low.toArray(list,offset)
    high.toArray(list,offset+3)
    offset+=6
  }
  if(!g.boundingBox)g.boundingBox=whole.clone()
  if(!g.boundingSphere)g.boundingSphere=whole.getBoundingSphere(new Sphere())
  return {list,whole:whole.expandByScalar(margin),full:g.drawRange.count}
}

function clipped(frustum){
  const {list,whole,eye,shadow}=spans.get(this)
  const g=this.geometry
  const depth=depthViews.has(frustum)
  const draw=depth?shadow:eye,span=depth&&g.userData.depthRange
  draw.start=span?span.from:0
  draw.end=span?span.from+span.count:g.index.count
  if(!this.matrixWorld.equals(identity))return frustum.intersectsObject(this)
  if(!frustum.intersectsBox(whole))return false
  let i=Math.floor(draw.start/step),j=Math.ceil(draw.end/step)-1
  while(i<=j&&!touches(frustum,list,i))i++
  if(i>j)return false
  while(j>i&&!touches(frustum,list,j))j--
  draw.start=Math.max(draw.start,i*step)
  draw.end=Math.min(draw.end,(j+1)*step)
  return true
}
// Only materials whose own shader already discards every fragment beyond
// range.y are eligible. Ground relief changes the vertical coordinate, so
// testing horizontal distance alone is conservative. Never apply this to
// shadow maps, override materials or local-space meshes.
const limits=new WeakMap()
export function registerOuterFade(material,range){
  limits.set(material,range)
}
function beyond(list,i,x,z,r2){
  const n=6*i
  const dx=Math.max(0,list[n]-x,x-list[n+3]),dz=Math.max(0,list[n+2]-z,z-list[n+5])
  return dx*dx+dz*dz>r2
}
function direct(renderer,scene,camera,geometry,material){
  const {eye,list}=spans.get(this)
  let {start,end}=eye
  const limit=material&&limits.get(material)?.value?.y
  if(limit>0&&camera?.isPerspectiveCamera&&!camera.isArrayCamera&&
     !scene?.overrideMaterial&&this.matrixWorld.equals(identity)){
    const m=camera.matrixWorld.elements
    const x=m[12],z=m[14],r2=(limit+5)**2
    let i=Math.floor(start/step),j=Math.ceil(end/step)-1
    while(i<=j&&beyond(list,i,x,z,r2))i++
    while(j>i&&beyond(list,j,x,z,r2))j--
    start=Math.min(end,Math.max(start,i*step))
    end=Math.min(end,(j+1)*step)
  }
  this.geometry.setDrawRange(start,end-start)
}
function depth(){
  const {start,end}=spans.get(this).shadow
  this.geometry.setDrawRange(start,end-start)
}
function restore(){
  this.geometry.setDrawRange(0,spans.get(this).full)
}

export function clipStatic(mesh,margin=.05){
  if(!mesh||!mesh.isMesh||mesh.isSkinnedMesh||mesh.isInstancedMesh||!mesh.frustumCulled)return mesh
  const g=mesh.geometry
  if(!g.index||g.attributes.position.itemSize!==3||g.attributes.position.isInterleavedBufferAttribute||
    g.drawRange.start||g.drawRange.count<g.index.count||g.index.count<3*64)return mesh
  const data=blocks(g,margin)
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
