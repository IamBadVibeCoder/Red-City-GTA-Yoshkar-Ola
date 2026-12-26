import {homeLights} from './home-lights.js'
import {glassSky} from './glass-sky.js'
import {streetTexture} from './textures.js'
import * as T from 'three'

// One 1600² colour atlas for houses and outbuildings. Each texture can tint
// independently because the masonry and the lit sashes are separate quads.
// The bottom six rows contain reduced facades for distant buildings.
const grid=10
export function districtMaterial(){
  const map=typeof document==='undefined'?null:streetTexture('town-district')
  if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
  const mat=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
  const key='rc-architecture-v3'
  mat.customProgramCacheKey=()=>key
  mat.onBeforeCompile=shader=>{
    homeLights(shader)
    glassSky(shader,'district')
    // Fade the loss of skylight at the base of walls into their vertex
    // tint. This leaves lamp and window emissions independent of height.
    shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
      #include <color_vertex>
      #ifdef USE_COLOR
        float opening=smoothstep(-.8,5.6,position.y);
        vColor.rgb*=mix(vec3(.64,.69,.76),vec3(1.),opening);
      #endif`)
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      #if NUM_HEMI_LIGHTS > 0 && defined(USE_MAP)
        vec2 districtCell=vec2(vMapUv.x,1.-vMapUv.y)*10.;
        float tileRow=floor(districtCell.y);
        float tileIndex=floor(districtCell.x);
        vec2 local=abs(fract(districtCell)-.5);
        if(tileRow==1. && (tileIndex==7.||tileIndex==8.)){
          float evening=1.-smoothstep(.26,.875,hemisphereLights[0].skyColor.r);
          totalEmissiveRadiance+=vec3(.69,.472,.214)*(.048+diffuseColor.rgb)*(.44+.9*evening);
        }
      #endif`)
  }
  return mat
}

const cache=[]
export function tileUV(n,seed=0){
  const key=n+seed*100
  if(cache[key])return cache[key]
  const x=seed+(n%grid)/grid+.0012,y=1-(Math.floor(n/grid)+1)/grid+.0012,w=.0976
  return cache[key]=[x,y,x+w,y,x+w,y+w,x,y+w]
}
