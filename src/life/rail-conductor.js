import {trainSpeech,stopRailSpeech} from './rail-voice.js'
import {ticketTalk} from '../story/train-ticket.js'
import {inked,stationsWithInk,totalInk,ticketPrize} from '../ticket-record.js'

// Stable bits rather than list positions. Reloading on the same line is
// independent of which order the passenger collected the two impressions.
const heard={stamp:1,kuyar:2,aksamatovo:4,album:8,photo:16,thanks:32}
const spent=(ticket,key)=>!!(ticket?.heard&heard[key])
const story=g=>(g.stationStories??={}).ticket??={}

function collect(g,r){
  const t=r.train
  if(!t.available){
    // Merely boarding at Куяр does not count. Travel to the stop as a
    // passenger first. The ordinary 'До остановки' time cut is fine.
    if(t.speed>.14&&t.station)r.leg=t.station.index
    return
  }
  if(r.leg==null||r.leg!==t.station?.index)return
  const stop=stationsWithInk.find(s=>s.index===r.leg)
  r.leg=null
  if(!stop||inked(g.stationStories?.ticket?.[stop.key]))return
  const ticket=story(g)
  ticket[stop.key]=Math.floor(g.day*1440+g.minutes)
  const complete=totalInk(ticket)===2
  if(complete){
    g.inventory[ticketPrize]=1
    g.post('Две печати на билете! Проводница подарила значок. В «Снимках» откройте «Путевые заметки» и переверните билет.')
  }else{
    const next=stationsWithInk.find(q=>q!==stop)
    g.post('Печать на билете · '+stop.label+'. За второй доезжайте пассажиром до станции '+next.label+'. Билет в «Путевых заметках».')
  }
  if(!g.dialogue&&!g.raid&&!g.life.wanted&&!g.combat){
    g.sound.fx('click')
    g.hint(complete?'Две печати · значок «У окна»':'Печать · '+stop.label+' · 1/2',2960)
  }
  g.save()
}

function choose(g,r){
  const t=r.train,book=g.stationStories,ticket=book?.ticket
  if(t.available){
    if(t.hold<7||r.stopVoice!==t.cycle)return
    if(totalInk(ticket)===2&&!spent(ticket,'thanks'))return 'thanks'
    if(r.visitAt===t.cycle||t.hold<10)return
    if(book?.printShot&&!spent(ticket,'photo'))return 'photo'
    if(!book?.printShot&&g.inventory['Акварель «Палыч»']&&!spent(ticket,'album'))return 'album'
    if(!totalInk(ticket)&&!spent(ticket,'stamp'))return 'stamp'
  }else if(t.station&&t.speed>1.17&&r.nextVoice===t.cycle&&Math.abs(t.at-t.station.at)>74){
    const stop=stationsWithInk.find(s=>s.index===t.station.index)
    if(stop&&!spent(ticket,stop.key))return stop.key
  }
}

function pause(g){
  return g.dialogue||g.raid||g.cinema||g.combat||g.life.pending||g.life.wanted||
    g.life.inspection||g.chase?.active||g.enemies?.length||g.remaining||g.photo
}
function quiet(g){
  if(g.subtitle?.chat)stopRailSpeech(g)
}
function schedule(g,r){
  if(!r.story){
    if(g.t<r.quietUntil||r.offerTicket&&g.t<r.offerTicket||g.subtitle?.end>g.t||g.sound.speaking)return
    const name=choose(g,r)
    if(!name)return
    if(r.train.available)r.visitAt=r.train.cycle
    r.story={name,cursor:0,after:g.t+.96}
  }
  const task=r.story
  // Leave the approach, stop and departure announcements unobstructed.
  const t=r.train
  if(g.t<task.after||g.subtitle?.end>g.t||g.sound.speaking)return
  if(t.available&&(t.hold<=4.2||r.stopVoice!==t.cycle))return
  if(!t.available&&(r.nextVoice!==t.cycle||Math.abs(t.station.at-t.at)<22))return
  const lines=ticketTalk[task.name]
  if(!trainSpeech(g,t,lines[task.cursor]))return
  task.after=g.subtitle.end+.26
  if(++task.cursor===lines.length){
    const ticket=story(g)
    ticket.heard=(ticket.heard||0)|heard[task.name]
    r.story=null
    r.quietUntil=g.subtitle.end+1.06
    g.save()
  }
}

export function tickConductor(g,r,dt){
  if(!r.train.route.through)return
  if(r.mode!=='passenger'){
    quiet(g)
    r.visit=0
    return
  }
  collect(g,r)
  const busy=pause(g)||g.settings?.streetChat===false
  if(busy)quiet(g)
  else schedule(g,r)
  const line=g.subtitle
  const own=line?.rail&&line.end>g.t
  const speaking=own&&line.speaker==='Проводница'
  const listening=own&&line.speaker==='Даня'
  r.speaking=!!(speaking&&line.end-g.t>.17)
  r.speechClip=r.speaking?line.voice:undefined
  r.listening=!!listening
  r.responseClip=r.listening?line.voice:undefined
  const approach=!busy&&(r.story||speaking||listening||r.quietUntil>g.t)
  r.visit=Math.max(0,Math.min(1,(r.visit||0)+(approach?dt*1.07:-dt*.87)))
  r.retiring=!approach
  const topic=own?line.chat:r.story?.name
  const offer=approach&&r.visit>.65&&(topic==='stamp'||topic==='thanks')
  r.card=Math.max(0,Math.min(1,(r.card||0)+(offer?dt*1.92:-dt*2.08)))
}

// The moving figure and the voice are not serialized. Continue the
// conversation with the next sentence after restoring the passenger.
export function saveConductor(r){
  if(!r.train.route.through||r.driver)return
  return {leg:r.leg,cycle:r.visitAt,name:r.story?.name,cursor:r.story?.cursor}
}
export function restoreConductor(g,r,data){
  if(!data||r.driver||!r.train.route.through)return
  if(Number.isInteger(data.leg)&&data.leg===r.train.station?.index&&!r.train.available)r.leg=data.leg
  if(data.cycle===r.train.cycle)r.visitAt=data.cycle
  const {name,cursor}=data
  if(typeof name==='string'&&Object.hasOwn(ticketTalk,name)&&Number.isInteger(cursor)&&
    cursor>=0&&cursor<ticketTalk[name].length&&!spent(g.stationStories?.ticket,name)){
    r.story={name,cursor,after:g.t+.91}
  }
}
