import {stopLine} from './transit-names.js'

// The stop object identifies the visit, even on a line passing a platform
// twice. Wait for the doors to close and for the vehicle to start moving.
// A conversation may postpone the announcement, never vice versa.
export function checkAnnouncement(life,bus){
  const next=bus.next,time=life.time
  if(!life.hooks?.announce||!next||bus.announced===next||bus.fire||bus.hp<=0||
     bus.doorsOpen||Math.abs(bus.speed)<1.17||time<life.speakAt||time<bus.announceAt)return
  const remain=(next.at-bus.at+bus.line.length)%bus.line.length
  if(remain<Math.max(21,Math.abs(bus.speed)*3.65)){
    bus.announced=next
    return
  }
  const span=life.hooks.announce(bus,next)
  if(span===0){bus.announceAt=time+.39;return}
  bus.announced=next
  if(span>0)life.speakAt=Math.max(life.speakAt||0,time+span+.37)
}

export function playStop(game,bus,stop){
  const line=stopLine(stop.name)
  if(!line||!game.settings?.audio||!game.settings.voice||game.settings.navigator===false)return -1
  const valid=()=>!game.paused&&!game.room&&!game.photo&&!game.dialogue&&!game.cinema&&
    !game.raid&&!game.combat&&game.player.passenger===bus&&bus.next===stop&&!bus.fire&&bus.hp>0
  if(!valid()||game.subtitle||game.sound?.speaking)return 0
  game.subtitle={...line,end:game.t+line.duration,intercom:true}
  game.sound.speak(line,()=>valid()&&game.subtitle?.voice===line.voice)
  return line.duration
}
