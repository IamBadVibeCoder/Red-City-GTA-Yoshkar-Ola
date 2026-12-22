import * as T from 'three'
import {workshopUrl,workshopImage} from '../workshop-map.js'

export function workshopMaterial(){
  let map=null
  if(workshopImage){
    map=new T.Texture(workshopImage)
    map.needsUpdate=true
  }else if(typeof document!=='undefined'){
    map=new T.TextureLoader().load(workshopUrl)
  }
  if(map){map.colorSpace=T.SRGBColorSpace;map.anisotropy=4}
  const material=new T.MeshLambertMaterial({map,side:T.DoubleSide,vertexColors:true})
  material.customProgramCacheKey=()=>'workshop-01'
  material.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      #if NUM_HEMI_LIGHTS > 0 && defined(USE_MAP)
        vec2 workCell=vec2(vMapUv.x,1.-vMapUv.y)*5.;
        float workTile=floor(workCell.x)+5.*floor(workCell.y);
        vec2 workUV=fract(workCell);
        if(workTile==13.||workTile==22.||workTile==15.){
          float low=workTile==22. ? .34:.211;
          float high=workTile==22. ? .591:.706;
          float glow=1.-smoothstep(.19,.81,hemisphereLights[0].skyColor.r);
          vec3 tone=workTile==15. ? vec3(.148,.228,.273):vec3(.415,.246,.1);
          if(workUV.x>.142&&workUV.x<.858&&workUV.y>low&&workUV.y<high)
            totalEmissiveRadiance+=glow*tone*(.122+diffuseColor.rgb);
        }
      #endif`)
  }
  return material
}
