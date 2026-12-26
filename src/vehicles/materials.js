import * as T from 'three'
import {startingMud} from './wash.js'
import { random } from '../render/mesh.js'

// One repeatable, tightly packed 256 KiB mask for the whole fleet.
// R is road grit, G larger dried splashes, B rain streaks, A droplets.
function weathering() {
  const size=256, data=new Uint8Array(size*size*4), rand=random(0xd52f4)
  for(let i=0;i<data.length;i+=4) data[i]=Math.round(255*rand())
  function spot(x,z,rx,rz,channel,k) {
    for(let i=-Math.ceil(rx);i<=rx;i++)for(let j=-Math.ceil(rz);j<=rz;j++){
      const d=(i/rx)**2+(j/rz)**2
      if(d>1)continue
      const index=((x+i&255)+(z+j&255)*size)*4+channel
      const gain=channel===3?(i+j>0?.36:1):Math.sqrt(1-d)
      data[index]=Math.max(data[index],Math.round(k*gain))
    }
  }
  for(let i=0;i<1900;i++) {
    const x=rand()*256|0,y=rand()*256|0
    const radius=.56+rand()**3*5
    spot(x,y,radius*1.6,radius,1,69+rand()*173)
    if(i<166)spot(x,y,.76+rand()*2.9,6+rand()*32,2,25+rand()*176)
    spot(x,y,radius*.24,radius*.29,3,121+rand()*133)
  }
  const texture=new T.DataTexture(data,size,size)
  texture.wrapS=texture.wrapT=T.RepeatWrapping
  texture.magFilter=T.LinearFilter
  texture.minFilter=T.LinearMipmapLinearFilter
  texture.generateMipmaps=true
  texture.needsUpdate=true
  return texture
}

function lampLens(){
  if (typeof document==='undefined') return null
  const canvas=document.createElement('canvas')
  canvas.width=512
  canvas.height=1024
  const c=canvas.getContext('2d')
  // Fluted lens with concentric reflector and a dark gasket.
  const g=c.createRadialGradient(255,123,3,259,128,282)
  g.addColorStop(0,'#ffffff')
  g.addColorStop(.33,'#f3f3f3')
  g.addColorStop(.65,'#cacaca')
  g.addColorStop(.94,'#989898')
  g.addColorStop(1,'#686868')
  c.fillStyle=g
  c.fillRect(0,0,512,256)
  for(let i=0;i<512;i+=12){
    c.fillStyle='rgba(0,0,0,.24)'
    c.fillRect(i,0,3,256)
    c.fillStyle='rgba(255,255,255,.3)'
    c.fillRect(i+3,0,4,256)
  }
  for(let i=2;i<256;i+=31){
    c.fillStyle='rgba(25,25,25,.14)'
    c.fillRect(0,i,512,3)
  }
  c.strokeStyle='#646464'
  c.lineWidth=14
  c.strokeRect(0,0,512,256)
  c.lineWidth=3
  c.strokeStyle='#ffffff'
  c.strokeRect(10,10,492,236)
  const rand=random(1276)
  const plates=['К742РС','А214КТ','Т182КР','С607ТК','Р410ОР','А218ЕК','О337МР','Х144ТМ',
    'С157ВН','Е662ОС','А438АР','Т287КК','О355МР','В145УА','Р246ЕТ','Х712СК','Т041РР','А538КН']
  for (const [j,letters] of plates.entries()) {
    c.save()
    if(j<2)c.translate(0,256+j*128)
    else {
      c.translate((j%2)*256,512+Math.floor((j-2)/2)*64)
      c.scale(.5,.5)
    }
    const police=j===1||j===4||j===17
    c.fillStyle=police?'#193a68':'#ece9e1'
    c.fillRect(0,0,512,128)
    c.fillStyle=c.strokeStyle=police?'#f0f3f2':'#17191b'
    c.lineWidth=5
    c.beginPath()
    c.roundRect(6,7,500,114,11)
    c.stroke()
    c.fillRect(387,6,4,115)
    c.textAlign='center'
    for (let i=0;i<6;i++) {
      const digit=i>0&&i<4
      c.font='700 '+(digit?112:87)+'px "Arial",sans-serif'
      c.fillText(letters[i],44+60*i,104,51)
    }
    c.font='700 91px Arial,sans-serif'
    c.fillText('12',446,79,91)
    c.font='700 21px Arial,sans-serif'
    c.fillText('RUS',420,109,45)
    for (const [i,color] of ['#fefcff','#19427a','#b42527'].entries()){
      c.fillStyle=color
      c.fillRect(450,88+7*i,43,7)
    }
    c.fillStyle='rgba(78,56,40,.34)'
    for(let i=0;i<530;i++)c.fillRect(rand()*512,110*rand()+11,rand()*3,rand()*4)
    c.fillStyle='#575553'
    for (const x of [18,494]){
      c.beginPath()
      c.arc(x,64,5,0,Math.PI*2)
      c.fill()
    }
    c.restore()
  }
  const texture=new T.CanvasTexture(canvas)
  texture.colorSpace=T.SRGBColorSpace
  texture.anisotropy=4
  return texture
}

export const vehicleSpatter=weathering()
const dirt={value:vehicleSpatter}
const flow={value:0}
const finish={value:new T.Vector4(startingMud,-30,30,0)}
const rain={value:0}, night={value:0}
export function vehicleWeather(damp,dark) {
  rain.value=damp
  night.value=dark
}
export const lampMat = new T.MeshBasicMaterial({
  vertexColors:true,side:T.DoubleSide,toneMapped:false,map:lampLens(),
})
export const paintMat = new T.MeshStandardMaterial({
  vertexColors:true, roughness:.32, metalness:.24, side:T.DoubleSide,
})
export const glassMat = new T.MeshStandardMaterial({
  vertexColors:true, roughness:.08, metalness:.24, transparent:true,
  opacity:.64, side:T.DoubleSide, depthWrite:false,
})
glassMat.forceSinglePass=true

// The bottom (fully blurred) level of dome-v1 varies almost entirely
// with elevation. Its six face centres in linear colour give this fit.
// Reserve the one city lookup for a sharper image in the clear finish.
// Blend it into that same diffuse lobe as dirt, rubber or foam dull it.
function skyFinish(shader,mip){
  shader.fragmentShader=shader.fragmentShader.replace('#include <lights_fragment_maps>',`
    vec3 rcFinishRay=reflect(-geometryViewDir,geometryNormal)*mat3(viewMatrix);
    #if defined(USE_ENVMAP) && defined(ENVMAP_TYPE_CUBE_UV)
      float rcSkyNormal=dot(geometryNormal,viewMatrix[1].xyz);
      vec3 rcFill=vec3(.205,.187,.166)+rcSkyNormal*vec3(.087,.085,.086);
      iblIrradiance+=rcFill*(PI*envMapIntensity);
      vec3 rcCity=bilinearCubeUV(envMap,envMapRotation*rcFinishRay,min(${mip}.,CUBEUV_MAX_MIP));
      float rcMatte=smoothstep(.12,.65,material.roughness);
      radiance+=mix(rcCity,rcFill,rcMatte)*envMapIntensity;
    #endif
  `)
}

function modify(shader) {
  shader.uniforms.streetDirt=dirt
  shader.uniforms.streetFinish=finish
  shader.uniforms.streetFlow=flow
  shader.uniforms.rainFilm=rain
  shader.uniforms.afterDark=night
  const vary='varying vec3 carLocal; varying vec3 carUp; varying vec3 carAlong; varying vec2 carUV; varying vec2 carTrim;\n'
  shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    carLocal=position;carTrim=uv;
    carUp=normalMatrix[1];carAlong=normalMatrix[2];
    vec3 n=abs(normal);
    carUV=n.y>max(n.x,n.z)?position.xz:(n.z>n.x?position.xy:position.zy);
  `)
  shader.fragmentShader=vary+`
    uniform sampler2D streetDirt;
    uniform vec4 streetFinish;
    uniform float streetFlow;
    // Noise at two frequencies breaks the foam line around the jet.
    vec3 shampoo(vec4 marks){
      if(streetFinish.w<=.0)return vec3(0.);
      vec2 panel=vec2(dot(carLocal.xz,vec2(.861,.743)),carLocal.y-.23*carLocal.x+.088*carLocal.z);
      vec4 soapy=texture2D(streetDirt,panel*vec2(.54,.363)+vec2(.0,streetFlow*.047));
      float z=carLocal.z+(marks.g-.29)*.205+(marks.r-.5)*.13+soapy.b*.153;
      float applied=1.-smoothstep(-.19,.17,z-streetFinish.y);
      float rinsed=smoothstep(-.11,.19,z-streetFinish.z);
      float bubbles=.509+.216*marks.r-.17*marks.b+.16*marks.g;
      bubbles+=.29*soapy.g+.191*soapy.b-.177*smoothstep(.563,.814,soapy.r);
      bubbles=clamp(bubbles,.18,.987);
      return vec3(applied*(1.-rinsed)*bubbles,rinsed,applied*streetFinish.w);
    }
    uniform float rainFilm;
    uniform float afterDark;
  `+shader.fragmentShader
}

paintMat.onBeforeCompile=shader=>{
  modify(shader)
  skyFinish(shader,6)
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    vec4 marks=texture2D(streetDirt,carUV*.74);
    float strip=1.-smoothstep(.19,.815,carLocal.y);
    float bright=max(max(diffuseColor.r,diffuseColor.g),diffuseColor.b);
    float trim=1.-smoothstep(.012,.059,bright);
    float patina=strip*(.075+.27*marks.g+.104*marks.r+.069*marks.b);
    vec3 suds=shampoo(marks);
    float soil=streetFinish.x*(1.-suds.y);
    float grime=patina*(.85-.24*rainFilm)*min(3.,soil*3.43);
    float sprayZone=1.-smoothstep(.19,.984,carLocal.y-.112*marks.b);
    float tyreDirt=smoothstep(.35,.91,soil)*sprayZone;
    grime=min(.96,grime+tyreDirt*(.23+.46*marks.g+.19*marks.r));
    vec3 clay=mix(vec3(.115,.087,.059),vec3(.056,.041,.029),rainFilm);
    diffuseColor.rgb=mix(diffuseColor.rgb,clay,grime);
    float outside=smoothstep(.611,.74,abs(carLocal.x));
    outside=max(outside,max(smoothstep(1.19,1.363,carLocal.y),smoothstep(1.27,1.64,abs(carLocal.z))));
    float sud=suds.x*outside;
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.781,.839,.887),sud);
    diffuseColor.rgb*=1.+(marks.r-.5)*.064;
    roughnessFactor=clamp(.191+grime*.5+.44*trim+marks.b*.07-.084*rainFilm,.069,.94);
    metalnessFactor=mix(.265+.26*smoothstep(.15,.55,bright),.036,trim);
    roughnessFactor=clamp(roughnessFactor-.081*suds.z+.317*sud,.057,1.);
    metalnessFactor*=1.-sud;
    if(carTrim.x>1.5 && carTrim.x<2.5) {
      // Coarse glass reflects the sky and a dark sill with tinted interior.
      float v=smoothstep(.35,.76,carTrim.y);
      diffuseColor.rgb=mix(vec3(.019,.031,.040),vec3(.11,.161,.2),v);
      roughnessFactor=.086;
      metalnessFactor=.39;
    }
  `).replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    // The stamped door skin is slightly convex. The arch lip, bonnet
    // and roof have a different normal profile. Bend only the specular
    // highlights, preserving the silhouette and all glass boundaries.
    vec3 lateral=cross(carUp,carAlong);
    float side=abs(dot(lateral,normal));
    float hoodDot=abs(dot(carUp,normal));
    float arc=carLocal.y-.614;
    float bend=smoothstep(.531,.723,carLocal.y)*.141-.067;
    float curvature=clamp(arc*.516+bend,-.248,.19);
    float wave=.054*clamp(carLocal.z,-1.,1.);
    float form=smoothstep(.86,.997,side)*smoothstep(.338,.826,abs(carLocal.x));
    float sweep=clamp(carLocal.x,-1.,1.);
    normal=normalize(normal+
      (carUp*curvature+carAlong*wave)*form+
      (lateral*sweep*.147+carAlong*.054*carLocal.z)*smoothstep(.86,.998,hoodDot));
  `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float underbody=mix(.41,1.,smoothstep(.09,.79,carLocal.y));
    reflectedLight.indirectDiffuse*=underbody;
    // Keep the horizon level as the chassis pitches. A grazing angle
    // exposes a narrow neutral highlight over the coloured base coat.
    float horizon=1.-smoothstep(.0,.205,abs(rcFinishRay.y-.18));
    float edge=1.-saturate(dot(geometryViewDir,geometryNormal));
    float lacquer=outside*(1.-.84*trim)*(1.-grime)*(1.-sud);
    float sheen=(.15+.85*edge*edge)*smoothstep(-.1,.14,rcFinishRay.y);
    vec3 skyCoat=mix(vec3(.074,.106,.157),vec3(.077,.086,.099),rainFilm);
    vec3 line=vec3(.065,.064,.061)*horizon*(.52+.48*form);
    totalEmissiveRadiance+=(skyCoat*sheen+line)*lacquer*(1.-afterDark*.9)*(.84+.41*rainFilm);
    reflectedLight.indirectSpecular*=underbody*(1.72+(.68*rainFilm+1.15*form)*lacquer);
    totalEmissiveRadiance+=vec3(.028,.03,.035)*marks.a*rainFilm*(1.-afterDark*.74);
    if(carTrim.x>4.5)totalEmissiveRadiance+=vec3(.92,.508,.113);
    else if(carTrim.x>2.5)totalEmissiveRadiance+=(carTrim.x<3.5?vec3(.85,.76,.59):vec3(.46,.018,.014))*(.46+afterDark);
    else if(carTrim.x>1.5)totalEmissiveRadiance+=vec3(.022,.035,.046)*carTrim.y*(1.-afterDark*.8);
  `)
}
glassMat.onBeforeCompile=shader=>{
  modify(shader)
  skyFinish(shader,7)
  shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_maps>',`
    #include <normal_fragment_maps>
    vec4 marks=texture2D(streetDirt,carUV*1.34);
    float paneSide=abs(dot(carAlong,normal));
    normal=normalize(normal+carUp*(.079*(carLocal.y-1.144))+
      carAlong*(1.-paneSide)*.038*carLocal.z+
      cross(carUp,carAlong)*carLocal.x*.059*paneSide);
    float grazing=1.-saturate(abs(dot(normal,normalize(vViewPosition))));
    float edge=grazing*grazing;
    roughnessFactor+=.083*marks.b+rainFilm*marks.a*.17;
    diffuseColor.a=min(.95,mix(.29,.57,smoothstep(4.,17.,length(vViewPosition)))+edge*.59+marks.b*.087);
    vec3 suds=shampoo(marks);
    float dried=streetFinish.x*(1.-suds.y)*marks.g*(1.-smoothstep(.77,1.16,carLocal.y));
    diffuseColor.a=min(.991,diffuseColor.a+.117*dried+.565*suds.x);
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.765,.814,.851),suds.x);
    roughnessFactor=clamp(roughnessFactor+.1*dried+.44*suds.x,.06,1.);
  `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    float sky=smoothstep(-.12,.53,rcFinishRay.y);
    #ifdef USE_ENVMAP
      totalEmissiveRadiance+=vec3(.027,.047,.069)*sky;
    #else
      totalEmissiveRadiance+=vec3(.091,.123,.14)*sky;
    #endif
    totalEmissiveRadiance+=(vec3(.157,.17,.181)*edge+.26*rainFilm*marks.a);
    totalEmissiveRadiance*=(1.-afterDark*.81)*(1.-suds.x);
    reflectedLight.indirectSpecular*=1.98+.69*grazing;
  `)
}

export const rimMat=new T.MeshStandardMaterial({
  vertexColors:true,metalness:.33,roughness:.43,side:T.DoubleSide,
})
rimMat.onBeforeCompile=shader=>{
  skyFinish(shader,3)
  shader.uniforms.streetDirt=dirt
  shader.uniforms.streetFinish=finish
  shader.vertexShader='varying vec3 wheelPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    wheelPoint=position;
    #ifdef USE_INSTANCING
      wheelPoint=(instanceMatrix*vec4(position,1.)).xyz;
    #endif
  `)
  shader.fragmentShader='varying vec3 wheelPoint; uniform sampler2D streetDirt; uniform vec4 streetFinish;\n'+shader.fragmentShader
  shader.fragmentShader=shader.fragmentShader.replace('#include <metalnessmap_fragment>',`
    #include <metalnessmap_fragment>
    float spoke=smoothstep(.029,.364,diffuseColor.g);
    metalnessFactor=mix(.015,.664,spoke);
    roughnessFactor=mix(.743,.266,spoke);
    if(streetFinish.x>.301||streetFinish.w>0.){
      vec4 pattern=texture2D(streetDirt,wheelPoint.zy*1.193);
      float z=wheelPoint.z+.117*(pattern.g-.5);
      float rinse=smoothstep(-.13,.14,z-streetFinish.z);
      float amount=smoothstep(.3,1.,streetFinish.x)*(1.-rinse)*(.277+.59*pattern.g);
      float foam=(1.-smoothstep(-.188,.192,z-streetFinish.y))*(1.-rinse);
      foam*=clamp(.377+.529*pattern.g+.26*pattern.r-.274*pattern.b,.04,.849);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.081,.061,.043),amount);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.69,.75,.762),foam);
      roughnessFactor=clamp(roughnessFactor+.3*amount-.34*rinse,.101,.94);
      metalnessFactor*=1.-foam;
    }
  `).replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    reflectedLight.indirectSpecular*=1.+1.45*spoke;
  `)
}
