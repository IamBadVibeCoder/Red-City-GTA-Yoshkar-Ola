import {articulate} from './diction.js'
// Derive a small motion track once from each decoded mono recording. Work
// entirely in audio time so frame drops and a suspended tab cannot drift.
const hz=100
const cache=new WeakMap()
const unit=x=>Math.min(1,Math.max(0,x))
const quiet={open:0,round:0,stress:0,stretch:0,bite:0}

export function motionTrack(buffer,clip){
  const last=cache.get(buffer)
  if(last&&last.clip===clip)return last.track
  const raw=last?.raw??envelope(buffer)
  const track=clip?articulate(raw,clip,buffer.duration??buffer.getChannelData(0).length/buffer.sampleRate):raw
  cache.set(buffer,{clip,raw,track})
  return track
}
function envelope(buffer){
  const data=buffer.getChannelData(0),step=buffer.sampleRate/hz
  const n=Math.ceil(data.length/step),energy=new Float32Array(n)
  const shape=new Float32Array(n*3)
  // Low speech frequencies carry most of a vowel. Damp the large hiss
  // amplitudes of fricatives, which otherwise look like open vowels.
  const alpha=1-Math.exp(-2*Math.PI*790/buffer.sampleRate)
  // The discrete slope of the same voiced signal shrinks when an audio
  // device resamples it to 48 kHz. Keep the hiss threshold near 3 kHz.
  const norm=(.5/Math.sin(Math.PI*3000/buffer.sampleRate))**2
  let low=0,last=0,k=0
  for(let i=0;i<n;i++){
    const end=Math.min(data.length,Math.round((i+1)*step))
    let voiced=0,all=0,high=0
    const length=end-k
    for(;k<end;k++){
      const v=data[k]
      low+=alpha*(v-low)
      voiced+=low*low
      all+=v*v
      high+=(v-last)*(v-last)
      last=v
    }
    const ratio=voiced/(all+1e-8),noise=unit(norm*high/(all+1e-8))
    energy[i]=Math.sqrt(all/Math.max(1,length))
    shape[i*3]=(.32+.68*unit(1.59*ratio))*(1-.63*noise)
    shape[i*3+1]=unit((ratio-.26)*1.95)*(1-noise)
  }
  const ref=Math.max(.018,energy.slice().sort()[Math.floor(n*.943)]||0)
  for(let i=0;i<n;i++){
    const power=unit((energy[i]/ref-.026)*1.14)
    const v=Math.sqrt(power)
    shape[3*i]*=v
    shape[3*i+1]*=v
    shape[3*i+2]=power
  }
  const samples=new Uint8Array(shape.length)
  // Short coarticulation around stops. Smooth the brow accent for longer
  // than the mouth. The asynchronous file read is finished before this.
  for(let c=0;c<3;c++){
    const radius=[4,6,12][c]
    for(let i=0;i<n;i++){
      let total=0
      for(let j=Math.max(0,i-radius+1);j<Math.min(n,i+radius);j++)
        total+=shape[j*3+c]*(radius-Math.abs(j-i))
      samples[i*3+c]=Math.round(255*unit(total/(radius*radius)))
    }
  }
  return samples
}

export function mouthAt(samples,seconds,out={}){
  const at=seconds*hz,i=Math.floor(at),mix=at-i
  if(!samples||i<0||i>=samples.length/3)return Object.assign(out,quiet)
  const k=3*i
  out.open=(samples[k]*(1-mix)+(samples[k+3]||0)*mix)/255
  out.round=(samples[k+1]*(1-mix)+(samples[k+4]||0)*mix)/255
  out.stress=(samples[k+2]*(1-mix)+(samples[k+5]||0)*mix)/255
  const m=samples.muscles
  out.stretch=m?(m[2*i]*(1-mix)+(m[2*i+2]||0)*mix)/255:0
  out.bite=m?(m[2*i+1]*(1-mix)+(m[2*i+3]||0)*mix)/255:0
  return out
}

export function speechPose(track,actor){
  if(!track||!actor.speaking||!actor.speechClip)return
  return track.clip===actor.speechClip?track:quiet
}
