import {clear} from './life/math.js'

const commands=new Set(['pursuit','police','caution'])
const addressed=new Set(['papers','refuel','cleared','talk','surrender'])
const incidental=new Set(['greetings','traffic','photoPose','commute'])
const whispers=new Set(['photoPose','greetings','testimony','question','lost','inspect','blockade','cordon'])

export function localSource(n,event){
  return {actor:n,event,pa:commands.has(event),direct:addressed.has(event),near:whispers.has(event)}
}

function opening(c){
  return c.doorsOpen||c.glassOut||c.inspectorSide||c.pickupDoors?.some(v=>v>0)
}

// Keep the listener at the hero's seat (even with a chase camera). A
// moving passenger is attached to the vehicle, never to the point where
// the seat reaction was triggered. Only the stereo axis follows the view.
export function listen(s,source){
  const p=s.player,n=source.actor,seat=n.voiceCar,a=seat||n,c=p.car||p.passenger
  const {pa,direct,near,event}=source
  const ring=event==='ring'
  if(s.room||s.paused||s.dialogue||p.hidden)return 0
  if(s.settings?.streetChat===false&&incidental.has(event))return 0
  if(seat&&seat===c){
    source.pan=0;source.hz=14500
    return .94
  }
  const inCar=c&&!c.bike
  const dx=a.x-p.x,dz=a.z-p.z,dy=(a.ground||0)-(p.ground||0)
  const d=Math.hypot(dx,dz,dy)
  const limit=pa?55:ring?20:direct?13:near?13:event==='enemy'?30:19
  if(!(d<limit))return 0
  const far=Math.max(0,(d-limit*.61)/(limit*.39))
  let gain=(1-far*far)/Math.sqrt(1+(d/(pa?24:direct?7:ring?4:near?3.5:6.5))**2)
  let hz=pa?3850:15500
  if(inCar&&!direct){
    if(pa){gain*=.84;hz=2860}
    else{
      if(!opening(c)||d>=9)return 0
      gain*=.42*(1-d/9)*Math.max(0,1-Math.abs(c.speed||0)/13)
      hz=1760
    }
  }
  if(seat||event==='traffic'&&n.route){
    gain*=opening(a)?.58:.14
    hz=Math.min(hz,1350)
  }
  if(gain<.045)return 0
  if(d>2&&s.world?.blocked){
    if(source.nextCheck==null||s.t>=source.nextCheck){
      source.walled=!clear(s.world,p,a,.043)
      source.nextCheck=s.t+.13
    }
    if(source.walled){
      gain*=pa?.46:.125
      hz=Math.min(hz,890)
    }
  }
  const view=s.cameraYaw||0
  source.pan=(dx*Math.cos(view)+dz*Math.sin(view))/Math.max(1.7,d)*(pa?.57:.83)
  source.hz=hz
  return gain<.045?0:gain
}

function channel(sound,source,volume){
  const c=sound.ctx,input=c.createGain(),low=c.createBiquadFilter()
  const ear=c.createStereoPanner?.()
  low.type='lowpass'
  low.frequency.value=Math.min(source.hz,c.sampleRate*.45)
  low.Q.value=-2
  input.gain.value=volume
  if(source.pa){
    const high=c.createBiquadFilter()
    high.type='highpass';high.frequency.value=415
    input.connect(high).connect(low)
  }else input.connect(low)
  if(ear){ear.pan.value=source.pan;low.connect(ear).connect(sound.master)}
  else low.connect(sound.master)
  return {input,low,ear,source}
}

function steer(bus,volume,now){
  bus.input.gain.setTargetAtTime(volume,now,volume?.037:.012)
  if(!volume){
    bus.input.gain.setValueAtTime(0,now+.054)
    return
  }
  bus.ear?.pan.setTargetAtTime(bus.source.pan,now,.046)
  bus.low.frequency.setTargetAtTime(bus.source.hz,now,.04)
}

export function voiceOutput(sound,source){
  if(!source)return sound.master
  const volume=listen(source.game,source)
  if(!volume)return null
  return (sound.voiceBus=channel(sound,source,volume)).input
}

export function mixNearby(sound,s,now){
  const speech=sound.voiceBus
  if(speech){
    const volume=listen(s,speech.source)
    steer(speech,volume,now)
    if(!volume)sound.stopVoice(.065)
  }
  const phone=s.goal
  const active=phone?.id==='phones'&&sound.settings.audio
  if(active&&sound.handset?.actor!==phone)sound.handset=localSource(phone,'ring')
  const volume=active?listen(s,sound.handset):0
  if(sound.ringer){
    if(now>=sound.ringer.end)sound.ringer=null
    else{
      steer(sound.ringer,volume,now)
      if(!volume)sound.ringer=null
    }
  }
  if(!volume){
    if(!active)sound.handset=null
    sound.nextRing=0
    return
  }
  if(now<(sound.nextRing||0))return
  const bus=sound.ringer=channel(sound,sound.handset,volume)
  bus.end=now+.58
  sound.nextRing=now+3.45
  ;[739,988,1175,988].forEach((f,i)=>sound.note(f,f,.21,.115,'sine',i*.118,bus.input))
}
