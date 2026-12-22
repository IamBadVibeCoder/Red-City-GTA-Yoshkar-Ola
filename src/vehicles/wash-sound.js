import {passTime} from './wash.js'
import {clamp} from '../life/math.js'

// One short-lived sound graph for the moving arch. Its noise buffer is
// the same one already used by the wind and tyres. No network request.
function machinery(s,now){
  const ctx=s.ctx,master=ctx.createGain(),sources=[]
  master.gain.value=1
  const filter=ctx.createBiquadFilter()
  filter.type='lowpass'
  master.connect(filter)
  filter.connect(s.master)
  const part=(type,hz)=>{
    const source=type?ctx.createOscillator():ctx.createBufferSource()
    const gain=ctx.createGain()
    gain.gain.value=0
    gain.connect(master)
    let frequency
    if(type){
      source.type=type
      frequency=source.frequency
      source.connect(gain)
    }else{
      source.loop=true;source.buffer=s.noise
      const band=ctx.createBiquadFilter()
      band.type='bandpass'
      frequency=band.frequency
      source.connect(band);band.connect(gain)
    }
    frequency.value=hz
    source.start(now)
    sources.push(source)
    return {gain:gain.gain,frequency}
  }
  const water=part(null,1850),cloth=part(null,310),pump=part('triangle',56)
  return {master,filter,water,cloth,pump,sources}
}
export function washingSound(s,g,now){
  let a=s.washer
  const w=g.wash||g.filling
  if(!w||g.paused||!s.settings.audio){
    if(!a)return
    a.master.gain.setTargetAtTime(0,now,.018)
    for(const source of a.sources)source.stop(now+.16)
    a.sources[0].onended=()=>a.filter.disconnect()
    s.washer=null
    return
  }
  if(!a)s.washer=a=machinery(s,now)
  const t=w.time
  const at=(p,v,tau=.046)=>p.setTargetAtTime(v,now,tau)
  at(a.filter.frequency,g.inCabin?1240:10550)
  if(g.filling){
    const pumping=clamp(Math.min((t-.072)*5.5,(w.duration-.088-t)*7.4),0,1)
    const click=Math.exp(-Math.max(0,Math.min(t,Math.abs(w.duration-t-.126)))*28)
    const pulse=.83+.17*Math.sin(91*t)*Math.sin(7.7*t)
    at(a.water.frequency,921+265*pulse)
    at(a.water.gain,.067*pulse*pumping)
    at(a.cloth.frequency,887+1741*click)
    at(a.cloth.gain,.22*click,.009)
    at(a.pump.frequency,66+31*pumping+2.6*pulse)
    at(a.pump.gain,.037*pumping)
    return
  }
  const {z,wet}=passTime(w)
  const near=1/(1+.38*(z+.21)**2)
  const jet=clamp(Math.min((t-.43)*5,(7.47-t)*6),0,1)
  const rpm=clamp(Math.min(t*1.39,(8.4-t)*1.47),0,1)
  const pulse=.83+.17*Math.sin(7.9*t*4)
  at(a.water.frequency,1760+890*near+600*(t>4.06?1:0))
  at(a.water.gain,(.079+.081*near)*jet*wet)
  at(a.cloth.frequency,204+124*rpm+64*near)
  at(a.cloth.gain,(.125+.241*near)*rpm*pulse,.022)
  at(a.pump.frequency,46+27*rpm+3.1*near)
  at(a.pump.gain,.058*rpm)
}
