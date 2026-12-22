import * as T from 'three'
import {vehicleWidth} from '../life/math.js'
import {specFor} from '../vehicles/handling.js'

// One ring of joined strips for player vehicles, police and chases.
// Only braking or lateral slip at the rear contact patch leaves a mark.
const capacity=640
const {abs,min,max,sin,cos,hypot}=Math
const saturate=x=>min(1,max(0,x))
export function skid(c){
  const v=abs(c.speed||0)
  if(v<2.2)return 0
  const side=abs((c.slide||0)-(c.yawRate||0)*specFor(c).span*.5)
  return saturate(max((side-2.23)*.249,c.handbrake?(v-2.2)*.164:c.brake?(v-14)*.044:0))
}

export function printAxle(c,data,world){
  const spec=specFor(c),axle=spec.axles?.at(-1)??spec.span*.5
  const side=data?.asset?.tread!=null?data.asset.tread-spec.wheel*.302:vehicleWidth(c)*.5-.343*spec.wheel
  const half=spec.wheel*(spec.axles?.531:.314)
  const u=cos(c.yaw),v=sin(c.yaw)
  const x=c.x-v*axle,z=c.z+u*axle
  const road=world?.roadDeck?.(x,z)
  function wheel(sign){
    const X=x+sign*u*side,Z=z+sign*v*side
    return {x:X,y:(road?.height(X,Z)||0)+.036,z:Z}
  }
  return {x,z,l:wheel(-1),r:wheel(1),a:u*half,b:v*half}
}
function rubber(){
  const m=new T.ShaderMaterial({
    uniforms:{time:{value:0}},transparent:true,side:T.DoubleSide,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
    depthWrite:false,
    vertexShader:`
      attribute vec4 tread;
      uniform float time;
      varying vec3 vprint;
      void main(){
        float remaining=(tread.y-time)/tread.z;
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float d=dot(mv.xyz,mv.xyz);
        float opacity=tread.w*smoothstep(.0,.45,remaining)*(1.-smoothstep(48.*48.,87.*87.,d));
        vprint=vec3(tread.x,opacity,dot(position.xz,vec2(4.7,3.8)));
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec3 vprint;
      void main(){
        float a=abs(vprint.x);
        float groove=.77+.23*smoothstep(.18,.37,abs(fract(2.5*a)-.5));
        float fade=(1.-smoothstep(.74,1.,a))*groove*(.86+.14*sin(vprint.z));
        gl_FragColor=vec4(.008,.006,.005,vprint.y*fade);
        #include <colorspace_fragment>
      }`
  })
  m.forceSinglePass=true
  return m
}
export class TyreTrails{
  prior=new WeakMap()
  head=0
  count=0
  expires=0
  last=0
  constructor(scene){
    const geo=new T.BufferGeometry()
    const vertices=capacity*8
    const index=new Uint16Array(capacity*12)
    for(let i=0,p=0;i<vertices;i+=4,p+=6)index.set([i,i+1,i+2,i+1,i+3,i+2],p)
    const attr=k=>new T.BufferAttribute(new Float32Array(vertices*k),k).setUsage(T.DynamicDrawUsage)
    this.position=attr(3);this.tread=attr(4)
    geo.setIndex(new T.BufferAttribute(index,1))
    geo.setAttribute('position',this.position)
    geo.setAttribute('tread',this.tread)
    const m=this.mesh=new T.Mesh(geo,rubber())
    m.visible=m.frustumCulled=false
    m.renderOrder=-1
    m.name='Tyre contact'
    scene.add(m)
  }
  track(c,data,s){
    if(c.parked||!c.hp||!(c.driven||c.police||c.chasing||c===s.player.car))return
    const strength=skid(c)
    const old=this.prior.get(c)
    if(!strength&&!old)return
    const next=printAxle(c,data,s.world)
    next.time=s.t
    next.pressure=strength
    if(old){
      const step=hypot(old.x-next.x,old.z-next.z)
      if(step<.115&&strength&&s.t-old.time<.26)return
      if(step>.018&&step<min(6.7,1.3+(s.t-old.time)*(abs(c.speed)+8))&&s.t-old.time<.28){
        const wet=s.weather.wet
        const age=c.rough?7:38-26*wet
        const opacity=(c.rough?.32:.68)*(1-.36*wet)
        const end=s.t+age
        this.expires=max(this.expires,end)
        let k=this.head*8
        for(const key of ['l','r'])for(const q of [old,next]){
          const p=q[key]
          for(const dir of [-1,1]){
            this.position.setXYZ(k,p.x+q.a*dir,p.y,p.z+q.b*dir)
            this.tread.setXYZW(k++,dir,end,age,q.pressure*opacity)
          }
        }
        this.head=(this.head+1)%capacity
        this.count=min(capacity,this.count+1)
      }
    }
    if(strength)this.prior.set(c,next)
    else this.prior.delete(c)
  }
  update(s,models){
    const m=this.mesh
    if(this.last>s.t||this.player!==s.player){
      this.prior=new WeakMap()
      this.head=this.count=this.expires=0
      this.player=s.player
    }
    this.last=s.t
    const head=this.head
    for(const [car,model] of models)this.track(car,model.userData.vehicle,s)
    if(this.expires<s.t)this.head=this.count=0
    m.visible=this.count>0
    if(!m.visible)return
    if(this.head!==head){
      this.position.needsUpdate=this.tread.needsUpdate=true
      m.geometry.setDrawRange(0,this.count*12)
    }
    m.material.uniforms.time.value=s.t
  }
}
