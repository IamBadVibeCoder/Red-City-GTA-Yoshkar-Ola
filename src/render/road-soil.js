import {streetTexture} from './textures.js'
import * as T from 'three'

// A single atlas spans a 3.5 m track, a broad lane, loose gravel, then a
// footpath. Longitudinal UV continues through every bend and tile boundary.
const repeat=[8.15,10.64,8.35,4.7]
const phases=new WeakMap()
const key=(x,z)=>Math.round(x*10)*1_000_000+Math.round(z*10)
export function surfaceKind(r){
  if(r.bridge||r.passage)return -1
  if(r.surface==='gravel')return 2
  if(r.surface!=='earth')return -1
  return !r.drive?3:r.width<=4.05?0:1
}
function originOnRoad(s){
  const {p}=s.r
  let sequence=phases.get(s.r)
  if(!sequence){
    sequence=new Map()
    let along=0
    for(let i=0;i<p.length-2;i+=2){
      const k=key(p[i],p[i+1])
      if(!sequence.has(k))sequence.set(k,along)
      along+=Math.hypot(p[i+2]-p[i],p[i+3]-p[i+1])
    }
    phases.set(s.r,sequence)
  }
  const a=(s.source||s).a
  return (sequence.get(key(a.x,a.z))||0)+(s.offset||0)
}
export function soilStrip(group,s,kind){
  const batch=group.use('soil')
  const {r,a,dx,dz}=s
  const spread=kind===3?.61:kind===0?.563:.538
  const half=r.width*spread
  const pad=Math.min(half*.73,1.53)
  const start=!s.source||a===s.source.a?-pad:0
  const end=s.len+(!s.source||s.b===s.source.b?pad:0)
  const origin=originOnRoad(s),pitch=repeat[kind]
  const u=(kind+.003)*.25,U=(kind+.997)*.25,v=(origin+start)/pitch,V=(origin+end)/pitch
  const y=r.drive?.005:-.016
  const point=(along,side)=>[a.x+dx*along-dz*side,y,a.z+dz*along+dx*side]
  const shade=kind===2?0xe4e2df:kind===0?0xf9f1e4:0xf2eee3
  batch.quad(shade,point(start,-half),point(start,half),point(end,half),point(end,-half),
    [u,v,U,v,U,V,u,V])
}

export function soilMaterial(){
  let map=null
  if(typeof document!=='undefined'){
    map=streetTexture('road-soil')
    map.colorSpace=T.SRGBColorSpace
    map.wrapT=T.RepeatWrapping
    map.anisotropy=4
  }
  const m=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide,map,alphaTest:.374})
  m.userData.planar=true
  return m
}

// Use the same probe as rain on paving. Only the depressions in the baked
// alpha receive a sharp reflection. Dry soil and shoulders stay diffuse.
export function reflectSoil(mat,uniforms,pars){
  if(!mat)return
  mat.customProgramCacheKey=()=>'soil-wet-1'
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 rcWorld;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\nrcWorld=position;')
    shader.fragmentShader=pars+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec3 patchSoil=texture2D(rcStone,rcWorld.xz*.053).rgb;
      float amount=smoothstep(.58,.943,diffuseColor.a+(patchSoil.b-.5)*.473);
      outgoingLight*=1.-rcWet*(.384+amount*.253);
      outgoingLight*=.92+patchSoil.b*.16;
      if(rcWet>.17&&amount>.013){
        vec3 eye=normalize(cameraPosition-rcWorld);
        vec2 rough=patchSoil.rg-.5;
        vec3 ray=reflect(-eye,normalize(vec3(rough.x*.137,1.,rough.y*.146)));
        vec3 pond=reflected(rough*vec2(.036,.054),ray);
        float glimmer=pow(max(0.,dot(ray,rcSun)),124.);
        float mixValue=(1.-clamp(abs(eye.y),.0,1.))*.39+.12;
        float coverage=smoothstep(.17,.95,rcWet)*amount;
        outgoingLight=mix(outgoingLight,pond,coverage*mixValue);
        outgoingLight+=rcBright*glimmer*(.23*coverage);
      }
      #include <opaque_fragment>`)
  }
}
