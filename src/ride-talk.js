import {rideLines as storyLines} from './story/rides.js'
import {cabLines} from './story/cab-stories.js'
const rideLines={...storyLines,...cabLines}

// Conversations can survive a turn marker or a save. Missing a line should
// never prevent a drop-off or change the deadline or payout for a drive.
export function rideChat(id,cursor=0){
  if(typeof id!=='string'||!Object.hasOwn(rideLines,id)||!Number.isInteger(cursor)||cursor<0||cursor>=rideLines[id].length)return null
  return {id,cursor,after:0,motion:0}
}
export function quietCab(g){
  if(g.subtitle?.ride){
    g.subtitle=null
    g.sound.stopVoice()
  }
}
export function talkOnRoad(g,dt){
  const chat=g.rideChat,c=g.player.car
  if(!chat)return
  if(!g.passengers){quietCab(g);g.rideChat=null;return}
  if(!c||g.fareCar!==c||c.pendingSeats||c.waitingPassengers||c.hp<=0||
     g.room||g.dialogue||g.life.wanted||g.life.pending||g.combat||g.chase||g.player.ragdoll){
    quietCab(g)
    return
  }
  if(Math.abs(c.speed)>1.65)chat.motion+=dt
  if(chat.motion<.92||g.t<chat.after||g.subtitle||g.sound.speaking)return
  const lines=rideLines[chat.id],next=lines[chat.cursor]
  if(!next){g.rideChat=null;return}
  if(next.seat>=g.passengers)return
  const length=Math.max(1.76,(next.duration||next.text.length*.065)+.22,next.text.length*.047)
  g.line(null,{...next,ride:chat.id})
  g.subtitle.end=g.t+length
  chat.cursor++
  chat.after=g.subtitle.end+(lines[chat.cursor]?.seat===next.seat?.32:.15)
  if(g.sound.music)g.sound.music.nextDJ=Math.max(g.sound.music.nextDJ||0,(g.sound.ctx?.currentTime||0)+length+3.4)
}
