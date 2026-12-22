import {wheelPass,wheelTicket,wheelSeat} from './geo/wheel.js'
import {dist} from './geo/index.js'

export function atWheel(p){return dist(p,wheelTicket)<wheelTicket.radius}
export function boardWheel(game){
  const p=game.player
  if(p.wheelPass||game.room||p.car||p.scooter||p.passenger||p.ragdoll||!atWheel(p))return false
  if(game.life.wanted||game.life.pending||game.enemies.length||game.chase||game.remaining>0||game.searching)
    return game.hint('Сейчас очередь закрыта. Вернитесь после срочного дела.')
  if(game.money<wheelTicket.price)return game.hint('Билет стоит '+wheelTicket.price+' ₽')
  game.money-=wheelTicket.price
  p.wheelPass=wheelPass(game.t)
  game.photo=game.lockAim=game.cover=game.aiming=false
  game.reloadUntil=game.weapon=0
  Object.assign(p,{speed:0,y:0,vy:0,swing:null,focus:false})
  game.sound.fx('cash')
  game.input?.clear()
  rideWheel(game)
  game.save()
  return true
}
export function restoreWheel(game,saved){
  const p=game.player
  if(!saved||!atWheel(p)||p.car||p.passenger||p.scooter||game.dialogue||game.chase)return
  const {elapsed,heading,pitch}=saved
  if(!Number.isFinite(elapsed)||elapsed< -4||elapsed>=wheelTicket.duration)return
  // Rebase the phase on cabin 1, so a save cannot inject an arbitrarily
  // large clock, or accidentally restore the avatar in mid-air on foot.
  game.t=4+elapsed
  p.wheelPass=wheelPass(4)
  rideWheel(game)
  if(Number.isFinite(heading))game.cameraYaw=heading
  if(Number.isFinite(pitch))game.pitch=pitch
}
export function exitWheel(game){
  const p=game.player
  if(!p.wheelPass)return
  game.photo=false
  game.cameraYaw=p.yaw=1.784
  game.pitch=.095
  Object.assign(p,{x:wheelTicket.x,z:wheelTicket.z,hidden:false,wheelPass:null,ground:0,y:0,vy:0,speed:0})
  game.sound.fx('enter')
  game.input?.clear()
  game.plan()
  game.save()
}
export function rideWheel(game){
  const p=game.player,pass=p.wheelPass
  if(game.t>=pass.end)return exitWheel(game)
  if(game.t<pass.start)return
  const pos=wheelSeat(pass,game.t)
  if(!pass.aboard){
    pass.aboard=true
    game.sound.fx('beep')
    game.cameraYaw=pos.yaw
    game.pitch=.119
  }
  Object.assign(p,{x:pos.x,z:pos.z,ground:pos.y,yaw:game.cameraYaw,hidden:true})
}
