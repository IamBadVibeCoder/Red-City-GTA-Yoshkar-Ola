import {barLoop66} from './bar-music66.js'
// The projection clock runs on game time. Keep a paused tab, an audio
// interruption or a slower renderer from advancing the score past the film.
function silence(sound){
  const old=sound.cue
  if(!old)return
  sound.cue=null
  const now=sound.ctx.currentTime
  old.gain.gain.cancelScheduledValues(now)
  old.gain.gain.setTargetAtTime(0,now,.019)
  old.source.stop(now+.115)
}
export function soundtrack(sound,g,now){
  const screen=g.cinema?.screen
  const dance=!screen&&g.room?.track?.kind==='dance'?g.room.track:null
  const bar=!screen&&!dance&&g.room?.profile?.barMusic&&g.room.profile.code
  const active=screen||dance||bar
  const tense=(dance||bar)&&(g.room.alarm||g.raid||g.life?.wanted||g.chase?.active||g.combat)
  if(!active||tense||!sound.settings.audio||!sound.settings.music||g.paused){
    if(!active)sound.cueBuffer=null
    return silence(sound)
  }
  const key=bar?bar:dance?(dance.bpm===100?'karaoke':'club'):
    screen.cue==='umbrella'||screen.cue==='trolley'?screen.cue:'matinee'
  const volume=bar ? (sound.speaking||g.dialogue ? .127 : .371) : dance ? (sound.speaking||g.dialogue ? .239 : .73) : .641
  const ctx=sound.ctx
  const current=sound.cueBuffer
  const retry=current?.failed&&current.attempts<3&&now>=current.after
  if(current?.key!==key||retry){
    silence(sound)
    const loading=sound.cueBuffer={key,attempts:current?.key===key?current.attempts+1:1}
    if(bar){
      loading.buffer=barLoop66(ctx,bar)
      return
    }
    fetch('./music/'+key+'.mp3').then(r=>{
      if(!r.ok)throw Error('Не удалось загрузить музыку')
      return r.arrayBuffer()
    }).then(raw=>ctx.decodeAudioData(raw)).then(decoded=>{loading.buffer=decoded}).catch(()=>{
      loading.failed=true
      loading.after=ctx.currentTime+loading.attempts*1.6
    })
    return
  }
  const clip=sound.cueBuffer.buffer
  if(!clip)return
  const loop=dance?.duration||(bar&&clip.duration)
  const elapsed=dance?dance.seconds%loop:bar?now%loop:Math.max(0,screen.duration-screen.remaining)
  if(!loop&&elapsed>=clip.duration-.075)return
  if(sound.cue){
    let drift=now-sound.cue.origin-elapsed
    // At a downbeat the loop counter rolls over. A new source would
    // cause an audible double kick and invalidate the rhythm prompt.
    if(loop)drift-=Math.round(drift/loop)*loop
    if(Math.abs(drift)<(dance ? .118 : .44)){
      if(sound.cue.volume!==volume){
        sound.cue.gain.gain.setTargetAtTime(volume,now,.057)
        sound.cue.volume=volume
      }
      sound.cue.source.playbackRate.setTargetAtTime(Math.max(.95,Math.min(1.05,1-drift*(dance?1.6:.3))),now,.08)
      sound.cue.origin+=(now-sound.cue.last)*(1-sound.cue.source.playbackRate.value)
      sound.cue.last=now
      return
    }
    silence(sound)
  }
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=clip
  if(loop){
    // Some mobile decoders include the MP3 encoder delay in the PCM.
    // Exclude the padding so the 64th beat lands on the start of the loop.
    source.loop=true
    source.loopStart=Math.min(.03453,Math.max(0,clip.duration-loop))
    source.loopEnd=Math.min(clip.duration,source.loopStart+loop)
  }
  gain.gain.value=0
  gain.gain.setTargetAtTime(volume,now,.038)
  source.connect(gain).connect(sound.master)
  source.onended=()=>{
    if(sound.cue?.source===source)sound.cue=null
    source.disconnect();gain.disconnect()
  }
  source.start(now,elapsed+(dance?source.loopStart:0))
  sound.cue={source,gain,volume,origin:now-elapsed,last:now}
}
