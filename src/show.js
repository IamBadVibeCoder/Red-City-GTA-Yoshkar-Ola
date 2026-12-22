import {mainStage} from './indoors/drama.js'
import {meterLines} from './story/meter.js'
import stage from './render/meter-takes.json' with {type:'json'}

const ticket='Билет на «По счётчику»'
const pi=Math.PI
const clamp=v=>Math.min(1,Math.max(0,v))
const mix=(from,to,t)=>from+(to-from)*t
export const atDrama=g=>g.door?.b?.drama&&g.tenant?.type==='theatre'
export const admission=g=>g.inventory[ticket]>0?0:340
function cue(g,i){
  const show=g.show
  show.index=i
  show.line=meterLines[i]
  g.lineStart=g.t
  tickShow(g,0)
  g.sound.speak(show.line)
}
export function attend(g){
  if(g.life.pending||g.life.wanted)return g.hint('Сначала избавьтесь от розыска')
  if(g.chase||g.remaining>0)return g.hint('Сначала закончите срочное задание')
  const price=admission(g)
  if(g.money<price)return g.hint('Не хватает денег')
  const next=mainStage(),p=g.player
  g.show={foyer:g.room,before:{...p},entrance:0,finale:0}
  g.money-=price
  if(price)g.inventory[ticket]=1
  g.room=next
  g.subtitle=null
  g.sound.fx(price?'cash':'enter')
  const [x,ground,z]=stage.points.spectator
  Object.assign(p,{x,z,ground,y:0,yaw:0,speed:0,seated:.467,glance:0,crouch:0})
  g.save()
  cue(g,0)
}
export function nextShow(g,choice){
  const show=g.show,i=show.index
  if(i===3){
    if(choice!==0&&choice!==1)return
    show.answer=choice
    return cue(g,choice===1?6:4)
  }
  if(i+1<meterLines.length)return cue(g,i===5?8:i+1)
  g.sound.stopVoice()
  g.room.dispose()
  g.room=show.foyer
  g.show=null
  if(--g.inventory[ticket]<1)delete g.inventory[ticket]
  Object.assign(g.player,{seated:0,speaking:false,glance:0,headPitch:0},show.before)
  g.player.hp=Math.min(100,g.player.hp+12)
  g.post(show.answer?'Драмтеатр · На словах «Пешком дешевле» первый ряд встал и пошёл. До антракта.':
    'Драмтеатр · Ездили в Брюгге. На мосту у кота проверили паспорт, а у таксиста спросили автограф.')
  g.sound.fx('applause')
  g.hint('«По счётчику» · Занавес')
  g.save()
}
export function tickShow(g,dt){
  const {actor:a,singer:b,prop}=g.room,s=g.show,p=g.player
  const i=s.index,age=g.t-g.lineStart
  const speaking=(!g.settings.voice||!g.settings.audio||g.sound.speaking||age<.28)&&age<Math.max(1.7,s.line.text.length*.074)
  const {actor,entrance,singer,passage}=stage.points
  if(i===2)s.entrance=clamp(s.entrance+dt*.324)
  if(i>2)s.entrance=1
  const t=s.entrance,tween=t*t*(3-2*t)
  b.offstage=i<2
  b.x=mix(entrance[0],singer[0],tween)
  b.z=mix(entrance[2],singer[2],tween)
  b.speed=i===2?6*t*(1-t)*1.375:0
  b.yaw=mix(pi*1.418,pi+(i===8||i===9||i===11?.806:.437),clamp((t-.674)/.32))
  b.gesture=i===2&&t>.68?'wave':undefined
  b.glance=i===8||i===9||i===11?.359:i===14?-.226:0
  a.speaking=speaking&&s.line.speaker==='Артист'
  b.speaking=speaking&&s.line.speaker==='Артистка'
  p.speaking=speaking&&s.line.speaker==='Даня'
  if(a.speaking)a.speechClip=s.line.voice
  if(b.speaking)b.speechClip=s.line.voice
  if(p.speaking)p.speechClip=s.line.voice
  const turn=i===2||i===8||i===9||i===11||i===14
  a.yaw=mix(a.yaw,pi-(turn?.831:.221),1-Math.exp(-dt*4.6))
  a.glance=turn?-.375:.037
  a.gesture=i===1&&age<1.38?'wave':undefined
  p.headPitch=.247
  a.headPitch=b.headPitch=turn?-.025:-.104
  p.yaw=i===0?-.132:.128
  p.glance=i===0?-.083:.217
  prop.visible=i===14
  if(prop.visible){
    s.finale=clamp(s.finale+dt*.428)
    const v=s.finale*(2-s.finale)
    prop.position.set(mix(4.49,passage[0]-.803,v),actor[1]+.014*Math.sin(v*51),-.819)
    prop.rotation.y=v*.14-.08
  }
}
export function showLens(g,cam,leg,fov,vec){
  const name=g.dialogue.shot,take=stage.takes[name]
  cam.position.fromArray(take.eye)
  vec.fromArray(take.dir)
  cam.fov=fov(take.fov)
  cam.position.addScaledVector(vec,Math.min(leg,6)*(name==='wide'?.149:.021))
  if(name==='entry')cam.lookAt(g.room.singer.x-.281,2.035,g.room.singer.z)
  else cam.lookAt(vec.add(cam.position))
}

export const invitation='Приглашение из верхнего фойе'
export const song=[4,7,9,7,2,4,0,2,7,4,2,0]
export function completeSong(g){
  if(g.inventory[invitation])return false
  g.inventory[invitation]=1
  g.inventory[ticket]=(g.inventory[ticket]||0)+1
  g.post('Пианист куда-то пропал. Шофёр сказал «довезу до мажора», сел за рояль и довёз.')
  g.save()
  return true
}
