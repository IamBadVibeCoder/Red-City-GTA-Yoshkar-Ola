import {playPad} from './courts42.js'
import {missingWalk} from './street-marks.js'
import {contains} from './index.js'
import {onDrivingPad} from './training.js'

// Relative sink of a road tyre on each ground material. The drawn road
// overrides the parcel underneath it, including tracks through farmland.
const softness={paved:0,gravel:.245,earth:.44,grass:.79,field:1,sand:1.13}
function material(r){
  if(r.bridge||r.passage)return 'paved'
  switch(r.surface){
    case 'sand':return 'sand'
    case 'gravel':case 'fine_gravel':case 'compacted':return 'gravel'
    case 'dirt':case 'earth':case 'ground':case 'unpaved':return 'earth'
    default:return 'paved'
  }
}

function roadAt(w,x,z){
  const grid=w.layers?.segments
  if(!grid?.around){
    // Isolated simulations with a road query but no segment index.
    const hit=w.nearest(x,z,14)
    return hit&&hit.d<=hit.s.r.width*.5+1.6?material(hit.s.r):null
  }
  // Match road strips and their paved verges. At a T-junction the
  // nearest centre line can be a narrow dirt track over the main road.
  let lane=null,path=null
  for(const s of grid.around(x,z,1.8)){
    const r=s.r,ax=x-s.a.x,az=z-s.a.z
    const t=Math.max(0,Math.min(s.len,s.dx*ax+s.dz*az))
    const margin=r.drive&&r.type!=='service'&&r.type!=='track'&&r.width>4?(missingWalk(w,r,az*s.dx-ax*s.dz)?0:1.73):.46
    if((ax-t*s.dx)**2+(az-t*s.dz)**2>(r.width*.5+margin)**2)continue
    const kind=material(r)
    if(r.drive){
      if(kind==='paved')return kind
      if(!lane||softness[kind]<softness[lane])lane=kind
    }else if(!path||softness[kind]<softness[path])path=kind
  }
  return lane||path
}

export function tyreSurface(w,x,z){
  if(!w.nearest||onDrivingPad(w,x,z)||w.bluesPaving?.(x,z))return 'paved'
  const lane=roadAt(w,x,z)
  if(lane==='paved')return lane
  const apron=w.courtSurface?.(x,z)
  if(apron)return apron==='grit'?'gravel':'paved'
  if(lane)return lane
  if(w.onTurnPad?.(x,z)||w.parkingLane?.(x,z)||w.retailWalk?.(x,z))return 'paved'
  const pad=playPad(w,x,z)
  if(pad)return pad.style===1?'sand':pad.style===2?'gravel':'paved'
  let surface='field'
  for(const a of w.layers?.areas?.at(x,z)||[]){
    if(x<a.left||z<a.top||x>a.right||z>a.bottom||!contains(x,z,a))continue
    switch(a.type){
      case 'parking':case 'square':case 'industrial':return 'paved'
      case 'grass':case 'park':case 'pitch':case 'playground':surface='grass';break
      case 'sand':surface='sand';break
    }
  }
  return surface
}

// Cache by travelled distance, not time. A fast car crossing a narrow
// track cannot skip it, and standing at a light costs no spatial queries.
// The contact patch transitions over a fraction of a car length to avoid
// a discontinuity in braking and steering when only one axle is on soil.
export function tyreLoad(world,c,dt){
  const distance2=(c.x-c.soilX)**2+(c.z-c.soilZ)**2
  if(c.soilX===undefined||distance2>=1){
    c.soilX=c.x;c.soilZ=c.z
    c.surface=tyreSurface(world,c.x,c.z)
    // A recall, a new owner or a training reset can move the same car
    // many metres in a single frame. Discard its former ground contact.
    if(distance2>16)c.sink=softness[c.surface]
  }
  const target=softness[c.surface]
  const last=c.sink??target
  c.sink=Math.abs(target-last)<.003?target:last+(target-last)*(1-Math.exp(-dt*10))
  c.rough=c.sink>.06
  return c.sink
}
