import * as T from 'three'
import {tourPose} from '../life/river-trip.js'

// xy is fixed in world coordinates after contact. z is the instant
// of impact and w determines spread, foam and decay.
export const wakePars=`
uniform vec4 rcWake;
uniform vec3 rcSwim;
uniform vec4 rcTour[3];
uniform int rcTourCount;
uniform vec4 rcSplashes[6];
`
export const wakeWaves=`
  float foam=0.,shadowWater=0.;
  for(int j=0;j<3;j++){
    if(j>=rcTourCount)break;
    vec4 craft=rcTour[j];
    vec2 d=p-craft.xy;
    if(dot(d,d)<48.){
      float speed=length(craft.zw);
      vec2 stern=craft.zw/max(.01,speed);
      vec2 across=vec2(-stern.y,stern.x);
      float side=dot(d,across)+(rough.g-.5)*.136;
      float behind=dot(d,stern)+.226*(fine.g-.5);
      float beam=abs(side);
      float hullShadow=beam*beam*.835+behind*behind*.346;
      shadowWater=max(shadowWater,exp(-hullShadow*1.67));
      float ripple=beam-.585-max(behind,0.)*.405;
      float mask=smoothstep(-1.61,-.58,behind)*(1.-smoothstep(.69,5.4,behind));
      float peak=exp(-ripple*ripple*8.1)*mask*speed;
      float wave=sin(ripple*17.+rcClock*3.1+fine.g*6.+rough.r*4.);
      w+=across*wave*peak*.209*sign(side);
      foam+=peak*smoothstep(.43,.88,fine.b+.371*rough.g)*(.054+.23*abs(wave));
    }
  }
  vec2 rel=p-rcWake.xy;
  if(rcSwim.x>.0&&dot(rel,rel)<49.){
    vec2 side=vec2(-rcWake.w,rcWake.z);
    vec2 local=vec2(dot(side,rel),-dot(rcWake.zw,rel));
    float broad=rcSwim.z;
    vec2 boat=local/vec2(broad,.79+broad*.34);
    vec2 noisy=boat+(fine.rg-.5)*.24+(rough.gr-.5)*.145;
    vec2 turn=vec2(noisy.x*1.52,noisy.y);
    float cover=dot(turn,turn);
    shadowWater=max(shadowWater,exp(-cover*2.)*rcSwim.x);

    float power=rcSwim.y;
    float fan=abs(noisy.x)-.24-.44*max(0.,noisy.y);
    float mask=power*smoothstep(-1.,0.,noisy.y)*(1.-smoothstep(.2,4.7,noisy.y));
    float beat=sin(fan*18.+rcClock*3.1+fine.g*6.+rough.r*4.);
    float line=exp(-fan*fan*9.)*mask;
    w+=side*line*beat*.125*sign(noisy.x);
    foam+=(.038+.153*smoothstep(.12,.69,abs(beat)))*line;
    foam+=.044*power*exp(-abs(noisy.x)*2.1)*mask;
    for(int i=0;i<6;i++){
      vec4 impact=rcSplashes[i];
      float age=rcClock-impact.z;
      if(age>=0.&&age<1.92&&impact.w>.0){
        vec2 delta=p-impact.xy;
        float r=length(delta)+.0001;
        float track=r-.087-age*(.621+.24*impact.w)+(fine.g-.5)*.088;
        float fall=impact.w*max(0.,1.-age*.524);
        float envelope=fall*exp(-track*track*17.);
        float small=cos(track*39.+age*2.7);
        w+=delta/r*(small*.198*envelope);
        foam+=envelope*(.078+.061*small)+fall*exp(-r*r*8.95-age*5.)*.318;
      }
    }
    foam*=smoothstep(.382,.863,texture2D(rcWaves,p*.583-flow*2.716).b+
        .43*fine.g+.25*rough.r-.195);
  }
`
export const wakeColour=`
  outgoingLight*=1.-.615*shadowWater;
  outgoingLight=mix(outgoingLight,vec3(.378,.427,.448)*(1.-.87*rcDark),min(.845,foam));
`

// A single instanced strip of droplets follows the same impacts as the
// shader. Each droplet has a short ballistic arc and a damped return.
export function wake(scene,uniforms){
  const origin=new T.Vector4(),power=new T.Vector3(),hits=Array.from({length:6},()=>new T.Vector4(0,0,-10,0))
  Object.assign(uniforms,{rcWake:{value:origin},rcSwim:{value:power},rcSplashes:{value:hits}})
  const tourists=Array.from({length:3},()=>new T.Vector4())
  const count={value:0}
  uniforms.rcTour={value:tourists};uniforms.rcTourCount=count
  const drop=new T.Object3D()
  const spray=new T.InstancedMesh(new T.OctahedronGeometry(1,0),new T.MeshBasicMaterial({
    color:0xbad2d8,transparent:true,opacity:.62,depthWrite:false}),108)
  spray.instanceMatrix.setUsage(T.DynamicDrawUsage);spray.count=0;spray.visible=false;spray.frustumCulled=false
  spray.userData.planar=true
  scene.add(spray)
  let stroke=-1,cursor=0,previous=-1
  const impulse=(x,z,time,bite)=>hits[cursor++%6].set(x,z,time,bite)
  return (g,night)=>{
    const p=g.player,t=g.t
    spray.visible=false;spray.count=0
    count.value=0
    // The craft is shared with the passenger and the new driver. During
    // the approach the swimmer still displaces water separately. Once he
    // climbs in, only the primary hull contributes a wake or a shadow.
    const action=p.boat?.change&&tourPose(p.boat)
    const wading=action&&!action.swap&&action.step<.286
    const boat=!wading&&p.boat
    if(g.boats)for(const b of g.boats){
      if(b===boat||!b.active||(p.x-b.x)**2+(p.z-b.z)**2>=154**2)continue
      // Encode speed in the length of the direction to keep the mobile
      // uniform budget unchanged. A stopped craft keeps a small ripple.
      const speed=Math.min(1,.125+Math.abs(b.speed)*.446)
      const direction=b.speed<-.164?-speed:speed
      tourists[count.value++].set(b.x,b.z,-Math.sin(b.yaw)*direction,Math.cos(b.yaw)*direction)
    }
    if(!p.swimming&&!p.boat){
      stroke=-1;power.x=0;previous=-1
      return
    }
    const heading=wading?Math.atan2(action.dx,-action.dz)+(action.leave?Math.PI:0):
      boat&&boat.speed<-.164?Math.PI:0
    const a=Math.sin(p.yaw+heading),b=-Math.cos(p.yaw+heading)
    const k=wading?.687:Math.min(1,Math.abs(p.speed)/2.26)
    const phase=Math.floor(boat?boat.crank*.78:wading?t*2.38:(p.stroke+.282)*2)
    const mode=p.crawl>.55
    const {x,z}=boat||p
    origin.set(x,z,a,b)
    power.set(1,k+.116,boat?1.32:.679)
    if(t<previous||stroke===-1){
      for(const h of hits)h.w=0
      impulse(x,z,t-.055,1)
    }
    if(stroke!==phase){
      const ext=boat?.708:mode?.274:.452,reach=boat?-1.178:mode?.781:.374
      const strength=(.345+.669*k)*(mode?1.24:1)
      for(const sign of [-1,1]){
        if(mode&&sign!==(phase%2?-1:1))continue
        impulse(x+a*reach-b*ext*sign,z+b*reach+a*ext*sign,t-.036,strength)
      }
      if(k>.73)impulse(x-a*.75,z-b*.75,t-.089,.53)
      stroke=phase
    }
    previous=t
    for(const h of hits){
      const age=t-h.z
      if(h.w<.456||age<0||age>.582)continue
      for(let j=0;j<18;j++){
        const angle=j*2.4+h.z
        const elapsed=age-.0057*j
        if(elapsed<0)continue
        const speed=(.942+.32*(j%5))*h.w
        const high=elapsed*(speed-4.905*elapsed)
        if(high<0)continue
        const dx=Math.cos(angle),dz=Math.sin(angle)
        const distance=.024+elapsed*(.62+1.104*(1-.5*speed))
        drop.position.set(h.x+dx*distance,-3.19+high,h.y+dz*distance)
        drop.scale.set(.008+.0024*(j%3),.011+.012*Math.abs(speed-9.81*elapsed),.008)
        drop.rotation.set(dz*.56,angle,-dx*.56)
        drop.updateMatrix()
        spray.setMatrixAt(spray.count++,drop.matrix)
      }
    }
    if(spray.count){
      spray.material.opacity=.464-night*.281
      spray.instanceMatrix.needsUpdate=true
      spray.visible=true
    }
  }
}
