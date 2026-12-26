import {Autumn} from './autumn.js'
import {trackDepth} from './frustum.js'
import {cityLight} from './glass-sky.js'
import {DryCabins} from './dry-cabin.js'
import {localHour} from './home-lights.js'
import {streetTexture} from './textures.js'
import * as T from 'three'
import {random,clamp} from './mesh.js'
const sunDay=new T.Color(0xffe6c6),gray=new T.Color(0xb9c0cc),night=new T.Color(0x1d2c43)
const dusk=new T.Color(0xff8a4b),dry=new T.Color(0xe1d7c6),blue=new T.Color(0x8dbadb)
function atmosphere(scene){
  // The channels contain light integrated through a 3D layer, transmittance
  // and optical thickness respectively. See tools/clouds.cpp.
  const tex=streetTexture('october')
  tex.wrapS=T.RepeatWrapping
  tex.wrapT=T.MirroredRepeatWrapping
  const uniforms={field:{value:tex},horizon:{value:new T.Color()},zenith:{value:new T.Color()},
    sun:{value:new T.Vector3()},light:{value:new T.Color()},seconds:{value:0},overcast:{value:0},skyDay:{value:1}}
  const shader=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms,
    // The dome is drawn last to avoid shading the pixels behind opaque
    // meshes. Put it exactly on the far plane for every camera. Otherwise
    // its geometric radius masks the outer blocks of the city.
    vertexShader:`varying vec3 dir; void main(){
      dir=position;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      gl_Position.z=gl_Position.w;
    }`,
    fragmentShader:`
    varying vec3 dir;
    uniform sampler2D field;
    uniform float seconds,overcast,skyDay;
    uniform vec3 zenith,horizon,sun,light;
    void main(){
      vec3 d=normalize(dir);
      float y=clamp(d.y,0.,1.);
      // Integer longitudinal repeats meet on the south meridian. The
      // fine layers move at different speeds, retaining their silhouettes
      // above the horizon by reflecting off the poles of the lookup.
      vec2 uv=vec2(atan(d.x,-d.z)*.15915494+seconds*.00016,asin(y)*.63661977);
      vec3 broad=texture2D(field,uv).rgb;
      vec3 fine=texture2D(field,vec2(uv.x*2.-seconds*.000054,.025+uv.y*3.13)).rgb;
      vec3 thin=texture2D(field,vec2(uv.x*5.+seconds*.00016,.04+uv.y*5.2)).rgb;
      vec3 streaks=texture2D(field,vec2(uv.x*9.+.15,.011+uv.y*10.4)).rgb;
      vec3 info=.46*broad+.28*fine+.17*thin+.09*streaks;
      float mass=info.b*.84+(1.-info.r)*.30-.36*info.g;
      float c=smoothstep(.48-.80*overcast,.63-.72*overcast,mass);
      float nearSun=max(dot(d,sun),0.);
      vec3 sky=mix(horizon,zenith,sqrt(y));
      float translucent=clamp((info.g*.56+.012+info.r*.63)*(1.36-overcast*.83),0.,1.);
      float relief=.40*thin.r+.60*streaks.r-.50;
      vec3 clouds=mix(vec3(.038,.052,.079),vec3(.326,.329,.332),
        clamp(.47+info.r*1.04-info.b*1.14+relief*.34,0.,1.));
      clouds*=mix(.134,1.17,skyDay)*(1.31-.82*overcast);
      // Let the warm light of the low sun spill onto the blue-grey cloud base.
      clouds+=light*(.034+.126*info.r)*pow(nearSun,6.);
      sky=mix(sky,clouds,c);
      vec3 bright=light*mix(1.,translucent,c);
      float breaks=smoothstep(.19,.53,info.r*.5+fine.g*.29+thin.g*.13+streaks.g*.21+relief*.39);
      float disc=mix(1.,.12+.92*breaks,c);
      vec3 shafts=bright*vec3(1.,.835,.654);
      sky+=shafts*(pow(nearSun,16.)*.115+pow(nearSun,90.)*disc*.47+pow(nearSun,314.)*disc*1.14+pow(nearSun,2770.)*disc*.85);
      sky+=vec3(1.,.711,.386)*light*pow(nearSun,195.)*disc*(.30+breaks*.91)*c;
      sky+=shafts*smoothstep(.99984,.99995,nearSun)*.59*disc;
      sky=mix(horizon,sky,smoothstep(.0,.118,y));
      gl_FragColor=vec4(sky,1.);
      #include <colorspace_fragment>
    }`
  })
  const mesh=new T.Mesh(new T.SphereGeometry(992,40,28),shader)
  mesh.frustumCulled=false;mesh.renderOrder=9
  scene.add(mesh);return mesh
}
export {forecast} from '../weather.js'
// Three r186 stores PCF shadows in a separate depth texture. The required
// colour attachment is never sampled. Keep it at R8 instead of RGBA8 and
// leave the depth format, comparison, filtering and camera untouched.
function sunTarget(sun,r){
  const shadow=sun.shadow
  // The 512 px native target was faster on dense streets in mobile WebKit.
  if(shadow.mapSize.x===512||shadow.map||!sun.castShadow||!r.shadowMap.enabled||!r.shadowMap.autoUpdate||
     r.shadowMap.type!==T.PCFShadowMap||r.capabilities.reversedDepthBuffer)return
  const {x,y}=shadow.mapSize
  const depth=new T.DepthTexture(x,y,T.UnsignedIntType)
  depth.name=sun.name+'.shadowMap'
  depth.compareFunction=T.LessEqualCompare
  depth.minFilter=depth.magFilter=T.LinearFilter
  const map=new T.WebGLRenderTarget(x,y,{format:T.RedFormat,depthTexture:depth})
  // drawBuffers is local to this framebuffer. Skip writes and colour
  // clears on it, including on the first frame. If the context is reset,
  // default colour writes to R8 are harmless as PCF only reads depth.
  const gl=r.getContext(),target=r.getRenderTarget()
  const face=r.getActiveCubeFace(),level=r.getActiveMipmapLevel()
  try{
    r.setRenderTarget(map)
    gl.drawBuffers([gl.NONE])
    shadow.map=map
  }finally{
    r.setRenderTarget(target,face,level)
  }
}
export class Sky {
  constructor(scene) {
    this.scene=scene
    this.cabins=new DryCabins()
    this.shell=atmosphere(scene)
    scene.fog=new T.FogExp2(0xfde5d3,.004)
    const sun=this.sun=new T.DirectionalLight(0xffde9c,2)
    trackDepth(sun)
    // The first window or reflection can be rendered before the street.
    // Leave map null until then so that pass still requests an update.
    const before=scene.onBeforeRender
    scene.onBeforeRender=function(r,world,camera,target){
      before.call(this,r,world,camera,target)
      sunTarget(sun,r)
    }
    sun.shadow.mapSize.set(1024,1024)
    Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:240})
    sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.019;sun.shadow.bias=-.000105
    this.fill=new T.HemisphereLight(0xecf5fd,0xc0ad9b,1.75)
    scene.add(sun,sun.target,this.fill)
    const buf=new T.BufferGeometry()
    const samples=this.samples=[],rng=random(12)
    for(let i=0;i<1240;i++)samples.push([(rng()-.5)*36,rng()*14,(rng()-.5)*36,12+rng()*5])
    buf.setAttribute('position',new T.BufferAttribute(new Float32Array(samples.length*6),3).setUsage(T.DynamicDrawUsage))
    this.rain=new T.LineSegments(buf,new T.LineBasicMaterial({transparent:true,opacity:.36,color:0xbbd8e6,depthWrite:false}))
    this.rain.frustumCulled=false
    scene.add(this.rain)
    this.autumn=new Autumn(scene)
  }
  quality(q){
    const size=[512,1024,2048][q]
    this.q=q
    if(this.sun.shadow.mapSize.x!==size){
      this.sun.shadow.map?.dispose();this.sun.shadow.map=null
      this.sun.shadow.mapSize.set(size,size)
    }
    this.sun.castShadow=true
    const r=[9.4,22,32][q]
    Object.assign(this.sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r})
    this.sun.shadow.camera.updateProjectionMatrix()
  }
  update(view,p,minutes,t,weather,range,world,cars) {
    this.cabins.set(p,cars)
    const {rain,cloud,wind=.61}=weather,hr=minutes/60
    localHour.value=hr
    const a=(hr-6.4)*Math.PI/11.9
    const day=clamp(Math.sin(a)*3.4+.22,0,1),haze=Math.max(0,1-Math.abs(Math.sin(a))/.52)*day
    const sun=this.sun,fill=this.fill,fog=this.scene.fog
    this.night=1-day
    this.lamps=clamp((hr-15.35)*1.42,0,1)+clamp((7.9-hr)*1.55,0,1)
    // Keep a soft directional key in heavy cloud. Cooler skylight and
    // weaker reflected ground light preserve the form of unlit facades.
    sun.intensity=day*(3.57-cloud*2.38)+.21
    sun.color.copy(sunDay).lerp(dusk,haze*.71).lerp(gray,cloud*.18).lerp(blue,1-day)
    sun.target.position.set(Math.round(p.x),0,Math.round(p.z))
    const bearing=(a-2.614)*1.23-.066
    sun.position.set(92*Math.sin(bearing),Math.max(14,47*Math.abs(Math.sin(a))),-92*Math.cos(bearing)).add(sun.target.position)
    fill.color.set(0xc4ddff).lerp(gray,cloud*.24).lerp(night,.57*(1-day))
    fill.groundColor.set(0xb7a69a).lerp(night,.72*(1-day))
    fill.intensity=1.36+.31*cloud-.66*(1-day)
    fog.color.copy(dry).lerp(gray,.2+cloud*.56).lerp(dusk,haze*.4).multiplyScalar(1-.68*cloud).lerp(night,1-day)
    fog.density=(.84+.135*cloud+.81*rain)/range
    this.shell.position.copy(view.position)
    const uni=this.shell.material.uniforms
    uni.seconds.value=t;uni.horizon.value.copy(fog.color)
    uni.zenith.value.set(0x3371ae).lerp(gray,.59*cloud).lerp(night,1-day).multiplyScalar(.42+.58*day)
    uni.sun.value.subVectors(sun.position,sun.target.position).normalize()
    uni.light.value.copy(sun.color).multiplyScalar(day*(1.1-.86*cloud))
    uni.overcast.value=cloud
    uni.skyDay.value=day
    cityLight.rcDistrictLight.value.copy(uni.light.value)
    cityLight.rcDistrictSun.value.copy(uni.sun.value)
    cityLight.rcDistrictDay.value=day
    this.scene.environmentIntensity=(.38+.27*day)*(1.-.19*cloud)
    const station=p.x>-728&&p.x< -591&&p.z>1280&&p.z<1455
    const drops=this.rain
    drops.visible=rain>.03
    if(drops.visible) {
      const buf=drops.geometry.attributes.position
      const count=Math.floor([430,790,1240][this.q]*rain)
      drops.material.opacity=.14+.117*rain
      const bend=.046+.223*wind,side=.038+.077*wind
      const dx=.39*bend,dz=.39*side
      for(let i=0;i<count;i++){
        const [u,v,w,speed]=this.samples[i],y=(v+14-(t*speed)%14)%14
        const x=u+Math.round((p.x-u)/36)*36-y*bend,z=w+Math.round((p.z-w)/36)*36-y*side
        if(this.cabins.stroke(x,y,z,dx,dz)||station&&world?.ramp?.(x,z)){
          buf.setXYZ(i*2,x,-1,z);buf.setXYZ(i*2+1,x,-1,z)
          continue
        }
        buf.setXYZ(i*2,x,y,z)
        buf.setXYZ(i*2+1,x+dx,y-.39,z+dz)
      }
      buf.clearUpdateRanges()
      buf.addUpdateRange(0,count*6)
      buf.needsUpdate=true
      drops.geometry.setDrawRange(0,count*2)
    }
    this.autumn.update(this.q,t,p,weather,world,cars,this.cabins,this.samples,station)
  }
}
