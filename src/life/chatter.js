import {npcLine} from '../story/street.js'
import {distance2} from './math.js'

// Turn-taking belongs to the two people who started the exchange.
// Other pairs continue their gestures even if the player can't hear them.
const ambient=new Set(['greetings','photoPose','traffic','danger','witness','commute'])
export function attemptLine(life,n,event,index,force){
  const player=life.player,now=life.time
  if(!player||player.hidden||!life.hooks.say)return false
  const gender=n.gender||'m'
  const response=event==='commute'&&gender==='f'||event==='greetings'&&gender==='f'||event==='photoPose'&&gender==='m'
  const small=ambient.has(event)&&!n.voiceCar
  const reach=n.police?31:event==='greetings'?8:event==='traffic'?9:21
  if(!force&&(now<life.speakAt||distance2(n,player)>reach**2))return false
  const log=life.chatLog??={next:0,phrases:new Map(),people:new WeakMap()}
  if(small&&!response){
    if(event==='witness'){
      if(now<log.witness)return false
    }else if(now<log.next||now<log.people.get(n))return false
  }
  if(small&&!response&&(life.wanted||life.pursuit)&&event!=='witness')return false
  const i=index??Math.floor(life.random()*1000)
  const clip=npcLine(event,gender,i)
  if(small&&now<log.phrases.get(clip?.id))return false
  if(life.hooks.say(n,{event,gender,index:i})===false)return false
  if(small){
    log.phrases.set(clip.id,now+120)
    log.people.set(n,now+60)
    if(event==='witness')log.witness=now+50
    if(!response)log.next=now+22+(i*13)%12
  }
  life.speakAt=now+(event==='greetings'?3:2.4)
  return true
}
