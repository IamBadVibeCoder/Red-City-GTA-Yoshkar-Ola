import {streetLighting} from './street-lighting.js'
import {DataTexture,HalfFloatType,DataUtils,RedFormat,LinearFilter,Vector4,Matrix4,PlaneGeometry,BufferAttribute,Mesh,MeshLambertMaterial,DoubleSide} from 'three'
import {gradient,elevation,terrainNode} from '../geo/elevation.js'
import {clipGroundGrid,registerGroundEdge,registerSkyline} from './frustum.js'
import grid from '../geo/relief-grid.json' with {type:'json'}

// The physical world uses ground-relative coordinates (a bridge starts
// at zero, even when crossing a valley). In the close field use one tangent
// plane for terrain, buildings, wheels, shadows, particles and UI projection.
// Transform only the lens. Scene matrices, rigid bodies, indoor scenes,
// frustum segmentation and our saved coordinates keep their local datum.
const rotation=new Matrix4(),inverse=new Matrix4(),shear=new Matrix4()
export function inclineLens(camera,x,z){
  rotation.extractRotation(camera.matrixWorld)
  inverse.copy(rotation).transpose()
  shear.identity()
  shear.elements[1]=x
  shear.elements[9]=z
  camera.projectionMatrix.multiply(inverse).multiply(shear).multiply(rotation)
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert()
}

function heightTexture(){
  const {w,h}=grid
  const pixels=new Uint16Array(w*h)
  let amplitude=0
  for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    const height=terrainNode(i,j)-96
    amplitude=Math.max(amplitude,Math.abs(height))
    pixels[k++]=DataUtils.toHalfFloat(height)
  }
  const image=new DataTexture(pixels,w,h,RedFormat,HalfFloatType)
  image.userData.amplitude=Math.ceil(amplitude)+1
  image.magFilter=image.minFilter=LinearFilter
  image.unpackAlignment=1
  image.needsUpdate=true
  return image
}

// Project all outdoor material batches against the same surface. Include
// instance transforms, skinning, moving props and distant silhouettes. The
// tangent under the wheels remains exact in the first few metres so door
// steps, passenger cameras and tires use their local physics coordinates.
const reliefFunction=`
float rcRise(vec2 rcWorldXZ){
  vec2 reliefOffset=rcWorldXZ-rcPlane.xy;
  // The tangent is exact nearby. Do not fetch a height that smoothstep
  // multiplies by zero for every vertex of a close car or character.
  if(dot(reliefOffset,reliefOffset)<rcTilt.z*rcTilt.z-.1)return 0.;
  vec2 hillUV=((rcWorldXZ-vec2(${grid.x}.,${grid.z}.))/${grid.step}.+.5)/vec2(${grid.w}.,${grid.h}.);
  float reliefHeight=96.+texture2D(rcElevations,hillUV).r;
  float hillMix=smoothstep(rcTilt.z,rcTilt.w,length(reliefOffset));
  return hillMix*(reliefHeight-rcPlane.z-dot(reliefOffset,rcTilt.xy));
}
`
const asphalt=`
attribute vec4 rcBaseA,rcBaseB;
float rcInkRise(vec2 point){
  if(all(equal(rcBaseA.xy,rcBaseA.zw)))return rcRise(point);
  float a=rcRise(rcBaseA.xy);
  return a+(rcRise(rcBaseA.zw)-a)*rcBaseB.z+(rcRise(rcBaseB.xy)-a)*rcBaseB.w;
}
`
const curved=`
  vec2 rcWorldXZ = (mvPosition.xyz * mat3(viewMatrix)).xz + cameraPosition.xz;
  float rise=rcRise(rcWorldXZ);
  mvPosition.xyz+=viewMatrix[1].xyz*rise;
  gl_Position=projectionMatrix*mvPosition;
`
function hook(material,uniforms,edge,paint){
  const init=material.onBeforeCompile,key=material.customProgramCacheKey()
  material.customProgramCacheKey=()=>key+'-slope73-'+edge+(paint?'-ink':'')
  material.onBeforeCompile=function(shader,renderer){
    init.call(this,shader,renderer)
    // A car's private coat, wheel finish and swinging door materials
    // delegate compilation to their parent. That parent can be bound
    // before OR after its child. Patch once per shader, not per material.
    const projected=!!shader.uniforms.rcElevations
    Object.assign(shader.uniforms,uniforms)
    if(projected)return
    streetLighting(shader)
    const foot=edge?'varying vec2 rcFoot;':''
    const projection=paint?curved.replace('rcRise(','rcInkRise('):curved
    if(edge==='inside'&&shader.vertexShader.includes('#include <project_vertex>')&&
       shader.fragmentShader.includes('#include <clipping_planes_fragment>'))registerGroundEdge(material,uniforms.rcPlane)
    shader.vertexShader=foot+'uniform vec4 rcPlane,rcTilt; uniform sampler2D rcElevations;\n'+reliefFunction+(paint?asphalt:'')+shader.vertexShader
      .replace('#include <project_vertex>','#include <project_vertex>\n'+projection+(edge?'\n rcFoot=rcWorldXZ-rcPlane.xy;':''))
    if(edge)shader.fragmentShader=foot+'uniform vec4 rcPlane;\n'+shader.fragmentShader.replace(
      '#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+(edge==='inside'?
      'if(dot(rcFoot,rcFoot)>rcPlane.w*rcPlane.w)discard;':
      'if(dot(rcFoot,rcFoot)<(rcPlane.w-9.)*(rcPlane.w-9.))discard;'))
  }
  material.needsUpdate=true
}

// The far plane snaps to a 32 m grid. Even at the opposite corner of
// the snap cell, these triangles lie entirely inside the shader's discard
// circle. Keep the 9 m overlap and another 5 m for coordinate rounding.
function trimCentre(plane,range){
  const radius2=(range+102-9-Math.SQRT2*16-5)**2
  const p=plane.attributes.position,inside=new Uint8Array(p.count)
  for(let i=0;i<p.count;i++)inside[i]=p.getX(i)**2+p.getZ(i)**2<radius2
  const indices=plane.index.array
  let count=0
  for(let i=0;i<indices.length;i+=3){
    const a=indices[i],b=indices[i+1],c=indices[i+2]
    if(inside[a]&&inside[b]&&inside[c])continue
    indices[count++]=a
    indices[count++]=b
    indices[count++]=c
  }
  plane.setIndex(new BufferAttribute(indices.subarray(0,count),1))
}

export class Relief{
  constructor(scene,terrain){
    this.grade={}
    this.scene=scene
    const uniforms=this.uniforms={rcPlane:{value:new Vector4(0,0,95,750)},rcTilt:{value:new Vector4()},
      rcElevations:{value:heightTexture()}}
    if(terrain.backdrop?.material)registerSkyline(terrain.backdrop.material,terrain.edge,uniforms)
    const material=new MeshLambertMaterial({color:0x6a764f,side:DoubleSide})
    const surface=this.surface=new Mesh(undefined,material)
    surface.frustumCulled=false
    scene.add(surface)
    const bound=new WeakSet()
    const bind=(mat,edge='',paint=false)=>{
      if(!mat||bound.has(mat)||mat.isShaderMaterial||mat.isRawShaderMaterial||mat.isSpriteMaterial)return
      bound.add(mat)
      hook(mat,uniforms,edge,paint)
    }
    bind(material,'outside')
    bind(terrain.material.stripes,'',true)
    for(const id of ['lawn','river','paving','tar','sand','embankment','plaza','promenade'])bind(terrain.material[id],'inside')
    for(const m of Object.values(terrain.material))if(m?.isMaterial)bind(m)
    this.visit=o=>{
      if(!o.isMesh||o.renderOrder< -900)return
      const m=o.material
      if(Array.isArray(m))m.forEach(b=>bind(b))
      else bind(m)
    }
  }
  prepare(){
    this.scene.traverseVisible(this.visit)
  }
  suspend(){
    // The actor and props can move between scenes without a new material.
    this.uniforms.rcPlane.value.set(0,0,96,1e6)
    this.uniforms.rcTilt.value.set(0,0,1e6,2e6)
    this.gain=undefined
  }
  offset(x,z){
    const p=this.uniforms.rcPlane.value,g=this.uniforms.rcTilt.value
    const dx=x-p.x,dz=z-p.y
    const t=Math.max(0,Math.min(1,(Math.hypot(dx,dz)-g.z)/(g.w-g.z)))
    return t*t*(3-2*t)*(elevation(x,z)-p.z-g.x*dx-g.y*dz)
  }
  update(camera,state,range,dt){
    if(this.range!==range){
      this.range=range
      const n=range<400?74:range<520?94:126
      const mesh=new PlaneGeometry(n*32,n*32,n,n)
      mesh.rotateX(-Math.PI/2)
      mesh.translate(0,-.17,0)
      trimCentre(mesh,range)
      this.surface.geometry.dispose()
      this.surface.geometry=mesh
      clipGroundGrid(this.surface)
    }
    const {x,z}=camera.position,g=gradient(x,z,this.grade)
    const water=state.player.swimming||state.player.boat
    const seated=state.vehicleView==='inside'&&(state.player.car||state.player.passenger)
    // Preserve a stable dashboard reference, but keep most of the real
    // grade visible through the windshield. Previously a 7% pitch left
    // only 1.75% of the road angle relative to the horizon.
    const gain=state.aiming||water?0:seated?.78:1
    this.gain=Math.min(gain,(this.gain??gain)+Math.max(0,dt||0)*2.8)
    const a=water?0:g.x,b=water?0:g.z
    if(this.gain)inclineLens(camera,this.gain*a,this.gain*b)
    this.uniforms.rcPlane.value.set(x,z,elevation(x,z),range+102)
    // Blend back to the measured surface soon after the longest
    // wheelbase. Don't stretch the tangent across the next crest.
    // Sights still need a quiet, locally planar target zone.
    this.uniforms.rcTilt.value.set(a,b,state.aiming?94:13,state.aiming?174:52)
    this.surface.position.set(Math.round(x/32)*32,0,Math.round(z/32)*32)
  }
}
