import {revs} from './vehicles/revs.js'

const clamp=x=>Math.min(1,Math.max(0,x))
const tau=Math.PI*2
const waves=new WeakMap()

// One oscillator revolution represents two turns of the crank. The
// stronger firing harmonics, valve noise and uneven exhaust pulses vary by
// engine. The browser band-limits the periodic wave as revs change.
export function exhaust(ctx,engine){
  if(waves.has(ctx)&&waves.get(ctx).has(engine))return waves.get(ctx).get(engine)
  const {cylinders,tone,roughness}=engine
  const re=new Float32Array(65),im=new Float32Array(65)
  for(let n=1;n<im.length;n++){
    const order=n/cylinders
    const fall=(1-Math.exp(-order*2))*Math.exp(-order*.59/tone)
    for(let i=0;i<cylinders;i++){
      const level=1+roughness*Math.sin(1+i*3.93)
      const phase=tau*order*(i+.083*roughness*Math.sin(i*1.86))
      re[n]+=Math.cos(phase)*fall*level
      im[n]-=Math.sin(phase)*fall*level
    }
    if(n===2)im[n]+=cylinders*.088
    if(n===1)im[n]+=cylinders*(.018+roughness*.087)
  }
  const wave=ctx.createPeriodicWave(re,im)
  if(!waves.has(ctx))waves.set(ctx,new Map())
  waves.get(ctx).set(engine,wave)
  return wave
}

function channel(sound,engine){
  const c=sound.ctx
  const low=c.createBiquadFilter(),gain=c.createGain(),motor=c.createOscillator()
  const tone=c.createOscillator(),whine=c.createGain()
  const road=c.createBufferSource(),bp=c.createBiquadFilter(),rolling=c.createGain()
  const wobble=c.createOscillator(),pulse=c.createGain()
  for(const node of [gain,whine,rolling,pulse])node.gain.value=0
  low.type='lowpass';low.frequency.value=270;low.Q.value=-.8
  if(engine.cylinders)motor.setPeriodicWave(exhaust(c,engine))
  motor.connect(low).connect(gain).connect(sound.master)
  tone.type='sine'
  tone.connect(whine).connect(sound.master)
  road.buffer=sound.noise;road.loop=true
  bp.type='bandpass';bp.Q.value=.72
  road.connect(bp).connect(rolling).connect(sound.master)
  wobble.connect(pulse).connect(rolling.gain)
  const generators=[motor,tone,road,wobble]
  for(const o of generators)o.start()
  return {low:low.frequency,gain:gain.gain,motor:motor.frequency,tone:tone.frequency,
    whine:whine.gain,hiss:rolling.gain,texture:bp.frequency,wobble:wobble.frequency,
    pulse:pulse.gain,generators}
}

const smooth=(param,v,t,time=.074)=>param.setTargetAtTime(v,t,time)
function release(v,t){
  for(const a of [v.gain,v.whine,v.hiss,v.pulse])smooth(a,0,t,.029)
  for(const o of v.generators)o.stop(t+.19)
}

export function driveSound(sound,s,now){
  const p=s.player
  const cycle=p.scooter&&!p.scooter.walking?p.scooter:null
  const c=s.paused||s.room||p.rail||!sound.settings.audio?null:p.car||p.passenger||cycle
  let v=sound.motor
  if(v&&v.car!==c){
    release(v,now)
    sound.motor=v=null
  }
  if(!c)return
  const speed=cycle?p.speed??c.speed:c.speed
  const mps=Math.abs(speed||0)
  // Two-wheelers roll back under foot power. Keep road noise at the
  // actual speed, without reverse gear whine or engine acceleration.
  const backing=cycle&&speed<0
  const read=revs(c,v?.gear,backing?0:speed)
  const {engine,gear,rpm,hz}=read
  if(!v){
    v=sound.motor=channel(sound,engine)
    Object.assign(v,{car:c,previous:mps,gear,clutch:0,stamp:now})
  }
  const dt=Math.max(.008,now-v.stamp)
  const accel=(mps-v.previous)/dt
  const combustion=engine.cylinders>0
  if(combustion&&gear>v.gear&&v.gear>0)v.clutch=now+.154
  const shift=clamp((v.clutch-now)*15)
  const load=backing||c.brake||c.handbrake?0:clamp(c.engineLoad??(.125+mps*.012+accel*.215))
  const cab=p.passenger||s.vehicleView==='inside'
  const mix=(s.sound?.speaking?.72:1)*(p.passenger?.78:1)
  const trouble=c.hp<35?1-c.hp/35:0
  const wobble=1+(.008+.061*trouble+.014*engine.roughness)*Math.sin(now*29.31)
  // The traction motor and its harmonics lose power together. Keep the
  // rolling channel running while the driver steers or brakes on momentum.
  const trolley=c.seized&&c.transit&&!c.bus
  const disconnected=trolley&&(c.wireContact===null||c.wireRaise>0)
  const powered=rpm>0&&!disconnected
  const motorMix=powered?mix*(trolley ? .32+.68*load : 1):0
  const strength=combustion?.052+load*.059+clamp(rpm/6540)*.021:clamp(mps/3)*.016
  const volume=motorMix*strength*(1-.52*shift)*(cab?.87:1)*(1-trouble*.35)
  const revTime=shift>.2?.049:.096
  smooth(v.gain,volume,now,.047)
  smooth(v.motor,Math.max(1,combustion?rpm*wobble/120:hz),now,revTime)
  smooth(v.low,(234+hz*2.7+load*456)*engine.tone*(cab?.65:1),now)
  // Transmission whine in reverse. An electric powertrain has no
  // combustion pulses, idle rumble or automatic shifts.
  const reverse=gear<0
  smooth(v.tone,reverse?151+42*mps:combustion?hz*3.03:hz*2+.01,now,revTime)
  smooth(v.whine,motorMix*(reverse?.018*clamp(mps/3):combustion?.005*load:.005*clamp(mps/4)),now)
  const wet=clamp(s.weather?.wet||0)
  const gravel=!!c.rough
  const braking=trolley&&(c.brake||c.handbrake)?clamp(mps/3):0
  const roadGain=mix*(clamp(mps/21)*(.068+wet*.082+(gravel?.081:0))+braking*.016)*(cab?.69:1)
  smooth(v.hiss,roadGain,now)
  smooth(v.texture,(gravel?328:606)+wet*460+Math.min(mps,26)*13+braking*260,now)
  smooth(v.wobble,mps/(tau*(c.variant===2?.416:.319)),now,.1)
  smooth(v.pulse,roadGain*(c.punctures?.92:gravel?.24:.042),now)
  v.gear=gear;v.previous=mps;v.stamp=now
}
