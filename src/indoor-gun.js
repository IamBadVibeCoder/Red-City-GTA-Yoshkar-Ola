import {isGun,weapons} from './activities.js'
import {alarmShot,hurt,panicVisitors} from './indoor-fight.js'
import {personInSight} from './indoor-sight.js'
import {dist} from './geo/index.js'
import {sightCase,startRaid} from './raid.js'

// Both an aimed demand and a shot use the same local ray. Never run the
// street ballistics against coordinates relative to the inside of a building.
export function indoorShot(g){
  const {room:r,player:p,weapon:id,t}=g
  if(!isGun(id)||g.reloadUntil>t||g.nextShot>t||p.caseReach||!g.raid&&!g.canAimInside)return
  if(!g.clip[id]){g.reload();return}
  const target=personInSight(g)
  const glass=!g.emptyTill&&sightCase(g)
  const display=glass&&(!target||dist(p,glass)<target.d-.25)
  if(display&&!g.raid)startRaid(g,g.till,r.shop,null,true)
  const a=g.raid
  if(a&&!a.fired){
    a.fired=true
    a.wanted++
    g.life.report('shot',g.life.alarm?.site||g.outside,a.wanted,true)
  }
  g.clip[id]--
  g.nextShot=t+weapons[id].delay
  p.yaw=g.cameraYaw
  p.trigger=.134
  g.sound.fx('shot'+id)
  panicVisitors(g)
  if(g.net)g.net.attack(!display&&target?.n.remote?target.n:null,id)
  if(display){
    g.effects.push({at:{x:glass.x,y:1.16,z:glass.z},shooter:p,when:t,impact:true})
    if(glass.shatter(p))g.sound.fx('glass')
    g.hitUntil=t+.21
  }else if(target){
    const {n,y,yaw}=target
    p.yaw=yaw
    g.effects.push({at:{x:n.x,y,z:n.z},shooter:p,when:t})
    n.hitReaction=.23
    if(!n.remote)hurt(g,n,weapons[id].damage,id)
    g.hitUntil=t+.24
  }else{
    alarmShot(g)
    // Stop a missed tracer at the first fixture or wall, not outdoors.
    const dx=Math.sin(p.yaw),dz=-Math.cos(p.yaw)
    let d=.18
    while(d<16&&!r.blocked(p.x+dx*d,p.z+dz*d,.025,p.ground||0))d+=.12
    g.effects.push({at:{x:p.x+dx*d,y:(p.ground||0)+1.45,z:p.z+dz*d},shooter:p,when:t,impact:true})
  }
}
