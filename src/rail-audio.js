// Allocate the two rolling channels only when a train is within earshot.
function placement(s,train){
  if(s.player.rail?.train===train)return {d:1,pan:0,shift:1}
  const dx=train.x-s.player.x,dz=train.z-s.player.z,d=Math.hypot(dx,dz)||.001
  const side=(Math.cos(s.cameraYaw)*dx+Math.sin(s.cameraYaw)*dz)/d
  const relative=train.speed?(Math.sin(train.yaw)*dx-Math.cos(train.yaw)*dz)*train.speed/d:0
  return {d,pan:side*.86,shift:343/(343+relative)}
}
function emitter(sound,pan){
  const c=sound.ctx,g=c.createGain(),p=c.createStereoPanner?.()
  g.gain.value=0
  if(p){
    p.pan.value=pan
    g.connect(p).connect(sound.master)
  }else g.connect(sound.master)
  return {node:g,pan:p?.pan,gain:g.gain}
}
function crossingBell(sound,s,site){
  const {d,pan}=placement(s,site)
  if(d>93)return
  const c=sound.ctx,now=c.currentTime
  const {node,gain}=emitter(sound,pan)
  gain.value=(1-d/94)**2*(s.player.car?.026:s.player.rail?.018:.054)
  for(const time of [0,.48,.96,1.44])for(const frequency of [858,1680]){
    const tone=c.createOscillator(),level=c.createGain(),start=now+time+d/343
    tone.type='sine'
    tone.frequency.setValueAtTime(frequency,start)
    tone.frequency.exponentialRampToValueAtTime(frequency*.968,start+.19)
    level.gain.setValueAtTime(.001,start)
    level.gain.linearRampToValueAtTime(frequency<1000?.93:.36,start+.014)
    level.gain.exponentialRampToValueAtTime(.001,start+.391)
    tone.connect(level).connect(node)
    tone.start(start);tone.stop(start+.4)
  }
}
export function whistle(sound,s,train,reason,crossing){
  if(!sound.ctx||!sound.settings.audio||s.room||s.paused)return
  if(reason==='crossing'&&crossing)return crossingBell(sound,s,crossing)
  const {d,pan,shift}=placement(s,train)
  if(d>=227)return
  const c=sound.ctx,now=c.currentTime
  const at=now+d/343,alarm=reason==='alert',duration=alarm?.32:reason==='depart'?.91:1.43
  const level=(alarm?.051:.038)*(1-d/260)**1.37*(s.player.car?.78:1)
  const {node,gain}=emitter(sound,pan)
  const filter=c.createBiquadFilter()
  filter.type='lowpass';filter.frequency.value=1650-d*5
  filter.connect(node)
  function envelope(t){
    gain.setValueAtTime(0,t)
    gain.linearRampToValueAtTime(level,t+.064)
    gain.linearRampToValueAtTime(level*.84,t+duration-.03)
    gain.exponentialRampToValueAtTime(.00001,t+duration+.25)
  }
  envelope(at)
  if(alarm)envelope(at+.53)
  for(const f of [246,311,369]){
    const osc=c.createOscillator()
    osc.type='sawtooth'
    osc.frequency.setValueAtTime(f*shift*.967,at)
    osc.frequency.linearRampToValueAtTime(f*shift,at+.049)
    osc.frequency.linearRampToValueAtTime(f*shift*.98,at+duration+.16)
    osc.connect(filter);osc.start(at);osc.stop(at+duration+(alarm?.84:.3))
  }
}

export class RailAudio{
  constructor(sound){
    const c=sound.ctx
    const {node,pan,gain}=emitter(sound,0)
    this.pan=pan;this.gain=gain
    const rumble=c.createBufferSource(),bp=c.createBiquadFilter()
    rumble.buffer=sound.noise;rumble.loop=true
    bp.type='bandpass';bp.frequency.value=137;bp.Q.value=1.5
    rumble.connect(bp).connect(node)
    const motor=c.createOscillator(),quiet=c.createGain()
    motor.type='triangle';quiet.gain.value=.18
    motor.connect(quiet).connect(node)
    this.motor=motor;this.rumble=rumble
    this.filter=bp.frequency
    this.amp=quiet.gain
    this.master=node
    rumble.start()
    motor.start()
  }
  stop(){
    this.rumble.stop()
    this.motor.stop()
    this.master.disconnect()
  }
  static update(sound,s,now){
    let a=sound.rail
    if(a&&a.next>now&&!s.paused&&!s.room)return
    let t=null
    if(!s.paused&&!s.room&&sound.settings.audio){
      let min=168**2
      for(const train of s.life.trains||[]){
        if(train===s.player.rail?.train){t=train;break}
        const d=(s.player.x-train.x)**2+(s.player.z-train.z)**2
        if(d<min){t=train;min=d}
      }
    }
    const b=t&&placement(s,t)
    if(!b||b.d>=168){
      if(a&&!a.off){a.gain.setTargetAtTime(0,now,.08);a.off=now+.65}
      if(a&&a.off<=now){a.stop();sound.rail=null}
      return
    }
    if(!a)a=sound.rail=new RailAudio(sound)
    a.off=0;a.next=now+.067
    const inside=s.player.rail?.train===t
    const lvl=(1-b.d/168)**2*(s.player.car?.65:inside?.49:1)
    const v=Math.abs(t.speed)
    const ramp=(param,target)=>param?.setTargetAtTime(target,now,.069)
    ramp(a.gain,(.115+Math.min(16,v)*.017)*lvl)
    ramp(a.pan,b.pan)
    ramp(a.amp,.131+.023*Math.sin(now*8)+(inside?.063*(t.throttle||0):0))
    ramp(a.motor.frequency,(46+v*3.13)*b.shift)
    ramp(a.filter,(95+v*(inside?7:13)+(t.brake?v*10:0))*b.shift)
    if(v>1&&b.d<62&&!(a.joint>now)){
      a.joint=now+Math.min(4,12.5/v)
      for(const dt of [0,2.38/v]){
        const source=sound.ctx.createOscillator(),ring=sound.ctx.createGain(),start=now+dt
        source.type='triangle';source.frequency.setValueAtTime(248*b.shift,start)
        source.frequency.exponentialRampToValueAtTime(61,start+.15)
        ring.gain.setValueAtTime(inside?.079:.14,start);ring.gain.exponentialRampToValueAtTime(.00001,start+.19)
        source.connect(ring).connect(a.master)
        source.start(start);source.stop(start+.2)
      }
    }
  }
}
