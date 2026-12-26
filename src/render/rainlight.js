import {uploadActive} from './instance-changes.js'
import {wake,wakePars,wakeWaves,wakeColour} from './wake.js'
import {riverLamps} from './river-lamps.js'
import {Pond} from './pond.js'
import {streetTexture} from './textures.js'
import * as T from 'three'
import {reflectSoil} from './road-soil.js'
import avenue from './uraeva.json' with {type:'json'}
import {lamps,lampGlows} from './shoreline.js'
import {canvasTexture,clamp} from './mesh.js'

// Water and wet ground share one reflection buffer. Its projected coordinates
// stay in world space between updates, even while the player turns.
const vp=new T.Vector3(),v=new T.Vector3(),aim=new T.Vector3()
const pars=`
varying vec3 rcWorld;
uniform mat4 rcProject;
uniform sampler2D rcImage;
uniform sampler2D rcStone;
uniform sampler2D rcWaves;
uniform float rcWind,rcRain,rcWet,rcClock,rcDark,rcLamps,rcMirror;
uniform vec3 rcSun,rcBright,rcSky;
uniform vec3 rcBulbs[5];
uniform vec4 rcLampLine[5];
uniform int rcLampCount;
vec3 reflected(vec2 offset,vec3 ray){
  // Project the mirrored surface into a single probe at pavement level.
  // Terrain vertices below street level require the opposite Y displacement.
  vec4 v=rcProject*vec4(rcWorld.x,-rcWorld.y,rcWorld.z,1.);
  vec2 uv=v.xy/max(.01,v.w)*.5+.5+offset;
  float edge=smoothstep(.0,.06,.5-max(abs(uv.x-.5),abs(uv.y-.5)));
  vec3 approx=rcSky*(.67-.39*ray.y);
  return mix(approx,texture2D(rcImage,uv).rgb,rcMirror*edge*step(.01,v.w));
}
`
const gloss=`
  vec3 eyePos=cameraPosition-rcWorld;
  float d=length(eyePos);
  vec3 eye=eyePos/d;
  vec3 stone=texture2D(rcStone,SURFACE_UV).rgb;
  vec2 tiny=stone.rg-.5;
  float gloss=stone.b;
  float water=rcWet*(gloss*.72+.44);
  vec2 noise=tiny*.16+vec2(.011,-.005)*(gloss-.43);
  #ifdef BLACKTOP
    // Adjacent segments and junctions sample the same continuous road.
    vec2 p=rcWorld.xz;
    float trough=texture2D(rcStone,mat2(.017,.021,-.021,.017)*p).b;
    float wear=clamp(stone.b*.71+trough*.43-.068,.0,1.);
    float pool=smoothstep(.86,.95,wear+.252*rcWet)*smoothstep(.41,.9,rcWet);
    float seal=smoothstep(.078,.209,stone.b);
    outgoingLight*=mix(.48,1.,seal)*(.96+.09*trough);
    water=rcWet*(.383+wear*.51+pool*.34);
    gloss=mix(.235+.36*wear,.829,pool);
    noise=tiny*(.231-.195*pool);
    // Expand short-lived rings where water collects. The radial slope is
    // zero at the border, so no loop over neighbouring cells is needed.
    if(rcRain>.024&&d<19.&&pool>.018){
      vec2 uv0=p*3.9;
      vec3 seed=fract(floor(uv0).xyx*vec3(.1031,.1030,.0973));
      seed+=dot(seed,seed.yzx+33.33);
      vec3 rnd=fract((seed.xxy+seed.yxx)*seed.zyx);
      vec2 radial=fract(uv0)-.5-(rnd.xy-.5)*.24;
      float age=fract(rcClock*(1.59+rnd.z*.787)+rnd.x);
      float r=length(radial);
      float wave=1.-smoothstep(.0,.11,abs(r-.33*age));
      float ripple=wave*(1.-age)*(1.-smoothstep(.31,.38,r))*(1.-smoothstep(8.,19.,d));
      noise+=radial*(ripple*rcRain*pool*.285/max(.069,r));
    }
  #endif
  vec3 N=normalize(vec3(noise.x,1.,noise.y));
  vec3 ray=reflect(-eye,N);
  float facing=1.-clamp(abs(eye.y),.0,1.);
  float grazing=facing*facing*facing;
  vec2 offset=vec2(noise.x*.19,noise.y*.43)*(1.55-gloss);
  vec3 mirror=reflected(offset,ray);
  vec3 glint=vec3(0.);
  float ang=clamp(dot(ray,rcSun),0.,1.);
  float sunHalo=exp2(293.*(ang-1.));
  float sunCore=sunHalo*sunHalo;
  glint+=rcBright*(.133*sunHalo+.36*sunCore*sunCore)*gloss;
  float lamplight=0.;
  if(rcLamps>.01&&d<84.&&rcLampCount>0){
    float broken=smoothstep(.31,.59,gloss+tiny.x*.44+tiny.y*.58);
    float sparkle=0.;
    for(int i=0;i<5;i++){
      if(i>=rcLampCount)break;
      vec3 bulb=rcBulbs[i]-rcWorld;
      float inv=inversesqrt(max(1.,dot(bulb,bulb)));
      float falloff=inv*inv;
      float poolLight=min(1.,73.*falloff);
      lamplight+=poolLight*poolLight;
      // The reflection lies between the eye and the light. A radial
      // distance would also paint a streak in the opposite direction.
      // Use both heights relative to this particular patch of bridge.
      vec4 axis=rcLampLine[i];
      float along=dot(-eyePos.xz,axis.xy)*axis.z;
      float center=(along*(eyePos.y+bulb.y)-eyePos.y)*axis.w;
      float scatter=dot(eyePos.xz,vec2(axis.y,-axis.x))+noise.x*1.26;
      float strip=exp2(-9.7*scatter*scatter-144.*center*center)*clamp(along*24.,0.,1.);
      float u=min(1.,dot(ray,bulb)*inv);
      float halo=exp2(292.*(u-1.));
      float core=halo*halo;
      float streak=.19*halo+.81*core*core*halo+strip*(.086+gloss*.72);
      sparkle+=streak*min(1.,469.*falloff);
    }
    glint+=vec3(1.,.586,.286)*rcLamps*sparkle*(.39+broken*1.69);
  }
  outgoingLight*=vec3(1.,.981,.962)*(.89-.56*rcWet);
  outgoingLight+=rcLamps*lamplight*diffuseColor.rgb*vec3(.528,.315,.158);
  float spec=clamp(water*(.086+.34*grazing),0.,.51);
  #ifdef BLACKTOP
    spec*=.83+.58*pool;
    outgoingLight*=1.-.24*pool;
  #endif
  outgoingLight=mix(outgoingLight,mirror*vec3(1.05,.945,.82),spec);
  outgoingLight+=glint*(0.038+water*1.53)*(.37+gloss);
`
const ripples=`
  vec3 eye=normalize(cameraPosition-rcWorld);
  vec2 p=rcWorld.xz;
  // Two non-parallel lengths and speeds avoid coherent scrolling.
  vec2 flow=vec2(rcClock*.017,rcClock*.033);
  vec3 fine=texture2D(rcWaves,p*.079-flow).rgb;
  vec3 rough=texture2D(rcWaves,p.yx*vec2(.036,-.039)+flow.yx*.37).rgb;
  vec2 w=((fine.rg-.5)*vec2(.14,.32)+(rough.gr-.5)*vec2(.1,.17));
  // Short wind waves remain after rain. Very small ripples lose
  // contrast in the distance without increasing the texture budget.
  w*=.64+.61*rcWind+.17*rcRain;
  w*=.71+.29*smoothstep(.011,.102,eye.y);
  ${wakeWaves}
  vec3 N=normalize(vec3(w.x,1.,w.y));
  vec3 ray=reflect(-eye,N);
  vec3 mirror=reflected(w*vec2(.16,.76),ray);
  vec3 s=vec3(.033,.050,.054)*(1.-rcDark*.91);
  float fresnel=pow(1.-clamp(eye.y,0.,1.),4.);
  float luma=dot(mirror,vec3(.24,.66,.10));
  mirror=mix(mirror,vec3(luma),.28);
  vec3 body=mix(s,mirror*vec3(.72,.74,.76),.19+.52*fresnel);
  float u=max(0.,dot(rcSun,ray));
  float split=pow(u,166.)*.042+pow(u,896.)*.2+pow(u,2730.)*.83;
  float flare=dot(normalize(ray.xz),normalize(rcSun.xz));
  float crest=clamp(.65*fine.b+.35*rough.b-w.y*2.,0.,1.);
  float shimmer=smoothstep(.365,.764,crest);
  split+=pow(max(0.,flare),864.)*(.018+.52*shimmer*shimmer);
  float highlight=pow(max(0.,flare),27.)*smoothstep(.48,.85,crest)*.153;
  outgoingLight=body*(.66+.48*crest+.19*rough.g)+rcBright*(split+highlight);
  if(rcLamps>.01){
    vec2 flatRay=normalize(ray.xz);
    for(int i=0;i<5;i++){
      if(i>=rcLampCount)break;
      vec3 bulb=rcBulbs[i]-rcWorld;
      float q=dot(bulb,bulb);
      float line=dot(normalize(bulb.xz),flatRay);
      float nearby=clamp(725./max(1.,q),0.,1.);
      float stripe=pow(max(0.,line),612.)*(.04+shimmer*shimmer);
      outgoingLight+=vec3(.8,.411,.12)*stripe*nearby*rcLamps;
    }
  }
  ${wakeColour}
`
function insert(mat,uniforms,water=false,uv='vMapUv',road=false){
  mat.userData.planar=true
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 rcWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      rcWorld=position;
    `)
    shader.fragmentShader=(road?'#define BLACKTOP 1\n':'')+pars+(water?wakePars:'')+shader.fragmentShader.replace('#include <opaque_fragment>',(water?ripples:gloss.replace('SURFACE_UV',uv))+'\n#include <opaque_fragment>')
  }
  mat.customProgramCacheKey=()=>water?'rcWater':(road?'rcBlacktop':'rcGloss')+uv
}
function halos(scene){
  const map=canvasTexture(96,96,g=>{
    const f=g.createRadialGradient(48,48,1,48,48,48)
    f.addColorStop(0,'rgba(255,244,215,1)')
    f.addColorStop(.055,'rgba(255,228,175,.72)')
    f.addColorStop(.145,'rgba(255,202,136,.347)')
    f.addColorStop(.32,'rgba(252,172,99,.13)')
    f.addColorStop(.59,'rgba(247,157,86,.049)')
    f.addColorStop(.83,'rgba(245,154,83,.013)')
    f.addColorStop(1,'rgba(245,154,83,0)')
    g.fillStyle=f;g.fillRect(0,0,96,96)
  },false)
  const mat=new T.MeshBasicMaterial({map,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false})
  // The lens and a soft shaft in damp air share a single instance.
  // Local z marks the second card. Its height comes from the unused
  // third axis of the lens transform. Both are depth-tested against cars
  // and facades. No extra light, transparent pass or scene depth texture.
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute([
    -.5,.5,0, .5,.5,0, -.5,-.5,0, .5,-.5,0,
    -.5,.5,1, .5,.5,1, -.5,-.5,1, .5,-.5,1],3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute([0,1,1,1,0,0,1,0,0,1,1,1,0,0,1,0],2))
  geometry.setIndex([0,2,1,2,3,1,4,6,5,6,7,5])
  mat.userData.mist={value:0}
  mat.onBeforeCompile=shader=>{
    shader.uniforms.rcMist=mat.userData.mist
    shader.vertexShader='varying float rcShaft;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      vec3 transformed=vec3(position.xy,0.);
      rcShaft=position.z;
      if(rcShaft>.5){
        float width=max(.001,length(instanceMatrix[0].xyz));
        float drop=length(instanceMatrix[2].xyz)/width;
        transformed.x=position.x*drop*(.28+1.12*(1.-uv.y));
        transformed.y=(uv.y-1.)*drop;
      }`)
    shader.fragmentShader='varying float rcShaft; uniform float rcMist;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      if(rcShaft>.5){
        float x=vMapUv.x*2.-1.;
        float halo=1.-x*x;
        float fall=vMapUv.y*vMapUv.y;
        diffuseColor*=vec4(1.,.63,.32,rcMist*halo*halo*fall);
      }else{
        #include <map_fragment>
      }`)
  }
  const m=new T.InstancedMesh(geometry,mat,256)
  m.instanceMatrix.setUsage(T.DynamicDrawUsage)
  m.frustumCulled=false;m.count=0;m.renderOrder=8
  scene.add(m);return m
}
const val=value=>({value})
// Per-camera constants for five streetlights, shared by every pavement
// fragment. The rear-view mirror draws the same roads with a different eye.
function alignLamps(uniforms){
  let last
  const align=(_,scene,camera)=>{
    if(last===camera||uniforms.rcLamps.value<=.01)return
    last=camera
    const p=camera.position
    for(let i=0;i<uniforms.rcLampCount.value;i++){
      const b=uniforms.rcBulbs.value[i]
      const x=b.x-p.x,z=b.z-p.z,inv=1/Math.sqrt(Math.max(.0001,x*x+z*z))
      uniforms.rcLampLine.value[i].set(x*inv,z*inv,inv,1/Math.max(1,p.y+b.y))
    }
  }
  align.invalidate=()=>{last=null}
  return align
}
export class RainLight{
  constructor(scene,world,mat){
    const t=streetTexture('spec-gloss')
    t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
    const waves=streetTexture('ripple')
    waves.wrapS=waves.wrapT=T.RepeatWrapping
    waves.anisotropy=4
    this.scene=scene
    this.probe=new T.PerspectiveCamera()
    this.halo=halos(scene)
    this.bulbs=avenue.lights.map(b=>({...b,x:b.x+.52,z:b.z-1.566,standard:true}))
      .concat(lamps.map(b=>({...b,twin:lampGlows(b)})),world.sites.lamps.map(b=>({...b,y:4.54})),world.sites.civicLamps||[],world.sites.railLamps||[])
    for(const span of world.sites.riverBridges||[]){
      for(const b of span.lamps)this.bulbs.push({...b,rail:true})
    }
    this.o=new T.Object3D()
    this.frame=0
    this.uniforms={
      rcClock:val(0),rcWind:val(0),rcRain:val(0),rcWet:val(0),rcMirror:val(0),rcDark:val(0),rcLamps:val(0),
      rcSun:val(new T.Vector3()),rcBright:val(new T.Color()),rcSky:val(scene.fog.color),
      rcImage:val(null),rcProject:val(new T.Matrix4()),rcStone:val(t),rcWaves:val(waves),
      rcBulbs:val(Array.from({length:5},()=>new T.Vector3())),
      rcLampLine:val(Array.from({length:5},()=>new T.Vector4())),rcLampCount:val(0)
    }
    this.wake=wake(scene,this.uniforms)
    this.riverLamps=riverLamps(scene,this.uniforms,world)
    insert(mat.river,this.uniforms,true)
    reflectSoil(mat.soil,this.uniforms,pars)
    const road=streetTexture('tarmac')
    road.wrapS=road.wrapT=T.RepeatWrapping
    road.anisotropy=4
    insert(mat.tar,{...this.uniforms,rcStone:val(road)},false,'rcWorld.xz*.078125',true)
    for(const k of ['promenade','plaza','paving'])insert(mat[k],this.uniforms,false,k==='paving'?'rcWorld.xz*.078':'vMapUv')
    this.align=alignLamps(this.uniforms)
    for(const k of ['tar','promenade','plaza','paving'])mat[k].onBeforeRender=this.align
    mat.lawn.userData.planar=true
    mat.stripes.userData.planar=true
  }
  update(r,camera,s,sky,q,terrain,landmarks){
    const u=this.uniforms,shade=sky.shell.material.uniforms
    this.wake(s,sky.night)
    u.rcClock.value=s.t
    u.rcWet.value=s.weather.wet
    u.rcWind.value=s.weather.wind??.61
    u.rcRain.value=s.weather.rain*(q===0?.73:1)
    u.rcSun.value.copy(shade.sun.value)
    u.rcBright.value.copy(shade.light.value)
    u.rcDark.value=sky.night
    u.rcLamps.value=sky.lamps
    this.align.invalidate()
    u.rcLampCount.value=0
    const m=this.halo,o=this.o,bulbs=u.rcBulbs.value
    m.count=0
    let shining=null
    if(sky.lamps>.01){
      const p=camera.position
      // Static lamp positions are fixed. From any point within 24 m of
      // this centre all bulbs in the 374.17 m search fit within 400 m.
      // Keep original order for ties and recheck broken lamps every frame.
      if(!this.localBulbs||(p.x-this.lampX)**2+(p.z-this.lampZ)**2>24**2){
        this.lampX=p.x;this.lampZ=p.z
        this.localBulbs=this.bulbs.filter(b=>(p.x-b.x)**2+(p.z-b.z)**2<=400**2)
      }
      const near=[]
      for(const b of this.localBulbs){
        b.range=(p.x-b.x)**2+(p.z-b.z)**2
        if(b.standard&&b.range<12000){
          const id='standard_'+Math.round((b.x-.52)*10)+'_'+Math.round((b.z+1.566)*10)
          if(s.fixtures.objects.get(id)?.hp===0)b.range=Infinity
        }
        if(b.range<140000)near.push(b)
      }
      for(const b of s.fixtures.objects.values())if((b.kind==='lamp'||b.street)&&b.hp){
        const range=(b.x-p.x)**2+(b.z-p.z)**2
        if(range<15000)near.push(b.street?{x:b.x+b.sin*1.65,z:b.z-b.cos*1.65,y:8.262+(b.ground||0),range}:{x:b.x,z:b.z,y:5.61+(b.ground||0),range,small:true})
      }
      near.sort((a,b)=>a.range-b.range)
      shining=near
      u.rcLampCount.value=Math.min(bulbs.length,near.length)
      for(let i=0;i<u.rcLampCount.value;i++){
        const b=near[i]
        bulbs[i].set(b.x,b.y,b.z)
      }
      o.quaternion.copy(camera.quaternion)
      const haze=1+.09*(sky.night||0)+.29*(s.weather.rain||0)
      const tilt=clamp(1-Math.abs(camera.matrixWorld.elements[9])*1.5,0,1)
      m.material.userData.mist.value=(.047+.097*sky.night+.17*(s.weather.rain||0))*tilt
      const glow=(x,y,z,scale,drop)=>{
        vp.set(x,y,z)
        const d=vp.distanceTo(p)
        if(d>373||m.count>=256)return
        v.subVectors(p,vp)
        o.position.copy(vp).addScaledVector(v,.27/Math.max(.27,d))
        o.scale.setScalar(haze*scale*(1+Math.min(1.34,d*.007))*clamp((373-d)/62,0,1))
        o.scale.z=drop*clamp((132-d)/55,0,1)
        o.updateMatrix();m.setMatrixAt(m.count++,o.matrix)
      }
      // Include traffic lights and permanent lamps in one distance order
      // so the 256 slots always favour nearby, intact fixtures.
      for(const b of near){
        if(m.count>=256)break
        if(b.twin){
          for(const head of b.twin)glow(head.x,head.y,head.z,2.09,3.8)
        }else glow(b.x,b.y,b.z,b.rail?1.34:b.small?2.39:2.77,b.rail?2.1:Math.min(7.7,Math.max(1,b.y-.3)))
      }
      m.material.opacity=(.53+.37*sky.night)*sky.lamps
      uploadActive(m)
    }
    this.riverLamps(shining,camera,!!shining)
    m.visible=m.count>0
    const desired=[terrain?.backdrop?256:0,432,704][q]
    if(!desired){
      u.rcMirror.value=0
      if(this.target){this.target.dispose();this.target=null;u.rcImage.value=null}
      return
    }
    const h=Math.round(desired/camera.aspect)
    let fresh=!this.target
    if(fresh)this.target=new T.WebGLRenderTarget(desired,h)
    if(this.target.height!==h||this.target.width!==desired){this.target.setSize(desired,h);fresh=true}
    const probe=this.probe,ref=this.target
    const turn=Math.abs(camera.quaternion.dot(this.facing??camera.quaternion))
    if(!fresh){
      if(q>0){
        // A forced refresh after a resize or turn starts a new interval.
        // Avoid drawing the same reflection again on the very next frame.
        if(turn>.9991&&s.t>=this.lastProbe&&Math.abs(s.minutes-this.lastLight)<2&&
          (probe.position.x-camera.position.x)**2+(probe.position.z-camera.position.z)**2<24**2&&
          ++this.frame<(q===1?4:2))return
      }else if(turn>.993&&this.lastProbe<=s.t&&s.t-this.lastProbe<.295&&
        Math.abs(s.minutes-this.lastLight)<2&&Math.abs(camera.fov+9-probe.fov)<1&&
        (probe.position.x-camera.position.x)**2+(probe.position.z-camera.position.z)**2<16&&
        Math.abs(probe.position.y+camera.position.y)<1)return
    }
    this.frame=0
    this.lastProbe=s.t;this.lastLight=s.minutes
    if(!this.facing)this.facing=new T.Quaternion()
    this.facing.copy(camera.quaternion)
    probe.copy(camera)
    probe.position.y=-camera.position.y
    camera.getWorldDirection(aim)
    aim.y=-aim.y
    probe.up.set(0,-1,0)
    probe.lookAt(aim.add(probe.position))
    probe.fov=Math.min(camera.fov+9,122)
    probe.updateProjectionMatrix();probe.updateMatrixWorld()
    u.rcProject.value.multiplyMatrices(probe.projectionMatrix,probe.matrixWorldInverse)
    const hidden=[]
    if(q>0)this.scene.traverseVisible(obj=>{
      if(!obj.isMesh)return
      if(obj.userData.belowStreet||obj.material.userData?.distant||obj.material.userData?.planar||obj.isSkinnedMesh||obj.material.transparent){
        obj.visible=false;hidden.push(obj)
      }
    })
    // Never sample the attachment while drawing it. Sharing the main
    // shadow map avoids a second sun pass for each reflection update.
    const auto=r.shadowMap.autoUpdate
    r.shadowMap.autoUpdate=!sky.sun.shadow.map
    const normal=r.getRenderTarget()
    try{
      r.setRenderTarget(ref)
      if(q===0){
        this.pond??=new Pond(sky)
        this.pond.draw(r,probe,sky,terrain.backdrop.cells,landmarks)
      }else r.render(this.scene,probe)
      // Only colour survives until the next reflection. Tile GPUs may
      // discard the transient depth buffer before switching targets.
      const gl=r.getContext()
      gl.invalidateFramebuffer(gl.DRAW_FRAMEBUFFER,[gl.DEPTH_ATTACHMENT])
    }finally{
      r.shadowMap.autoUpdate=auto
      r.setRenderTarget(normal)
      for(const obj of hidden)obj.visible=true
    }
    u.rcMirror.value=q===0?.81:1;u.rcImage.value=ref.texture
  }
}
