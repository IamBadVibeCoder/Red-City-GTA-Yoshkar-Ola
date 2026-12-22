import {dist} from './geo/index.js'
import {makeRoom,venue} from './venue-loader.js'
import {forecast} from './weather.js'

const now=g=>g.day*1440+g.minutes
const paid=g=>g.stays.get(g.till)
export const leftInRoom=g=>Math.max(0,(paid(g)?.until||0)-now(g))
export const restLimit=g=>Math.min(12,Math.ceil(leftInRoom(g)/60))
export const restLength=(g,hours)=>Math.min(hours*60,leftInRoom(g))
export const strength=(hp,length)=>Math.min(100,hp+Math.floor(length*.25))

export function advanceTime(g,length){
  const next=g.minutes+length
  if(next>=1440)g.day+=Math.floor(next/1440)
  g.minutes=next%1440
  g.weather=forecast(g.minutes,g.day)
}
export function staysSaved(g){
  return Array.from(g.stays.values()).filter(s=>s.until>now(g)).map(s=>({...s}))
}
export function readStays(g,data){
  g.day=Number.isSafeInteger(data.day)&&data.day>=0?data.day:0
  g.stays=new Map()
  g.reception=null
  if(!Array.isArray(data.stays))return
  for(const s of data.stays){
    if(typeof s?.id!=='string'||!Number.isFinite(s.until)||s.until<=now(g)||s.until-now(g)>1440)continue
    g.stays.set(s.id,{id:s.id,until:s.until,taken:!!s.taken})
  }
}
function blocked(g){
  if(g.life.pending||g.life.wanted)return 'Сначала сбросьте розыск'
  if(g.remaining||g.chase?.active)return 'Сперва закончите срочное задание'
  if(g.passengers)return 'Пассажиры ждут у машины'
}
export function checkIn(g){
  if(!g.room||g.reception||g.raid||g.show)return
  const stop=blocked(g)
  if(stop)return g.hint(stop)
  const offer=venue(g.tenant)
  if(offer.category!=='hotel')return
  const charge=leftInRoom(g)>0?0:offer.price
  if(charge>g.money)return g.hint('Не хватает денег')
  const room=makeRoom(g.room.door,{...g.tenant,stay:true})
  if(!room.suite){
    room.dispose()
    return g.hint('Свободных номеров нет')
  }
  if(charge){
    g.money-=charge
    g.stays.set(g.till,{id:g.till,until:now(g)+1440,taken:false})
  }
  if(paid(g).taken)room.suite.pickup?.take()
  const p=g.player
  g.reception={room:g.room,position:{x:p.x,z:p.z,yaw:p.yaw,ground:p.ground}}
  g.room=room
  Object.assign(p,room.start,{speed:0,ground:0,y:0,vy:0})
  g.cameraYaw=p.yaw;g.pitch=.091;g.subtitle=null
  g.sound.stopVoice();g.sound.fx(charge?'cash':'enter')
  g.hint(room.suite.label+(charge?' · −'+charge+' ₽ за сутки':' · Оплачено'))
  g.save()
  return true
}
export function backToDesk(g){
  const {room,position}=g.reception
  g.room.dispose()
  g.room=room
  g.reception=null
  Object.assign(g.player,position,{yaw:position.yaw+Math.PI,speed:0,y:0,vy:0})
  g.cameraYaw=g.player.yaw;g.pitch=.104
  g.sound.fx('enter')
  g.save()
}
export function suitePrompt(g){
  const {player:p,room}=g
  const {bed,pickup}=room.suite
  const exit=dist(p,room.exit),pillow=dist(p,bed),water=pickup&&!paid(g)?.taken?dist(p,pickup):Infinity
  if(water<1.17&&water<Math.min(pillow,exit))return ['Взять · '+pickup.item,'water']
  if(exit<1.32&&exit<pillow)return ['Вернуться в холл','exit']
  if(pillow<1.28)return ['Поставить будильник','rest']
  return null
}
export function takeWater(g){
  const ticket=paid(g)
  if(!ticket||ticket.taken||!g.room?.suite||suitePrompt(g)?.[1]!=='water')return
  const pickup=g.room.suite.pickup
  ticket.taken=true
  pickup.take()
  g.inventory[pickup.item]=(g.inventory[pickup.item]||0)+1
  g.sound.fx('click')
  g.hint(pickup.item+' · В рюкзаке')
  g.save()
}
export function rest(g,hours){
  if(!g.room?.suite||suitePrompt(g)?.[1]!=='rest'||!Number.isInteger(hours)||hours<1||hours>restLimit(g))return false
  const reason=blocked(g)
  if(reason){g.hint(reason);return false}
  const dt=restLength(g,hours)
  advanceTime(g,dt)
  g.life.minutes=g.minutes
  g.player.hp=strength(g.player.hp,dt)
  g.sound.fx('beep')
  if(leftInRoom(g)<.00001){
    backToDesk(g)
    g.hint('Время выезда · Ключ на стойке')
  }else{
    g.hint('Вы отдохнули · Здоровье '+Math.round(g.player.hp))
    g.save()
  }
  return true
}

// A nested hotel in a shopping complex can reopen from its lobby using
// the same paid ticket. Standalone hotels also restore the floor and bed.
export function suiteSnapshot(g){
  if(g.lobby||!g.room?.suite)return null
  const p=g.player
  return {door:g.door.id,name:g.tenant.name,x:p.x,z:p.z,yaw:p.yaw,view:g.cameraYaw,pitch:g.pitch}
}
export function resumeSuite(g,s){
  if(!s||!Number.isInteger(s.door)||g.player.car||g.player.terrace||g.player.wheelPass||
    g.dialogue||g.enemies.length||blocked(g)||!g.stays.size)return
  const d=g.world.doors[s.door],t=d?.tenants.find(t=>t.name===s.name)
  if(!t||dist(g.player,d)>12||venue(t).category!=='hotel')return
  const id=Number.isFinite(t.x+t.z)?[t.x,t.z,t.name].join('|'):String(d.retailEntry?.door?.id??d.id)
  if(!g.stays.has(id))return
  g.graphics?.terrain.update(g.player,g.t,g.weather.wet,true)
  g.graphics?.landmarks?.update(g.player,g.minutes,g.t,g.day)
  g.enter(d,t)
  Object.assign(g.player,g.room.counter)
  if(!checkIn(g))return
  if(Number.isFinite(s.x+s.z+s.yaw+s.view+s.pitch)&&!g.room.blocked(s.x,s.z,.33)){
    Object.assign(g.player,{x:s.x,z:s.z,yaw:s.yaw})
    g.cameraYaw=s.view;g.pitch=s.pitch
  }
}
