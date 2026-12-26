import {ShaderChunk} from 'three'

// Keep the five hardware PCF samples and the per-pixel rotation from Three.
// The sample radii and angles are invariant. Rotate the five unit offsets
// together so even a mobile compiler only needs one sine/cosine pair.
function rotatedDisk(source){
  const angle='float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;'
  const taps=/vogelDiskSample\( (\d), 5, phi \) \* radius/g
  if(!source.includes(angle)||source.match(taps)?.length!==5)return source
  return source.replace(angle,angle+`
    vec2 rcSpin=radius*vec2(cos(phi),sin(phi));
    mat2 rcTurn=mat2(rcSpin,vec2(-rcSpin.y,rcSpin.x));`)
    .replace(taps,(_,i)=>{
      const r=Math.sqrt((Number(i)+.5)/5),a=2.399963229728653*i
      return `rcTurn*vec2(${(r*Math.cos(a)).toFixed(9)},${(r*Math.sin(a)).toFixed(9)})`
    })
}

// A zero-power headlight is still attached by day so changing the time
// doesn't recompile the scene. The uniform branch covers the whole draw,
// leaving texture derivatives in the projected headlight mask valid.
function daytime(source){
  const from=source.indexOf('getSpotLightInfo( spotLight,')
  const direct=source.indexOf('RE_Direct(',from)
  const end=source.indexOf(');',direct)
  if(from<0||direct<0||end<=from||source.slice(from,end).includes('#pragma'))return source
  return source.slice(0,from)+'if(any(notEqual(spotLight.color,vec3(0.)))){\n'+
    source.slice(from,end+2)+'\n}\n'+source.slice(end+2)
}
const shadows=rotatedDisk(ShaderChunk.shadowmap_pars_fragment)
const lamps=daytime(ShaderChunk.lights_fragment_begin)

export function streetLighting(shader){
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <shadowmap_pars_fragment>',shadows)
    .replace('#include <lights_fragment_begin>',lamps)
}
