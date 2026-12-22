import { throughTrain, throughCar, scenery } from '../ballistics.js'
import { abs, angle, max, min, distance2, yawTo, clear } from './math.js'

// The borrowed flag outlives the player's seat. A recovered patrol
// vehicle keeps its appearance but has no radio operator or crew.
export const inService=p=>p?.police&&!p.driven&&!p.owned&&!p.borrowed
export const active=p=>inService(p)&&p.hp>0&&p.gesture!=='down'&&!p.uncrewed

export function eyeHeight(p){
  if(p.rail?.mode==='driver'){
    const c=p.rail.coach
    return (c.ground||0)+2.822*Math.cos(c.pitch||0)+9.338*Math.sin(c.pitch||0)
  }
  if(p.boat?.tour)return (p.ground??-3.2)+1.265
  if(p.swimming)return (p.ground??-4.55)+1.55+(p.y||0)
  const c=p.car||p.passenger||(p.route||p.siren?p:null)
  if(c)return (c.ground??p.ground??0)+(c.transit?1.83:c.variant===2?1.59:c.model==='cross'?1.39:1.215)
  return (p.ground||0)+1.55-(p.crouch||0)*.53+(p.y||0)
}

// Use real elevation and separate visibility from walkability. Water
// stops an officer on foot, but it does not hide someone on a bridge.
// Null denotes a clear ray. A blocking vehicle can absorb a gunshot.
export function obstruction(life,from,to,fromY=eyeHeight(from),toY=eyeHeight(to)){
  const a={x:from.x,y:fromY,z:from.z}
  const dx=to.x-a.x,dy=toY-a.y,dz=to.z-a.z
  const d=Math.hypot(dx,dy,dz)
  if(d<.08)return null
  const v={x:dx/d,y:dy/d,z:dz/d}
  const cab=to.rail?.mode==='driver'&&Math.abs(toY-eyeHeight(to))<.1?to.rail.coach:null
  let length=throughTrain(life,a,v,d,cab),car=null
  for(const c of life.cars){
    if(c===from||c===to||c===from.car||c===to.car||c===to.passenger||
       abs(c.x-a.x)>length+6.6||abs(c.z-a.z)>length+6.6)continue
    const l=throughCar(a,v,c,length)
    if(l<length){length=l;car=c}
  }
  const w=life.world
  if(w.solid&&scenery(w,a,v,length)<length)return {wall:true}
  // Integration tests and small sandboxes may supply a custom obstacle
  // function without a three-dimensional representation.
  if((!w.solid||Object.hasOwn(w,'blocked'))&&!clear(w,from,to))return {wall:true}
  if(length===d)return null
  return car?{x:a.x+length*v.x,y:a.y+length*v.y,z:a.z+length*v.z,car}:{wall:true}
}

export function sightRange(life,observer,player){
  const recognition=observer.siren&&player?.car?min(118,81+life.wanted*7.4):0
  return max(recognition,observer.range||43)*(1-.15*(life.rain||0))
}

export function sees(life,observer,player){
  if(player.hidden||!active(observer))return false
  const d=distance2(player,observer)
  const range=sightRange(life,observer,player)
  if(d>range*range)return false
  if(d>7**2&&abs(angle(yawTo(observer,player)-observer.yaw))>(observer.fov||1.8)*.5)return false
  return !obstruction(life,observer,player)
}

export function inReach(life,officer,player){
  const y=officer.ground||0,h=player.car?.ground??player.ground??0
  if(abs(y-h)>.75||player.hidden||player.swimming||player.boat||player.rail)return false
  return !obstruction(life,officer,player,y+.74,h+.74)
}
