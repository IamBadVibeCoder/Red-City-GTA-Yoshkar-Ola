import {railLine} from '../story/railway.js'
import {distance2} from './math.js'

// Drop a queued or buffered greeting when a passenger changes role.
// Never cancel a script, a dispatch call, or another independent voice.
export function stopRailSpeech(g){
  if(!g.subtitle?.rail)return
  g.subtitle=null
  g.sound.stopVoice?.(.06)
}

// Passenger audio competes with the driver's conversations and story.
// Give a new call priority. Subtitle timing follows the actual clip.
export function trainSpeech(g,t,id){
  const line=typeof id==='string'?railLine(id):id
  if(!line||g.dialogue||g.raid||g.cinema||g.paused||g.photo||g.combat)return false
  if(line.remote&&g.settings?.navigator===false)return true
  if(g.sound?.speaking||g.subtitle?.end>g.t)return false
  const duration=Math.max(line.chat?1.7:2.56,line.duration+.16)
  const subtitle=g.subtitle={...line,end:g.t+duration,intercom:line.remote,rail:true}
  g.life.speakAt=Math.max(g.life.speakAt||0,g.life.time+duration+.38)
  if(g.settings?.audio!==false&&g.settings?.voice!==false)g.sound?.speak?.(line,()=>
    !g.paused&&!g.room&&g.subtitle===subtitle&&(g.player.rail?.train===t||distance2(g.player,t)<154**2))
  return true
}

export function approachSpeech(g){
  const a=g.awaitRail
  if(!a)return
  const {train:t,station:s}=a
  if(t.manual||g.player.rail||!g.life.trains.includes(t)||a.until<g.t||distance2(g.player,s)>98**2||
    g.room||g.player.car||g.player.passenger||t.available){
    g.awaitRail=null
    return
  }
  if(a.spoken||t.station!==s||Math.abs(t.at-s.at)>92)return
  const id=!t.route.through?'coming-short':s.index!==2?'coming':t.dir===1?'coming-west':'coming-east'
  a.spoken=trainSpeech(g,t,id)
}

export function rideSpeech(g,r){
  const t=r.train
  if(r.mode==='driver'){
    if(g.t<r.alertUntil&&r.alert&&trainSpeech(g,t,r.alert))r.alert=null
    return
  }
  if(r.mode!=='passenger')return
  if(r.offerTicket&&g.t<r.offerTicket){
    if(trainSpeech(g,t,'ticket'))r.offerTicket=0
    return
  }
  if(t.available){
    if(t.cycle!==r.stopVoice&&t.doors>.32&&t.hold>5.1&&trainSpeech(g,t,'stop-'+(t.route.through?t.stage:2)))r.stopVoice=t.cycle
    return
  }
  if(t.speed<1.17)return
  if(t.station&&r.nextVoice!==t.cycle){
    if(trainSpeech(g,t,t.route.through?'next-'+t.stage:'turn'))r.nextVoice=t.cycle
  }else if(!t.route.through&&t.dir<0&&!t.station&&!r.tour&&t.speed>3.1){
    r.tour=trainSpeech(g,t,'tour')
  }
}
