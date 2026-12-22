import { contains } from '../geo/index.js'
import { abs, sin, cos, clamp, min, max, sqrt, distance2, gap } from './math.js'

// Keep generation and retirement beyond the renderer's cut. At speed,
// leave enough road ahead to admit traffic before it reaches that cut.
export function makeView(life,player,initial) {
  const yaw=Number.isFinite(life.cameraYaw)?life.cameraYaw:player.yaw||0
  const road=life.carRange || [165,220,285][life.quality]
  const foot=life.peopleRange || [92,128,155][life.quality]
  const speed=abs(player.speed||0)
  return {
    x:player.x,z:player.z,sin:sin(yaw),cos:cos(yaw),road,foot,initial,
    roadEdge:road+38+min(47,speed*1.77),footEdge:foot+25+min(32,speed*1.49),
    speed, tests:8, world:life.world, current:life.time,
  }
}

export function ahead(view,q) {
  return view.sin*(q.x-view.x)-view.cos*(q.z-view.z)
}

function behindWall(view,q) {
  if(view.tests--<=0)return false
  const count=Math.ceil(gap(view,q)/4.2)
  const dx=(q.x-view.x)/count,dz=(q.z-view.z)/count
  const walls=view.world.layers?.buildings
  if(!walls)return false
  // Small fixtures, trees, water and open shelters are not opaque.
  // Leave clearance to both edges of the silhouette so that the
  // first movement step cannot reveal a car beside the corner.
  const norm=2.7/Math.hypot(dx,dz)
  for(let i=2;i<count-1;i++){
    const x=view.x+dx*i,z=view.z+dz*i
    for (const b of walls.at(x,z)){
      if (b.openShelter || !(b.h>4.5) || x<b.left || x>b.right || z<b.top || z>b.bottom)continue
      if(contains(x,z,b) && contains(x+dz*norm,z-dx*norm,b) && contains(x-dz*norm,z+dx*norm,b))return true
    }
  }
  return false
}

export function canEnter(view,q,person=false,margin=0) {
  if(!view||view.initial)return true
  const d=gap(q,view), limit=person?view.foot:view.road
  if (d>=limit+5) return true
  if (d<(person?24:48)+min(16,view.speed*.61)) return false
  // Include a margin on both sides for wide mobile cameras.
  if (ahead(view,q)<.145*d-8-margin) return true
  return behindWall(view,q)
}

export function retire(view,actor,person,expires) {
  const d2=distance2(view,actor)
  const edge=person?view.footEdge:view.roadEdge
  if (d2>(edge+28)**2) {
    // At the outer edge objects have been out of the picture for at
    // least one simulation refresh, even on a fast road.
    return true
  }
  const d=sqrt(d2), depth=ahead(view,actor)
  const visible=d<=(person?view.foot:view.road)+5 && depth>=.145*d-8
  if (visible || d<(person?27:51)) {
    actor.unseenSince=null
    return false
  }
  actor.unseenSince??=view.current
  const elapsed=view.current-actor.unseenSince
  if (expires && elapsed>2.7)return true
  if (depth>0)return d>edge+8 && elapsed>2.4
  const lag=clamp(7.5-view.speed*.23,2.1,7.5)
  return elapsed>lag && d>max(person?42:81,(person?view.foot:view.road)*.59)
}
