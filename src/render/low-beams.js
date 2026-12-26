import stage from './direct-feed.json' with {type:'json'}
import {transmission} from '../vehicles/wash.js'
import {deckPoint} from '../vehicles/deck.js'
import * as T from 'three'
import {vehicleLength,vehicleWidth} from '../life/math.js'
import {throughCar,scenery} from '../ballistics.js'
import {heavyFor} from '../vehicles/heavy-spec.js'
import {clamp} from './mesh.js'

// Broad soft pools under the lamps are already attached to each chassis.
// A single projector lights solid objects, including passers-by and facades.
// Fixed light count avoids recompiling shaders at every vehicle change.
export function dippedMask(){
  const n=96,data=new Uint8Array(n*n*4)
  for(let i=0;i<n;i++)for(let j=0;j<n;j++){
    const x=(i+.5)*2/n-1,y=(j+.5)*2/n-1
    // Two hot spots below a dipped cutoff. A lower, much wider lobe
    // lights the verge close to the car without washing out upper walls.
    const horizontal=Math.exp(-((x-.158)**2)*25)+Math.exp(-((x+.158)**2)*25)
    const core=.515*horizontal*Math.exp(-((y+.012)**2)*32)
    const broad=.414*Math.exp(-2.87*x*x-6.64*(y+.156)**2)
    const spill=.069*Math.exp(-1.56*x*x-2.21*(y+.19)**2)
    const cutoff=clamp((.162+.093*x-y)*10.7,0,1)
    const k=clamp((.087+.913*cutoff*cutoff*(3-2*cutoff))*(core+broad)+spill,0,1)
    data.set([255*k,255*k,255*k,255],(j*n+i)*4)
  }
  const tex=new T.DataTexture(data,n,n)
  tex.magFilter=tex.minFilter=T.LinearFilter
  tex.needsUpdate=true
  return tex
}
const off=c=>!c||c.parked||c.uncrewed||c.fire||c.hp<=0||(c.lightsOut&3)===3
export function lightCar(g,current){
  const p=g.player,seat=p.car||p.passenger
  if(seat)return off(seat)?null:seat
  let best=0,source=null
  for(const c of g.life.cars){
    if(off(c)||Math.abs(c.x-p.x)>34||Math.abs(c.z-p.z)>34)continue
    const x=p.x-c.x,z=p.z-c.z,dx=Math.sin(c.yaw),dz=-Math.cos(c.yaw)
    const depth=x*dx+z*dz-vehicleLength(c)*.5
    if(depth<-.6||depth>28)continue
    const side=Math.abs(x*dz-z*dx)
    const k=(1-side/(3.8+.41*depth))*(1-depth/28)*(c===current?1.38:1)
    if(k>best){source=c;best=k}
  }
  return source
}
export class LowBeams{
  constructor(scene){
    const l=this.light=new T.SpotLight(0xffedc9,0,37,.547,.586,.32)
    l.map=dippedMask()
    l.shadow.camera.near=.12
    scene.add(l,l.target)
    this.forward=new T.Vector3()
    this.alpha=0
    this.source=null
  }
  practical(g,night){
    if(!g.directFeed)return false
    const {bus}=g.directFeed,shot=g.dialogue?.shot
    const close=shot==='liveExit',table=shot==='liveTable'
    const range=Math.hypot(g.player.x-bus.x,g.player.z-bus.z)
    if(!close&&!table&&shot!=='liveWide'&&(!g.combat||g.player.car||range>43||night<=.14))return false
    const data=stage.rig[table?'Table':close?'Radio':'Street']
    const light=this.light
    light.position.fromArray(data.pos)
    light.position.x+=stage.at[0]
    light.position.z+=stage.at[1]
    light.target.position.fromArray(data.dir).multiplyScalar(table?1.31:close?4.7:19).add(light.position)
    light.color.setHex(table?0xffdc9b:close?0xffeddb:0xffddaa)
    light.distance=table?2.45:close?8.3:31.1
    light.angle=table?1.143:close?.689:.529
    light.intensity=table?2.01+1.93*night:close?1.86+4.12*night:
      (1.13+16.45*night)*clamp((43-range)*.13,0,1)
    return true
  }
  headlamp(g,power){
    // Reuse the active street projector, including its material layout.
    // The light follows the gaze and casts a narrower pool than a car.
    const l=this.light,p=g.player,yaw=g.cameraYaw,a=Math.sin(yaw),b=Math.cos(yaw)
    const pitch=clamp(g.pitch+(g.aiming?.004:.037),-1.13,1.31)
    const f=Math.cos(pitch),ray=this.forward.set(a*f,-Math.sin(pitch),-b*f)
    const h=(p.ground||0)+1.723+(p.y||0)-.46*(p.crouch||0)
    l.position.set(p.x+.174*a,h,p.z-.174*b)
    l.target.position.copy(l.position).addScaledVector(ray,12)
    l.angle=.49
    l.color.setHex(0xf4f8ff)
    l.intensity=4.75+power*7.42
    let range=22
    for(const c of g.life.cars){
      if(Math.abs(c.x-p.x)>range+9||Math.abs(c.z-p.z)>range+9)continue
      range=throughCar(l.position,ray,c,range)
    }
    range=scenery(g.world,l.position,ray,range)
    l.distance=Math.min(22,range+Math.max(1.94,.39*range))
    this.source=null
    this.next=-1
  }
  update(g,dt,sky){
    const l=this.light
    const power=clamp(Math.max(sky.night,sky.lamps*.37,g.weather.rain*.43),0,1)
    if(this.practical(g,power))return
    if(g.player.headlamp&&!g.player.car&&!g.player.passenger&&!g.dialogue)return this.headlamp(g,power)
    l.angle=.547
    const target=power>.003?lightCar(g,this.source):null
    if(target!==this.source){
      this.alpha=Math.max(0,this.alpha-dt*9)
      if(!this.alpha||off(this.source)){
        this.source=target
        this.next=-1
        this.alpha=g.player.car===target?1:0
      }
    }else this.alpha=Math.min(1,this.alpha+dt*5.7)
    const c=this.source
    l.intensity=0
    if(!c||!this.alpha||off(c))return
    const broken=c.lightsOut&3,truck=heavyFor(c)
    const side=(broken===1?1:broken===2?-1:0)*vehicleWidth(c)*.291
    const a=Math.sin(c.yaw),b=Math.cos(c.yaw),d=vehicleLength(c)*.5+.082
    const h=truck?1.068:c.variant===4?.779:c.variant===2?.824:.653
    const origin=l.position
    origin.set(c.x+d*a+side*b,h,c.z-d*b+side*a)
    deckPoint(origin,c)
    const ray=this.forward.set(a,(c.grade||0)-.009,-b)
    l.target.position.copy(origin).addScaledVector(ray,21)
    l.target.position.y-=.824
    if(this.next<g.t||this.next>g.t+.15||Math.abs(c.yaw-this.angle)>.11){
      // Stop the fine street ray at the closest vehicle. In a queue
      // only a few samples of the road are visible past the bonnet.
      let reach=36
      for(const other of g.life.cars){
        if(c===other||Math.abs(other.x-c.x)>reach+9||Math.abs(other.z-c.z)>reach+9)continue
        reach=throughCar(origin,ray,other,reach)
      }
      reach=scenery(g.world||g.life.world,origin,ray,reach)
      this.next=g.t+.108
      this.angle=c.yaw
      this.reach=Math.min(37,reach+Math.max(3.82,reach*.176))
    }
    l.distance=this.reach??37
    l.color.setHex(c.model?.startsWith('import')||c.model==='executive'?0xdce9ff:c.cab?0xffe6bc:0xffefd6)
    l.intensity=this.alpha*(broken?11.2:19.1)*power*transmission(c)
  }
}
