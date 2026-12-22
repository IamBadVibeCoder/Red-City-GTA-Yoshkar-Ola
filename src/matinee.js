// The ticket is keyed by venue and show. Existing saves at d2166 retain
// their original pass spelling. Leaving early preserves this one admission.
const ticket=screen=>screen?.pass||'Кинокомпас · Утренняя смена'
export const moviePrice=g=>g.inventory[ticket(g.room?.screen)]?0:340
export function matinee(g){
  const screen=g.room?.screen
  if(!screen||g.cinema)return
  if(g.life.pending||g.life.wanted)return g.hint('Сначала избавьтесь от розыска')
  if(g.chase||g.remaining>0||g.passengers)return g.hint('Сначала закончите поездку')
  const price=moviePrice(g)
  if(g.money<price)return g.hint('Не хватает денег')
  g.money-=price
  g.inventory[ticket(screen)]=1
  const p=g.player
  g.cinema={before:{...p},pitch:g.pitch,yaw:g.cameraYaw,screen}
  g.subtitle=null
  g.input?.release()
  g.sound.stopVoice()
  g.sound.fx(price?'cash':'enter')
  Object.assign(p,screen.seat,{y:0,vy:0,glance:0,headPitch:-.117,speed:0,crouch:0})
  screen.play()
  g.save()
}
export function exitCinema(g){
  const c=g.cinema
  if(!c)return
  const complete=c.screen.remaining<.0001
  c.screen.stop()
  g.cinema=null
  Object.assign(g.player,{seated:0,glance:0,headPitch:0},c.before)
  g.pitch=c.pitch
  g.cameraYaw=c.yaw
  g.input?.clear()
  if(complete){
    delete g.inventory[ticket(c.screen)]
    g.player.hp=Math.min(100,g.player.hp+12)
    g.hint('«'+c.screen.title+'» · Конец сеанса')
  }else g.hint('Можно досмотреть по тому же билету')
  g.save()
}
export function tickCinema(g,dt){
  const {screen}=g.cinema
  g.room.update(dt,g.player,g.minutes)
  if(screen.remaining<.0001)exitCinema(g)
}
export function movieLens(g,cam){
  const s=g.cinema.screen
  cam.position.copy(s.camera)
  cam.lookAt(s.target.x,s.target.y,s.target.z)
  const vertical=Math.tan(s.fov*Math.PI/360)
  cam.fov=360/Math.PI*Math.atan(vertical*Math.max(1,1.94/cam.aspect))
}
