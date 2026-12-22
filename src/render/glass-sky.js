import {attachRooms,roomLighting} from './window-depth.js'
import {Vector3,Color} from 'three'

// Reuse the prefiltered city environment already on the GPU for vehicle
// paint. A fallback panorama can be equirectangular, so never interpret
// it as a CubeUV atlas until the baked 768 by 1024 dome is available.
export const cityLight={
  rcDistrictDome:{value:null},
  rcDistrictSun:{value:new Vector3(0,1,0)},
  rcDistrictLight:{value:new Color()},
  rcDistrictDay:{value:1}
}

const sky=String.raw`
uniform sampler2D rcDistrictDome;
uniform vec3 rcDistrictSun,rcDistrictLight;
uniform float rcDistrictDay;
#ifndef ENVMAP_TYPE_CUBE_UV
  #define ENVMAP_TYPE_CUBE_UV
  #define CUBEUV_MAX_MIP 8.0
  #define CUBEUV_TEXEL_WIDTH 0.00130208333333
  #define CUBEUV_TEXEL_HEIGHT 0.0009765625
  #include <cube_uv_reflection_fragment>
  #undef ENVMAP_TYPE_CUBE_UV
#endif
`
const windowMasks={
  heritage:`
    vec2 cell=vec2(vMapUv.x,1.-vMapUv.y)*4.;
    vec2 uv=fract(cell)*vec2(384.,512.);
    float cols=floor(cell.y)==1.?3.:2.;
    float side=abs(fract((uv.x-61.)*(cols/254.))-.5);
    float pane=1.-smoothstep(.415,.482,side);
    pane*=smoothstep(68.,84.,uv.y)*(1.-smoothstep(435.,445.,uv.y));
    pane*=smoothstep(59.,65.,uv.x)*(1.-smoothstep(309.,315.,uv.x));
    pane*=smoothstep(5.,9.,abs(uv.y-(floor(cell.x)==2.?236.:192.)));
    if(floor(cell.y)==3.)pane*=smoothstep(4.,8.,abs(uv.y-329.));
    pane*=1.-smoothstep(.119,.298,diffuseColor.g);
  `,
  apartments:`
    vec2 uv=abs(fract(vMapUv*vec2(4.,8.))-.5);
    float pane=1.-smoothstep(.424,.472,max(uv.x,uv.y));
    pane*=1.-smoothstep(.29,.64,diffuseColor.g);
  `,
  district:`
    vec2 cell=vec2(vMapUv.x,1.-vMapUv.y)*10.;
    float row=floor(cell.y);
    vec2 uv=abs(fract(cell)-.5);
    float pane=step(2.,row)*(1.-step(4.,row));
    pane*=1.-smoothstep(.403,.452,max(uv.x,uv.y));
    pane*=1.-smoothstep(.29,.64,diffuseColor.g);
  `,
  iron:'float pane=1.;'
}

export function glassSky(shader,kind){
  const iron=kind==='iron'
  if(!iron)attachRooms(shader,kind)
  for(const key of Object.keys(cityLight))shader.uniforms[key]=cityLight[key]
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>','#include <common>\n'+sky)
    .replace('#include <opaque_fragment>',`
    {
      ${windowMasks[kind]}
      float rangeWeight=1.-smoothstep(${iron?'29.,88.':'42.,137.'},length(vViewPosition));
      if(pane*rangeWeight>.002){
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float grazing=1.-clamp(abs(dot(eye,normal)),0.,1.);
        float fresnel=grazing*grazing*grazing;
        vec3 city=bilinearCubeUV(rcDistrictDome,ray,${iron?'6.':'8.'});
        float orient=clamp(dot(ray,rcDistrictSun),0.,1.);
        float glint=pow(orient,${iron?'79.':'187.'});
        vec3 radiance=city*(.099+.86*rcDistrictDay)+rcDistrictLight*(glint*1.63+.123*orient*orient);
        vec3 shine=radiance*(${iron?'.127+.26*fresnel':'.116+.51*fresnel'});
        ${iron?'':roomLighting(kind)}
        outgoingLight+=shine*pane*rangeWeight;
      }
    }
    #include <opaque_fragment>`)
}
