import {warmSteps} from "./footfall.js"
import {voiceOutput,mixNearby} from './local-audio.js'
import {washingSound} from './vehicles/wash-sound.js'
import {driveSound} from './road-audio.js'
import {motionTrack,mouthAt} from './voice-motion.js'
import {laneSound} from './bowling-audio.js'
import {waterContact,mixRiver,silenceRiver} from './water-sound.js'
import {soundtrack} from './matinee-audio.js'
import {towerSound} from './clock-audio.js'
import {RailAudio,whistle} from "./rail-audio.js"
import {Broadcast,PassingCars} from './broadcast.js'
import {updateScore} from './blues/score.js'
const tones={
  block:[99,58,.087,.09],evade:[147,81,.26,.033],swing:[314,70,.15,.044],
  shot6:[310,88,.095,.15],shot7:[166,54,.145,.22],shot8:[134,34,.43,.32],pickup:[440,740,.105,.09],
  toss:[370,114,.184,.073],blast:[124,28,.74,.36],
  shot1:[196,62,.163,.27],shot2:[120,33,.37,.31],shot3:[268,65,.14,.245],distantShot:[285,54,.211,.12],
  click:[630,450,.095,.08],play:[185,370,.38,.12],cash:[522,1050,.24,.085],shot:[175,46,.18,.27],punch:[99,46,.13,.23],shutter:[1494,201,.067,.067],enter:[310,75,.12,.08],beep:[730,760,.17,.07],horn:[320,319,.51,.092],glass:[1520,360,.32,.068],crash:[119,37,.31,.29],alert:[787,567,.3,.11]}
export class Soundscape {
  constructor(settings){this.settings=settings;this.radio=1;this.cache=new Map();this.generation=0}
  unlock(){
    if(!this.ctx){
      const C=globalThis.AudioContext||globalThis.webkitAudioContext
      if(!C)return
      const ctx=this.ctx=new C()
      this.master=ctx.createGain();this.master.connect(ctx.destination)
      const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate)
      const data=noise.getChannelData(0)
      for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1
      this.rain=this.bed(900,'bandpass')
      this.wind=this.bed(270,'lowpass')
      this.siren=this.engine('sine',1780)
      this.drift=this.bed(1540,'bandpass')
      this.music=new Broadcast(this)
      this.street=new PassingCars(this)
      this.apply()
    }
    this.ctx?.resume().catch(()=>{})
  }
  engine(type,frequency){
    const c=this.ctx,source=c.createOscillator(),gain=c.createGain(),filter=c.createBiquadFilter()
    source.type=type;filter.type='lowpass';filter.frequency.value=frequency
    gain.gain.value=0;source.connect(filter).connect(gain).connect(this.master);source.start()
    return {gain:gain.gain,pitch:source.frequency,frequency:filter.frequency}
  }
  bed(f,type){
    const c=this.ctx,s=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter()
    s.buffer=this.noise;s.loop=true;g.gain.value=0;filter.type=type;filter.frequency.value=f
    s.connect(filter).connect(g).connect(this.master);s.start()
    return g.gain
  }
  visibility(hidden){
    if(!this.ctx)return
    if(hidden){silenceRiver(this);updateScore(this,null);this.street?.cues?.mute();this.music.pause();this.ctx.suspend().catch(()=>{})}
    else this.ctx.resume().catch(()=>{})
  }
  apply(){
    if(!this.ctx)return
    if(this.settings.audio)void warmSteps(this)
    else silenceRiver(this)
    this.master.gain.setTargetAtTime(this.settings.audio?.76:0,this.ctx.currentTime,.03)
    if(!this.settings.voice)this.stopVoice()
    if(!this.settings.audio||!this.settings.music)this.music.pause()
    if(!this.settings.audio||!this.settings.music&&this.score?.name!=='fpv')updateScore(this,null)
  }
  note(f,end,duration,volume,type='sine',offset=0,out=this.master){
    if(!this.ctx||!this.settings.audio)return
    const c=this.ctx,at=c.currentTime+offset,g=c.createGain()
    const source=type==='noise'?c.createBufferSource():c.createOscillator()
    if(type==='noise')source.buffer=this.noise
    else{
      source.type=type;source.frequency.setValueAtTime(f,at);source.frequency.exponentialRampToValueAtTime(end,at+duration)
    }
    g.gain.setValueAtTime(.0001,at)
    g.gain.linearRampToValueAtTime(volume,at+.009)
    g.gain.exponentialRampToValueAtTime(.0001,at+duration)
    source.connect(g).connect(out);source.start(at);source.stop(at+duration+.01)
  }
  train(game,t,reason,crossing){whistle(this,game,t,reason,crossing)}
  piano(i){
    const hz=261.626*2**(i/12)
    for(const [ratio,amp,time] of [[1,.137,2.62],[1.002,.058,1.56],[2.001,.053,1.611],[3.007,.039,.842],[4.02,.024,.313],[5.06,.018,.187]])
      this.note(hz*ratio*1.001,hz*ratio,time,amp)
    this.note(1,1,.047,.034,'noise')
  }
  fx(name,count){
    if(name==='bowl'||name==='pins')return laneSound(this,name==='pins',count)
    if(name==='stroke'||name==='splash'||name==='hull')return waterContact(this,name,count)
    if(name==='applause'&&this.ctx&&this.settings.audio){
      const ctx=this.ctx
      if(!this.applause){
        const rate=ctx.sampleRate,b=ctx.createBuffer(1,Math.floor(rate*1.62),rate),wave=b.getChannelData(0)
        for(let i=0;i<105;i++){
          const start=Math.floor(rate*(.12+Math.random()*1.23))
          const duration=Math.floor(rate*(.056+Math.random()*.086))
          const amp=(.014+Math.random()*.061)*Math.sin(start/rate*2.236)
          let y=0
          for(let j=0;j<duration;j++){
            y=y*.57+(Math.random()-.5)
            wave[start+j]+=amp*Math.exp(-j/duration*5)*y
          }
        }
        this.applause=b
      }
      const a=ctx.createBufferSource()
      a.buffer=this.applause;a.connect(this.master);a.start()
      return
    }
    const preset=tones[name]
    if(!preset)return
    this.note(...preset,name==='horn'?'square':'sine')
    if(['shot1','shot2','shot3','shot6','shot7','shot8','blast','distantShot'].includes(name)){
      const gain=name==='distantShot'?.075:name==='blast'?.44:name==='shot6'?.12:name==='shot2'?.25:.19
      this.note(1,1,preset[2]*.63,gain,'noise')
      this.note(1,1,preset[2]*1.8,gain*.29,'noise',.051)
      this.note(1147,935,.045,.014,'triangle',.17)
    }
    if(['evade','swing','block'].includes(name))this.note(1,1,.099,.042,'noise')
    if(name==='horn')this.note(389,388,.49,.068,'triangle')
    if(name==='play')this.note(277,553,.41,.09,'triangle',.11)
    if(name==='cash')this.note(784,1400,.31,.065,'sine',.085)
    if(['glass','shot','crash','shutter','punch','enter'].includes(name)){
      this.note(1,1,preset[2],name==='shot'?.56:.13,'noise')
      if(name==='glass')for(let i=1;i<14;i++)this.note(1200+125*i,1100,.29,.034,'sine',i*.018)
    }
  }
  stopVoice(fade=0){
    this.voiceBus=null
    this.generation++
    this.motion=null
    if(this.current){try{this.current.stop(fade?this.ctx.currentTime+fade:0)}catch{}}
    this.current=null;this.speaking=false
  }
  voiceMotion(){
    const m=this.motion
    if(!m)return
    const offset=Math.min(.115,this.ctx.outputLatency||0)
    const age=this.ctx.currentTime-m.start-offset+.026
    return mouthAt(m.samples,age,m)
  }
  async speak(line,relevant,local){
    this.stopVoice()
    if(!this.ctx||!this.settings.audio||!this.settings.voice||!line?.voice)return
    const id=this.generation
    const motion=this.motion={clip:line.voice,start:0,samples:null}
    this.speaking=true
    try{
      const ctx=this.ctx
      const buffer=this.cache.get(line.voice)??await ctx.decodeAudioData(await (await fetch('./'+line.voice)).arrayBuffer())
      if(this.cache.size>18)this.cache.delete(this.cache.keys().next().value)
      this.cache.set(line.voice,buffer)
      if(this.generation!==id)return
      if(relevant&&!relevant()){this.stopVoice();return}
      // A decoded buffer can remain playable even if a Web Audio shim
      // denies access to the individual PCM samples.
      if(buffer.getChannelData){
        try{motion.samples=motionTrack(buffer,line.voice)}catch{}
      }
      const output=voiceOutput(this,local)
      if(!output){this.stopVoice();return}
      const source=this.current=ctx.createBufferSource()
      source.buffer=buffer;source.connect(output)
      source.onended=()=>{if(id===this.generation){this.speaking=false;this.current=null;this.voiceBus=null}}
      motion.start=ctx.currentTime
      source.start(motion.start)
    }catch{if(this.generation===id)this.stopVoice()}
  }
  tick(s){
    if(!this.ctx)return
    const now=this.ctx.currentTime,moving=s.player.car||s.player.passenger
    const inside=!!s.room || s.paused
    const velocity=inside?0:Math.abs(s.player.speed)
    const set=(param,n)=>param.setTargetAtTime(n,now,.095)
    set(this.rain,inside?0:s.rain*.052)
    set(this.wind,inside?0:.045+velocity*.003)
    mixRiver(this,s,now)
    driveSound(this,s,now)
    washingSound(this,s,now)
    const slide=moving?Math.abs(moving.slide||0):0
    set(this.drift,inside?0:Math.min(.185,Math.max(0,slide-1.34)*.032))
    set(this.siren.gain,s.closestSiren<130&&!inside?.047*(1-s.closestSiren/130):0)
    set(this.siren.pitch,630+Math.sin(now*6)*180)
    mixNearby(this,s,now)
    this.street.mix(s,now)
    RailAudio.update(this,s,now)
    towerSound(this,s,now)
    updateScore(this,s)
    if(this.score)this.music.pause()
    else this.music.update(s,now)
    if(s.cinema||s.room?.track||s.room?.profile?.barMusic||this.cueBuffer)soundtrack(this,s,now)
  }
}
