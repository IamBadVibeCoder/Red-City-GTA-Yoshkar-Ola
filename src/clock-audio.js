import {artDial,donkeyPhase} from './geo/venues.js'
import {clockPhase,clockMinutes,dial} from './geo/clock.js'

// The clock runs in city minutes. Crossings trigger one impulse each so
// pausing the game or setting the clock never replays missed strikes.
const sequence=[[.035,0],[.056,0],[.079,293.66],[.212,440],[.34,369.99],
  [.465,329.63],[.553,293.66],[.671,246.94],[.794,220],[.864,146.83],[.946,0],[.96,0]]
const partials=[[.497,.39,2.4],[1,.95,2.33],[1.206,.23,1.52],[1.502,.26,1.04],
  [2.002,.53,1.38],[2.539,.21,.76],[3.07,.116,.71],[4.198,.135,.29],[5.41,.06,.17]]

export function chimes(from,to,hit){
  const phase=clockPhase(to)
  if(phase<0||!Number.isFinite(from)||from>=to||to-from>.23)return
  const prev=phase-(to-from)/clockMinutes
  for(const [t,hz] of sequence)if(prev<t&&t<=phase)hit(hz)
  const teeth=Math.floor(phase*26)
  if(teeth>1&&teeth<25&&Math.floor(prev*26)<teeth)hit(-1)
}

const figurine=[[.014,0],[.063,522.25],[.183,783.99],[.277,698.46],[.449,587.33],
  [.55,659.26],[.654,493.88],[.807,392],[.946,0]]
const smallBell=[[1,1.08,1.43],[2.013,.44,.84],[3.699,.39,.45],[5.49,.12,.19]]
export function galleryChimes(from,to,hit){
  const phase=donkeyPhase(to)
  if(phase<0||!Number.isFinite(from)||from>=to||to-from>.23)return
  const prev=phase-(to-from)/artDial.duration
  for(const [t,hz] of figurine)if(prev<t&&t<=phase)hit(hz)
  for(let i=0;i<8;i++){
    const hoof=.124+i*.096
    if(prev<hoof&&hoof<=phase)hit(-1)
    if(prev<hoof+.039&&hoof+.039<=phase)hit(-2)
  }
}

function strike(sound,channel,hz,now,small){
  const c=sound.ctx
  if(hz>0){
    for(const [ratio,level,decay] of (small?smallBell:partials)){
      const o=c.createOscillator(),amp=c.createGain()
      o.frequency.value=hz*ratio
      amp.gain.setValueAtTime(.00001,now)
      amp.gain.linearRampToValueAtTime(.092*level,now+.009)
      amp.gain.exponentialRampToValueAtTime(.00001,now+decay)
      o.connect(amp).connect(channel)
      o.start(now);o.stop(now+decay+.02)
    }
  }
  const impact=c.createBufferSource(),amp=c.createGain(),filter=c.createBiquadFilter()
  impact.buffer=sound.noise
  filter.type='bandpass'
  filter.frequency.value=hz>0?hz*3.23:hz<0?(small?(hz===-1?672:947):1221):658
  filter.Q.value=hz?2.36:1.55
  const duration=hz>0?.054:hz<0?.083:.215
  amp.gain.setValueAtTime(.001,now)
  amp.gain.linearRampToValueAtTime(hz>0?.095:hz<0?.047:.246,now+.005)
  amp.gain.exponentialRampToValueAtTime(.00001,now+duration)
  impact.connect(filter).connect(amp).connect(channel)
  impact.start(now,1.32*Math.random(),duration)
}
export function towerSound(sound,s,now){
  const last=sound.clockMinute
  sound.clockMinute=s.minutes
  playClock(sound,s,now,last,'tower',dial,clockPhase,chimes,211)
  playClock(sound,s,now,last,'galleryClock',artDial,donkeyPhase,galleryChimes,148)
}
function playClock(sound,s,now,last,key,dial,phase,notes,radius){
  const dx=dial.x-s.player.x,dz=dial.z-s.player.z
  const r=Math.hypot(dx,dz,dial.y-1.6)
  const mute=s.room||s.paused||s.dialogue||!sound.settings.audio||r>=radius
  if(mute||phase(s.minutes)<0){
    if(sound[key])sound[key].channel.gain.setTargetAtTime(0,now,mute?.056:.45)
    return
  }
  if(!sound[key]){
    const c=sound.ctx,channel=c.createGain(),stereo=c.createStereoPanner?.()
    channel.gain.value=0
    if(stereo)channel.connect(stereo).connect(sound.master)
    else channel.connect(sound.master)
    sound[key]={channel,stereo,hits:0}
  }
  const {channel,stereo}=sound[key]
  const pan=(Math.cos(s.cameraYaw)*dx+Math.sin(s.cameraYaw)*dz)/r
  stereo?.pan.setTargetAtTime(pan*.81,now,.095)
  const volume=(1-r/radius)**1.85*(s.inCabin?.4:.9)*(sound.speaking?.37:1)
  channel.gain.setTargetAtTime(volume,now,.069)
  notes(last,s.minutes,hz=>{
    strike(sound,channel,hz,now,dial===artDial)
    sound[key].hits++
  })
}
