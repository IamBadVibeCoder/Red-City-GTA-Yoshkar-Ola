import {aimPreview} from './combat.js'

// Keep the centre fixed while tracking the actual contact point. These
// can be far apart if the player's hands are behind a nearby obstacle.
export function updateSights(ui,g,dot,impact){
  const p=g.player,id=g.weapon
  const active=!dot.hidden&&id&&!g.room&&!g.dialogue&&!g.cinema&&!p.car&&!p.passenger&&
    !p.ragdoll&&!p.ride?.hero&&!p.swimming&&!p.boat&&!g.photo&&!ui.editing
  const aiming=active&&(g.aiming||g.cover||g.enemies.length||g.life.wanted)
  dot.classList.toggle('aim',!!aiming)
  const hit=g.hitUntil>g.t
  dot.classList.toggle('hit',hit)
  if(!aiming){
    impact.hidden=true
    ui.shotView=null
    dot.classList.remove('screened','threat','bystander')
    return
  }
  const fov=g.graphics.camera.fov
  const open=id===2?.054*innerHeight/(2*Math.tan(fov*Math.PI/360))*(g.aiming?.77:1):
    (g.aiming?5.4:8.1)+(p.speed||0)*.62
  const r=Math.max(5,Math.min(innerHeight*.073,open))+8*(p.trigger||0)/.134
  dot.style.setProperty('--sight-gap',Math.round(r)+'px')
  if(!ui.shotView||ui.shotView.id!==id||g.t<ui.shotView.t||g.t-ui.shotView.t>.06||
    Math.abs(ui.shotView.turn-g.cameraYaw)+Math.abs(ui.shotView.tilt-g.pitch)>.039){
    ui.shotView={id,t:g.t,turn:g.cameraYaw,tilt:g.pitch,result:aimPreview(g)}
  }
  const mark=ui.shotView.result
  const blocked=mark?.type==='blocked'
  dot.classList.toggle('screened',blocked)
  dot.classList.toggle('threat',mark?.type==='enemy')
  dot.classList.toggle('bystander',mark?.type==='bystander')
  const point=mark&&g.graphics.project(mark.at)
  impact.hidden=!point?.visible||(mark.type==='enemy'&&Math.hypot(point.x-innerWidth/2,point.y-innerHeight/2)<r+6)
  if(!impact.hidden){
    impact.className=mark.type
    impact.style.left=Math.round(point.x)+'px'
    impact.style.top=Math.round(point.y)+'px'
  }
}
