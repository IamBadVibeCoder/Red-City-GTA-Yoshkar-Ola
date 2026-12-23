import {StreetShade,shadePeriod} from './street-shade.js'
import {canvasTexture,random} from './mesh.js'

// Composite the two-channel local mask before fog and film grading.
const shadeCode=`
  vec2 groundUV=groundXZ/${shadePeriod}.;
  vec2 stepXZ=groundXZ-cameraPosition.xz;
  float mask=1.-smoothstep(42.*42.,65.*65.,dot(stepXZ,stepXZ));
  vec2 cover=texture2D(rcContact,groundUV).rg;
  float occlusion=1.-(.864*cover.r+.097*cover.g)*mask;
  outgoingLight*=vec3(occlusion,occlusion,occlusion*.94+.06);
`
const grassCode=`
  vec3 mixGrass=texture2D(map,vec2(groundXZ.y*.087+groundXZ.x*.114,groundXZ.x*.087-groundXZ.y*.114)).rgb;
  float soil=texture2D(rcVariation,groundXZ*.006).r;
  float patches=texture2D(rcVariation,groundXZ*.023).r;
  float tone=clamp(soil*.6+patches*.64,.0,1.);
  // map_fragment already sampled this texel before the coarse grass blend.
  vec3 original=max(vec3(.016),sampledDiffuseColor.rgb);
  vec3 mottled=mix(mixGrass,original,smoothstep(.15,.83,tone));
  outgoingLight*=clamp(mottled/original,.5,1.52)*mix(vec3(.68,.73,.77),vec3(1.34,1.31,1.08),tone);
  float trampled=cover.g*mask*.48;
  outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.19,.84,.69),trampled);
`
const weathering=`
  float tint=texture2D(rcVariation,groundXZ*.015).r;
  float fade=texture2D(rcVariation,groundXZ*.13).r;
  outgoingLight*=clamp(.65+.44*tint+.25*fade,.62,1.21);
`
function patch(mat,uniforms,kind){
  const old=mat.onBeforeCompile,prior=mat.customProgramCacheKey()
  mat.onBeforeCompile=function(shader,renderer){
    old.call(this,shader,renderer)
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec2 groundXZ;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>', '#include <begin_vertex>\n groundXZ=position.xz;')
    shader.fragmentShader='varying vec2 groundXZ; uniform sampler2D rcContact,rcVariation;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',shadeCode+(kind==='lawn'?grassCode:kind==='stripes'||kind==='tar'?weathering:'')+'\n#include <opaque_fragment>')
  }
  mat.customProgramCacheKey=()=>prior+'-land-'+kind
}
function variation(){
  const seed=random(5156)
  return canvasTexture(256,256,(c,w,h)=>{
    c.fillStyle='#bbbbbb';c.fillRect(0,0,w,h)
    // Each octave wraps on both axes at the same lattice vertices.
    const im=c.getImageData(0,0,w,h),v=new Float32Array(w*h)
    for(let n=4;n<=256;n*=2){
      const samples=Float32Array.from({length:n*n},()=>seed()-.5)
      const pixel=(x,y)=>samples[(y%n)*n+x%n]
      const strength=1.36*Math.pow(4/n,.51)
      for(let y=0;y<h;y++)for(let x=0;x<w;x++){
        const a=x*n/w,b=y*n/h,i=Math.floor(a),j=Math.floor(b)
        let t=a-i,r=b-j
        t=t*t*(3-2*t);r=r*r*(3-2*r)
        const u=pixel(i,j)*(1-t)+pixel(i+1,j)*t
        const l=pixel(i,j+1)*(1-t)+pixel(i+1,j+1)*t
        v[y*w+x]+=strength*(u*(1-r)+l*r)
      }
    }
    for(let i=0;i<v.length;i++){
      const tone=184+v[i]*83
      im.data[4*i]=im.data[4*i+1]=im.data[4*i+2]=tone
    }
    c.putImageData(im,0,0)
  })
}
export class GroundCover{
  constructor(terrain){
    this.grid=new StreetShade(terrain.world)
    const uniforms={rcContact:{value:this.grid.texture},rcVariation:{value:variation()}}
    for(const k of ['lawn','tar','stripes','paving','promenade','plaza','soil'])patch(terrain.material[k],uniforms,k)
  }
  update(p){
    this.grid.update(p)
  }
}
