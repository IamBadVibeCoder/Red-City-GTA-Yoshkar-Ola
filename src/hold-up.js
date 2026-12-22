import {clamp} from './render/mesh.js'
import {isGun} from './activities.js'
import {venue} from './indoors/venues.js'
import {startRaid,unattended} from './raid.js'
import {personInSight} from './indoor-sight.js'
import {watchThreat} from './indoor-response.js'

export function armedRoom(g){
  const r=g.room
  return !!(r?.clerk&&!g.raid&&!r.home&&!r.suite&&(!r.alarm||r.brawl)&&!g.show&&!g.cinema&&
    !g.dialogue&&!g.photo&&!g.player.ragdoll&&!g.life?.yielding&&r.shop?.loot)
}

export {screened} from './indoor-sight.js'

export function sightPerson(g,assist=false){
  if(!(armedRoom(g)||g.raid&&g.room?.responders?.length)||!g.weapon||!assist&&!g.aiming)return
  return personInSight(g,assist)
}
export function readyAim(g){
  if(!(g.mobile&&g.lockAim&&g.settings.aim))return
  const target=sightPerson(g,true)
  if(!target)return
  g.cameraYaw=target.yaw;g.pitch=clamp(target.pitch,-.2,.65)
  g.player.yaw=g.cameraYaw
}
// Staff and guards must react to the same person the player sees under
// the reticle, even before a demand is made.
export function warnStaff(g,dt){
  const r=g.room,n=r.clerk
  if(!n||r.alarm||r.brawl||r.home||r.suite||unattended(r))return
  const target=g.aiming&&isGun(g.weapon)&&sightPerson(g)?.n
  const aimed=target===n
  if((aimed||target&&r.guards?.length)&&n.speaking&&g.subtitle?.end===n.speaksUntil){
    n.speaking=false
    g.subtitle=null
    g.sound.stopVoice?.()
  }
  if(r.guards?.length)watchThreat(g,target,dt)
  if(!aimed&&!r.intimidated)return
  r.intimidated=clamp((r.intimidated||0)+dt*(aimed?2.45:-1.64),0,1)
  n.handsUp=clamp((r.intimidated-.21)/.79,0,1)
}

export function demand(g){
  const target=sightPerson(g)
  if(!target)return
  if(target.n.police||g.room.responders?.includes(target.n)||unattended(g.room)||g.raid)return
  if(!g.room.brawl&&(g.life.wanted||g.life.pending))return g.hint('Сначала уйдите от погони')
  if(g.emptyTill)return g.hint('Касса уже пуста')
  if(g.reloadUntil>g.t)return g.hint('Закончите перезарядку')
  startRaid(g,g.till,venue(g.tenant),target.n)
}
