import {DataTexture,RepeatWrapping,RGBAFormat,LinearFilter,LinearMipmapLinearFilter,Vector3,Vector4,Color} from 'three'

// One immutable, seamless detail texture across all visits. The three channels
// carry plaster grain, broader wear and narrow ribbons in the stained wood.
let texture
function grain(){
  const size=128,bytes=new Uint8Array(size*size*4)
  const random=(x,y,n)=>{
    const a=72321*(x&(n-1))+31419*(y&(n-1))
    let b=Math.imul(a^(a>>>13),0x6c078965)
    return ((b^(b>>>16))>>>0)/4294967296
  }
  const sample=(x,y,n)=>{
    x*=n/size;y*=n/size
    const u=Math.floor(x),v=Math.floor(y),a=x-u,b=y-v
    return (random(u,v,n)*(1-a)+random(u+1,v,n)*a)*(1-b)+
      (random(u,v+1,n)*(1-a)+random(u+1,v+1,n)*a)*b
  }
  for(let y=0;y<size;y++)for(let x=0;x<size;x++){
    const i=4*(y*size+x),j=sample(x,y,8),k=sample(x,y,32)
    bytes[i]=Math.round(46*j+53*k+156*random(x,y,size))
    bytes[i+1]=Math.round(94*j+86*k+75*sample(x,y,4))
    bytes[i+2]=Math.round(81*k+106*sample(x,y*8,16)+34*(1+Math.sin(y*.68722+4*j)))
    bytes[i+3]=255
  }
  const t=new DataTexture(bytes,size,size,RGBAFormat)
  t.wrapS=t.wrapT=RepeatWrapping
  t.minFilter=LinearMipmapLinearFilter
  t.magFilter=LinearFilter
  t.generateMipmaps=true
  t.needsUpdate=true
  return t
}

const vary='varying vec3 vHousePoint; varying vec3 vHouseNormal;\n'
const declarations=`
uniform vec3 uRoom;
uniform vec3 uPool;
uniform vec4 uCells;
uniform sampler2D uSurface;
`
const world=`
vec4 vRoomP = vec4(transformed,1.);
vec3 vRoomN = objectNormal;
#ifdef USE_INSTANCING
  vRoomP = instanceMatrix * vRoomP;
  vRoomN = normalize(mat3(instanceMatrix) * vRoomN);
#endif
vHousePoint = (modelMatrix*vRoomP).xyz;
vHouseNormal = mat3(modelMatrix)*vRoomN;
`
// Compute the closest ceiling fixture and its soft specular footprint on tiles
// analytically. No indoor shadow maps, environment probes or extra render pass.
const finish=`
vec3 p = vHousePoint;
vec3 normalRoom = normalize(vHouseNormal);
vec3 absN = abs(normalRoom);
vec2 pCoord = absN.y>.72 ? p.xz : (absN.x>.72 ? p.zy : p.xy);
vec3 surface = texture2D(uSurface,pCoord * vec2(.85,.90)).rgb-.5;
float timber = smoothstep(.025,.16,diffuseColor.r-diffuseColor.b) * uCells.z;
float grit = .20*surface.r + .27*surface.g + timber*.34*surface.b;
vec2 wall = .5*uRoom.xz-abs(p.xz);
vec2 bent = smoothstep(vec2(0.),vec2(.62),wall);
vec2 edge = mix(bent,vec2(1.),absN.xz);
float base = mix(.51,1.,smoothstep(.0,.56,p.y));
float crown = mix(.61,1.,smoothstep(0.,.66,uRoom.y-p.y));
float occ = (.63+.37*edge.x)*(.63+.37*edge.y)*mix(base*crown,1.,absN.y);
vec2 cell = (fract((p.xz+.5*uRoom.xz)/uCells.xy)-.5)*uCells.xy;
float high = smoothstep(.75,uRoom.y,p.y);
float intensity = 1. / (1. + dot(cell,cell)*mix(.76,3.8,high));
vec3 bounce = mix(vec3(.94,.977,1.055),uPool,high*.70+uCells.z*.30);
vec3 bounced = bounce*mix(.73,.92,high) + uPool*intensity*mix(.58,1.18,high);
float sun = uCells.w*smoothstep(-5.4,.4,p.z-.5*uRoom.z);
bounced += vec3(.32,.54,.79)*sun;
float accent = smoothstep(-3.,-.3,-.5*uRoom.z-p.z)*smoothstep(.4,2.1,p.y);
bounced+=uPool*accent*.185;
outgoingLight*=max(.05,1.+grit)*occ*bounced;
if (p.y<.025 && normalRoom.y>.97) {
  vec3 ray = p-cameraPosition;
  vec2 hit = p.xz+ray.xz*(uRoom.y/max(.04,-ray.y));
  vec2 reflected = abs(fract((hit+.5*uRoom.xz)/uCells.xy)-.5)*uCells.xy;
  vec2 extent = .5*uRoom.xz-abs(hit);
  float limit = smoothstep(-.63,.18,min(extent.x,extent.y));
  vec2 dist = max(vec2(0.),reflected-mix(vec2(.73,.24),vec2(.23),uCells.z));
  float shine = 1. / (1. + dot(dist,dist)*5.7);
  float band = clamp(1.+surface.r*.87+surface.b*.36,0.,1.5);
  outgoingLight += uPool * shine * limit * mix(.18,.072,uCells.z)*band;
  outgoingLight += vec3(.058,.093,.132)*sun*band;
}
`

export function lamps(layout){
  const home=layout.shop.category==='residential'
  const warm=layout.wood||home
  const w=layout.width,d=layout.depth
  const columns=home?1:Math.max(1,Math.min(7,Math.round(w/4.4)))
  const rows=home?2:Math.max(2,Math.ceil(d/4.5))
  const lighting={
    size:new Vector3(w,layout.height,d),
    cells:new Vector4(w/columns,d/rows,warm?1:0,.74),
    color:new Color(warm?0xffd497:0xfff8ec),
  }
  layout.lighting=lighting
  layout.kit.lighting=lighting
  return lighting
}

export function shade(material,lighting){
  if(!lighting)return material
  material.onBeforeCompile=shader=>{
    shader.uniforms.uSurface={value:texture??=grain()}
    shader.uniforms.uRoom={value:lighting.size}
    shader.uniforms.uCells={value:lighting.cells}
    shader.uniforms.uPool={value:lighting.color}
    shader.vertexShader=vary+shader.vertexShader.replace('#include <project_vertex>',world+'\n#include <project_vertex>')
    shader.fragmentShader=vary+declarations+shader.fragmentShader.replace('#include <opaque_fragment>',finish+'\n#include <opaque_fragment>')
  }
  return material
}
