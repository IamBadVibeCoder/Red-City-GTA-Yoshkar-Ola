import {abs,min,max,sin,cos,distance2,vehicleLength,vehicleWidth} from './math.js'
import {redDistance} from './road-space.js'

// A short warning belongs to the source car, independent of the hero's
// horn action. In particular it must never be treated as a pursuit signal.
export function obstructed(life,c,p){
  if(p.car||p.passenger||p.hidden||p.swimming||p.scooter||p.ride||p.ragdoll||
     abs(p.speed||0)>.54||abs((p.ground||0)-(c.ground||0))>.73)return false
  if(!c.route||c.transit||c.police||c.hp<=0||c.siren||c.parked||c.driven||c.owned||c.chase||
     c.hazard||c.manoeuvre||(c.wait??0)<1.6||abs(c.speed)>.22)return false
  const x=p.x-c.x,z=p.z-c.z,u=sin(c.yaw),v=-cos(c.yaw)
  const front=x*u+z*v-vehicleLength(c)*.5
  if(front<-.31||front>6.85||abs(z*u-x*v)>vehicleWidth(c)*.5+.22)return false
  if(redDistance(life,c)<Infinity)return false
  for(const q of life.world.near(p.x,p.z,9,'crossings')){
    if(distance2(p,q)<7.4**2)return false
  }
  return true
}

export class StreetCues {
  state=new WeakMap()
  sounding=new Set()
  nextHorn=0
  nextDoor=0
  constructor(sound){this.sound=sound}
  mute(){
    if(this.quiet)return
    this.quiet=true
    this.state=new WeakMap()
    for(const source of this.sounding){
      try{source.stop()}catch{}
      source.onended?.()
    }
    this.sounding.clear()
  }
  play(c,p,view,now,action){
    const {ctx,master,noise}=this.sound
    const x=c.x-p.x,z=c.z-p.z,d=Math.hypot(x,z)
    const horn=action==='horn'
    const range=horn?20:27
    if(d>=range)return
    const ear=ctx.createStereoPanner?.()
    if(ear){
      ear.pan.value=(x*cos(view)+z*sin(view))/max(1,d)*.78
      ear.connect(master)
    }
    const gain=(1-d/range)**1.37*(p.car||p.passenger?.62:1)
    let voices=0
    const hit=(source,delay,peak,length,attack=.011,filter)=>{
      const start=now+delay
      const volume=ctx.createGain(),amp=volume.gain
      amp.setValueAtTime(.00001,start)
      amp.exponentialRampToValueAtTime(max(.00002,peak*gain),start+attack)
      amp.exponentialRampToValueAtTime(.00001,start+length)
      volume.connect(ear||master)
      this.sounding.add(source)
      voices++
      source.onended=()=>{
        source.onended=null
        this.sounding.delete(source)
        source.disconnect()
        filter?.disconnect()
        volume.disconnect()
        if(--voices===0)ear?.disconnect()
      }
      source.start(start)
      source.stop(start+length+.013)
      return volume
    }
    if(horn){
      const base=c.variant===2?313:c.variant===1?413:356
      for(const ratio of [1,1.235]){
        const source=ctx.createOscillator()
        source.type='triangle'
        source.frequency.setValueAtTime(base*ratio,now)
        source.frequency.exponentialRampToValueAtTime(base*ratio*.976,now+.21)
        source.connect(hit(source,0,.138,.42,.032))
      }
      return
    }
    // Air exhausting through the valve and a second muffled latch sound.
    const hiss=(delay,peak,length,tone)=>{
      const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter()
      source.buffer=noise
      filter.type='bandpass'
      filter.frequency.value=tone
      filter.Q.value=.74
      source.connect(filter).connect(hit(source,delay,peak,length,.012,filter))
    }
    const open=action==='open'
    hiss(0,open?.32:.245,open?.64:.43,c.bus?1830:1340)
    hiss(open?.33:.22,open?.19:.39,.196,open?457:241)
  }
  mix(game,now,inside){
    if(inside||this.sound.settings?.audio===false){this.mute();return}
    this.quiet=false
    const p=game.player,life=game.life
    for(const c of life.cars){
      if(distance2(p,c)>31**2||c.hp<=0){
        if(this.state.has(c)&&this.state.get(c)!==Infinity)this.state.delete(c)
        continue
      }
      if(c.transit){
        const open=!!c.doorsOpen
        const last=this.state.get(c)
        this.state.set(c,open)
        if(last===undefined||last===open||now<this.nextDoor||!c.lastPlatform)continue
        this.nextDoor=now+.26
        this.play(c,p,game.cameraYaw,now,open?'open':'close')
      }else if(!life.wanted&&!game.dialogue&&!game.subtitle&&now>=this.nextHorn&&
               obstructed(life,c,p)&&!life.hooks?.busy?.()){
        let since=this.state.get(c)
        if(since==null)this.state.set(c,since=now)
        if(now-since<1.12+(c.priority??.5))continue
        this.state.set(c,Infinity)
        this.nextHorn=now+13
        this.play(c,p,game.cameraYaw,now,'horn')
      }else if(this.state.has(c)&&this.state.get(c)!==Infinity)this.state.delete(c)
    }
  }
}
