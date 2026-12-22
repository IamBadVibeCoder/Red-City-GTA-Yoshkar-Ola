import {throughPerson} from './ballistics.js'

// Both police and mission actors use the same splintering street furniture
// as the player. A car already in the line of fire limits the trace.
export function shotBarrier(fixtures,from,to,sourceY,targetY,power,cover){
  if(!fixtures?.trace)return null
  const a={x:from.x,y:sourceY,z:from.z}
  const dx=to.x-a.x,dy=targetY-a.y,dz=to.z-a.z
  const d=Math.hypot(dx,dy,dz)
  if(d<.1)return null
  const limit=cover?Math.min(d,Math.hypot(cover.x-a.x,cover.y-a.y,cover.z-a.z)):d
  const v={x:dx/d,y:dy/d,z:dz/d}
  const hit=fixtures.trace(a,v,limit)
  if(!hit||hit.d>=limit)return null
  fixtures.damage(hit.o,power,v,null,from)
  return {x:a.x+hit.d*v.x,y:a.y+hit.d*v.y,z:a.z+hit.d*v.z,fixture:hit.o}
}

export function inTheWay(g,n,origin,dir,d){
  for(const group of [g.enemies,g.life.people]){
    for(const a of group){
      if(a===n||a===g.player||Math.abs(a.x-origin.x)>d+.4||Math.abs(a.z-origin.z)>d+.4)continue
      if(throughPerson(origin,dir,a,d)<d)return a
    }
  }
}
