import {DataTexture,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter,MeshLambertMaterial,DoubleSide} from 'three'
import {random} from './mesh.js'

// Mipmapped 8 by 8 bays. RGB modulates the actual wall colour and alpha
// carries warm light behind a small subset of windows. At a distance each
// window is smaller than a pixel, so coverage must be filtered, not rounded.
export function windowPattern(){
  const size=128,rng=random(23025),pixels=new Uint8Array(size*size*4)
  for(let j=0;j<8;j++)for(let i=0;i<8;i++){
    const balcony=i===2||i===6
    const light=rng()<.24,tone=.6+.48*rng(),tint=.75+.144*rng()
    const l=balcony?2:4,r=balcony?13:11
    for(let y=0;y<16;y++)for(let x=0;x<16;x++){
      const n=((16*j+y)*size+16*i+x)*4
      const pane=x>=l&&x<=r&&y>=4&&y<=11
      let level=(y===0?.73:1)*tint
      if(pane){
        level=tone*(.063+.006*y)
        if(x===l||x===r||y===4||x===8)level=tint*.747
        if(y===11)level*=.54
      }else if(y===3&&x>=l-1&&x<=r+1)level*=.39
      else if(balcony&&y<=2)level*=.63
      pixels[n]=Math.round(249*level)
      pixels[n+1]=Math.round(246*level)+(pane?7:0)
      pixels[n+2]=Math.round(249*level)+(pane?17:0)
      pixels[n+3]=light&&pane&&level<.35?244:0
    }
  }
  const map=new DataTexture(pixels,size,size)
  map.wrapS=map.wrapT=RepeatWrapping
  map.magFilter=LinearFilter
  map.minFilter=LinearMipmapLinearFilter
  map.generateMipmaps=true
  map.needsUpdate=true
  return map
}

export function distantStreet(){
  const mat=new MeshLambertMaterial({vertexColors:true,side:DoubleSide})
  const pattern=windowPattern()
  mat.addEventListener('dispose',()=>pattern.dispose())
  mat.customProgramCacheKey=()=>'skyline-window-1'
  mat.onBeforeCompile=shader=>{
    shader.uniforms.streetPattern={value:pattern}
    shader.vertexShader='varying vec2 blockUV;\n'+shader.vertexShader.replace('#include <uv_vertex>',
      '#include <uv_vertex>\n blockUV = uv;')
    shader.fragmentShader='varying vec2 blockUV; uniform sampler2D streetPattern;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',`
        #include <emissivemap_fragment>
        if(blockUV.x<-.5){
          vec4 bay=texture2D(streetPattern,blockUV);
          diffuseColor.rgb*=bay.rgb;
          #if NUM_HEMI_LIGHTS > 0
            float dusk=1.-smoothstep(.22,.91,hemisphereLights[0].skyColor.r);
            totalEmissiveRadiance+=vec3(.562,.295,.118)*bay.a*dusk;
          #endif
        }`)
  }
  return mat
}
