import {SRGBColorSpace} from 'three'
import {streetTexture} from './textures.js'

// All three facade materials share this sampler. It can arrive after the
// street itself, in which case the existing glazing remains visible.
const rooms={value:null},loaded={value:0}
export function attachRooms(shader,kind){
  if(typeof document!=='undefined'&&!rooms.value){
    const map=streetTexture('pane-room',()=>{loaded.value=1})
    map.colorSpace=SRGBColorSpace
    rooms.value=map
  }
  shader.uniforms.rcLitRooms=rooms
  shader.uniforms.rcRoomReady=loaded
  const head='varying float rcBay;\n'
  shader.vertexShader=head+shader.vertexShader.replace('#include <uv_vertex>',`
    #include <uv_vertex>
    rcBay=floor(uv.x);
    ${kind==='heritage'?'rcBay=dot(floor(uv*4.),vec2(3.,7.))+2.;':''}`)
  shader.fragmentShader=head+roomRay+shader.fragmentShader
}

// This matches the physical camera and 3.8 x 3.8 x 3 m extents in
// tools/window-rooms.py. Intersect the inward ray with five walls,
// then project that hit back onto the appropriate Blender camera.
const roomRay=`
  uniform sampler2D rcLitRooms;
  uniform float rcRoomReady;
  vec3 insideRoom(vec2 origin, vec3 ray, float roomId, float lod){
    vec2 side=(vec2(1.9,1.5)-sign(ray.xy)*origin)/max(abs(ray.xy),vec2(.0001));
    float path=min(min(side.x,side.y),3.8/max(ray.z,.0001));
    vec2 loc=origin+ray.xy*path;
    vec2 screen=.5+.5*loc/(1.9+path*ray.z);
    vec2 tile=vec2(mod(roomId,4.),1.-floor(roomId*.25));
    vec2 uv=(tile+clamp(screen,vec2(.022,.122),vec2(.978,.878)))*vec2(.25,.5);
    return textureLod(rcLitRooms,uv,lod).rgb;
  }
`
export function roomLighting(kind){
  const legacy=kind==='heritage',district=kind==='district'
  const uv=legacy?'(vec2(uv.x,512.-uv.y)-vec2(187.,256.))/vec2(254.,376.)':
    district?'fract(vMapUv*10.)-.5':'fract(vMapUv*vec2(4.,8.))-.5'
  const wide=legacy?'0.':district?'step(3.,row)':'1.-step(.5,vMapUv.y)'
  const active=legacy?'clamp(totalEmissiveRadiance.r*3.86,0.,1.)':'min(1.,rcHome.r*1.6)'
  return `
    if(rcBay>1. && rcRoomReady>.5 && abs(ray.y)<1.){
      float range=length(vViewPosition);
      float openGlass=pane*(1.-smoothstep(20.,51.,range))*
        (1.-smoothstep(.59,.913,grazing));
      if(openGlass>.028){
        vec2 loc=${uv};
        float wide=${wide};
        float lamp=${active};
        vec3 face=inverseTransformDirection(normal,viewMatrix);
        vec3 basis=vec3(face.z,0.,-face.x);
        vec3 inward=-inverseTransformDirection(eye,viewMatrix);
        vec3 bearing=vec3(dot(basis,inward),inward.y,max(0.,-dot(face,inward)));
        float roomId=mod(rcBay*5.+floor(rcBay/7.),${legacy?'2.':'6.'})+${legacy?'6.':'0.'};
        vec2 aperture=vec2(mix(1.64,3.38,wide),1.69);
        vec3 rear=insideRoom(loc*aperture,bearing,roomId,clamp(log2(max(1.,range*.155)),0.,2.8));
        float luminance=dot(rear,vec3(.27,.64,.09));
        vec3 ambient=mix(vec3(luminance),rear,.48)*(.014+.235*rcDistrictDay);
        vec3 illuminated=rear*vec3(1.22,1.04,.91)+vec3(.029,.013,.008);
        vec3 interior=mix(ambient,illuminated,lamp);
        // Keep the frame, reflected sky and drawn drapes in front.
        float clear=1.-smoothstep(.154,.456,diffuseColor.g);
        float weight=openGlass*clear*(.61+.28*lamp);
        outgoingLight=mix(outgoingLight,interior,weight);
      }
    }`
}
