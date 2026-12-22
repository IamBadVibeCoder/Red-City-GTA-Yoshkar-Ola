// The same short descending motif changes harmony, register and tempo.
// Intervals are in semitones, null is a rest.
const themes={
  rain:{bpm:77,key:73.416,bass:[0,-2,-5,-7],lead:[19,null,17,15,null,14,null,12,10,null,12,null,15,14,null,null]},
  home:{bpm:66,key:82.407,bass:[0,5,-2,0],lead:[19,16,null,14,12,null,16,null,21,19,null,16,14,null,null,null]},
  chase:{bpm:113,key:65.406,bass:[0,0,3,-2],lead:[12,null,19,17,15,null,14,null,12,15,null,19,17,null,14,null]},
  tape:{bpm:58,key:87.307,bass:[0,-5,-3,-2],lead:[24,null,22,null,19,null,null,17,15,null,14,null,null,12,null,null]},
  morning:{bpm:72,key:73.416,bass:[0,5,7,0],lead:[19,16,null,14,12,null,14,16,19,null,21,null,19,16,14,null]},
}
function theme(g){
  const id=g?.film?.key?.split('-g')[0]
  if(!id)return null
  if(id==='m_5_05')return /shadow/.test(g.blues?.ending)?'tape':'morning'
  if(id==='m_1_01')return g.film.first?'rain':'home'
  if(/^m_int_0[15]$|^m_[24]_0[45]$|^m_4_03$/.test(id))return 'tape'
  if(/^m_5_|^m_[13]_05$|^m_3_03$|^m_4_01$|^side_heist/.test(id))return 'chase'
  if(id==='m_3_02'||id==='m_2_02')return 'home'
  return null
}
function start(sound,name,now){
  const bus=sound.ctx.createGain()
  bus.gain.value=0
  bus.connect(sound.master)
  return {name,bus,sources:new Set(),motors:[],step:0,at:now+.03}
}
function end(sound,now,quick){
  const cue=sound.score
  if(!cue)return
  sound.score=null
  const release=quick?.019:.107
  cue.bus.gain.setTargetAtTime(0,now,release)
  cue.stopped=true
  if(!cue.sources.size)cue.bus.disconnect()
  for(const src of cue.sources)src.stop(now+release*6)
}
function oscillator(ctx,cue,type){
  const src=ctx.createOscillator()
  src.type=type
  cue.sources.add(src)
  src.onended=()=>{
    cue.sources.delete(src)
    if(cue.stopped&&!cue.sources.size)cue.bus.disconnect()
  }
  return src
}
function play(ctx,cue,hz,at,duration,level,attack,wave='sine'){
  const source=oscillator(ctx,cue,wave),env=ctx.createGain()
  source.frequency.value=hz
  env.gain.setValueAtTime(.0001,at)
  env.gain.linearRampToValueAtTime(level,at+attack)
  env.gain.exponentialRampToValueAtTime(.0001,at+duration)
  source.connect(env).connect(cue.bus)
  source.start(at)
  source.stop(at+duration+.01)
}
function bar(ctx,cue,now){
  const {key,bpm,lead,bass}=themes[cue.name]
  const beat=60/bpm,fast=cue.name==='chase',step=cue.step
  if(cue.at<now)cue.at=now+.018
  if(cue.at>now+.11)return
  const at=cue.at,hz=i=>key*2**(i/12)
  const root=bass[(step>>2)%4],note=lead[step%16]
  if(!(step%4)||fast){
    play(ctx,cue,hz(root),at,beat*(fast?1.52:7),.38,fast?.039:.23,'triangle')
    if(!(step%4))play(ctx,cue,hz(root+7),at+.038,beat*6,.21,.33)
  }
  if(note!=null){
    play(ctx,cue,hz(note),at,beat*3,.26,.045)
    play(ctx,cue,hz(note)*2.002,at+.013,beat*1.6,.083,.012)
    play(ctx,cue,hz(note)*.998,at+beat*.55,beat*2.7,.079,.087)
  }
  cue.step++
  cue.at+=beat
}
function motors(ctx,cue,f,now){
  // Separate rotor pairs drift slightly apart under acceleration.
  const speed=Math.min(1,Math.hypot(f.vx||0,f.vz||0)/15)
  if(!cue.motors.length){
    for(const wave of ['triangle','sine']){
      const src=oscillator(ctx,cue,wave)
      src.frequency.value=110
      src.connect(cue.bus)
      src.start(now)
      cue.motors.push(src)
    }
  }
  const pitch=159+107*speed+Math.sin(now*7)*3
  cue.motors[0].frequency.setTargetAtTime(pitch,now,.095)
  cue.motors[1].frequency.setTargetAtTime(pitch*2.02+speed*8,now,.084)
}

export function updateScore(sound,g){
  const ctx=sound.ctx
  if(!ctx)return
  const now=ctx.currentTime,muted=!sound.settings.audio||!g||g.paused
  const name=muted?null:g.drone?'fpv':sound.settings.music?theme(g):null
  if(sound.score?.name!==name)end(sound,now,muted||!sound.settings.music)
  if(!name)return
  const cue=sound.score??=start(sound,name,now)
  const drone=name==='fpv'
  const gain=(drone?.016:.078)*(sound.speaking?.52:1)
  if(cue.target!==gain){
    cue.bus.gain.setTargetAtTime(gain,now,cue.target==null?.32:gain<cue.target?.065:.38)
    cue.target=gain
  }
  if(drone)motors(ctx,cue,g.drone,now)
  else bar(ctx,cue,now)
}
