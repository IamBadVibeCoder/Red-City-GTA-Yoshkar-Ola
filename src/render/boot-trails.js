import * as T from 'three'
import {playStep,shoeSurface,soleWetness,stepping} from '../footfall.js'

const capacity=52
const heel=new T.Vector3()
// A single strip batch shared by wet tread impressions. The short-lived
// outer ring and the fading rubber pattern use the same four vertices.
function makeBatch(){
  const geo=new T.BufferGeometry(),starts=[],corners=[],positions=[],indices=[]
  for(let i=0;i<capacity;i++){
    const j=i*4
    for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      positions.push(0,0,0)
      corners.push(x,y)
      starts.push(-10,0,0)
    }
    indices.push(j,j+1,j+2,j+2,j+3,j)
  }
  for(const [name,list,width] of [['position',positions,3],['sole',corners,2],['track',starts,3]]){
    const attribute=new T.Float32BufferAttribute(list,width)
    if(name!=='sole')attribute.setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name,attribute)
  }
  geo.setIndex(indices)
  geo.setDrawRange(0,0)
  const mat=new T.ShaderMaterial({
    uniforms:{stamp:{value:0}},depthWrite:false,transparent:true,
    polygonOffset:true,polygonOffsetFactor:-.6,polygonOffsetUnits:-1,
    vertexShader:`
      attribute vec2 sole;
      attribute vec3 track;
      uniform float stamp;
      varying vec4 shoe;
      void main(){
        vec4 mv=modelViewMatrix*vec4(position,1.);
        float distance2=dot(mv.xyz,mv.xyz);
        float age=stamp-track.x;
        float presence=track.y*(1.-smoothstep(8.*8.,15.*15.,distance2));
        shoe=vec4(sole.x*track.z,sole.y,age,presence);
        gl_Position=(presence>.001 && age<5.)?projectionMatrix*mv:vec4(-2.,-2.,-2.,1.);
      }`,
    fragmentShader:`
      varying vec4 shoe;
      void main(){
        float t=shoe.z;
        vec2 p=shoe.xy;
        vec2 toe=vec2((p.x+.019)*5.22,(p.y-.172)*3.81);
        vec2 heel=vec2((p.x-.023)*6.25,(p.y+.278)*5.23);
        float groove=abs(fract(p.y*11.4+abs(p.x)*2.1)-.5);
        float tread=(1.-smoothstep(.72,1.04,min(dot(toe,toe),dot(heel,heel))))*
                    (.46+.54*smoothstep(.04,.21,groove));
        float press=tread*(1.-smoothstep(.31,4.87,t));
        float ripple=0.;
        if(t<.34){
          float radius=length(p*vec2(1.,.844));
          ripple=(1.-smoothstep(.006,.046,abs(radius-(.175+1.6*t))))*(1.-smoothstep(.01,.34,t));
        }
        float opacity=(press*.421+ripple*.219)*shoe.w;
        gl_FragColor=vec4(mix(vec3(.006,.005,.004),vec3(.39,.425,.443),ripple),opacity);
        #include <colorspace_fragment>
      }`
  })
  const batch=new T.Mesh(geo,mat)
  batch.visible=batch.frustumCulled=false
  batch.renderOrder=3
  return batch
}

export class BootTrails{
  count=0
  next=0
  until=-1
  constructor(scene){
    this.batch=makeBatch()
    scene.add(this.batch)
  }
  update(game){
    if(game.player!==this.owner||game.t<this.last){
      this.owner=game.player
      this.count=this.next=0
      this.until=-1
    }
    this.last=game.t
    this.batch.visible=!game.room&&this.until>game.t&&this.count>0
    this.batch.material.uniforms.stamp.value=game.t
  }
  strike(g,n,model,d2){
    const {strike:side,treadX,treadZ,bones,rig}=model.userData
    if(!side||d2>8**2||!stepping(n))return
    if(treadX!=null)rig.localToWorld(heel.set(treadX,.106,treadZ))
    else bones[side>0?'footR':'footL'].getWorldPosition(heel)
    this.contact(g,n,heel.x+Math.sin(n.yaw)*.067,heel.z-Math.cos(n.yaw)*.067,side,d2,n===g.player)
  }
  contact(g,n,x,z,side,d2,hero){
    if(g.paused||g.dialogue||g.photo||g.show||g.cinema||g.drone||g.fitting||!stepping(n)||!hero&&d2>8**2)return
    const p=g.player
    const wet=g.room?0:g.weather?.wet||0
    const canHear=g.sound?.settings?.audio&&!p.car&&!p.passenger&&!p.boat&&(hero?g.t>=(p.nextHeel||0):d2<49)
    if(wet<.33&&!canHear)return
    const surface=shoeSurface(g,n,x,z)
    const soaked=soleWetness(surface,wet)
    if(canHear){
      const pan=hero?side*.085:((x-p.x)*Math.cos(g.cameraYaw)+(z-p.z)*Math.sin(g.cameraYaw))/Math.max(2,Math.sqrt(d2))
      playStep(g.sound,surface,n.speed,soaked,hero,Math.sqrt(d2),pan,side)
    }
    if(!soaked||g.room||n.terrace||Math.abs(n.ground||0)>.071||g.world.wet?.(x,z))return
    const a=n.yaw+side*.073,u=Math.cos(a),v=Math.sin(a)
    const {position,track,sole}=this.batch.geometry.attributes
    for(let i=this.next*4;i<this.next*4+4;i++){
      const dx=sole.getX(i)*.338,dz=sole.getY(i)*.401
      position.setXYZ(i,x+dx*u+dz*v,(n.ground||0)+.036,z+dx*v-dz*u)
      track.setXYZ(i,g.t,soaked*(hero?1:.73),side)
    }
    position.needsUpdate=track.needsUpdate=true
    this.next=(this.next+1)%capacity
    this.count=Math.min(this.count+1,capacity)
    this.until=g.t+5
    this.batch.geometry.setDrawRange(0,this.count*6)
    this.batch.visible=true
  }
}
