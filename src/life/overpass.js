import { abs, clamp, distance2, gap, max, min } from './math.js'

// The station stairs fold back over themselves. Elevation is part of the
// route state: nearest in plan alone can select the opposite flight.
function locate(world,p,knownHeight=true) {
  const span=world.sites?.overpass
  if(!span || !world.ramp(p.x,p.z))return null
  let best=Infinity,part=null
  for(let i=0;i<span.flights.length;i++){
    const s=span.flights[i]
    const x=p.x-s.a.x,z=p.z-s.a.z
    const t=clamp(x*s.dx+z*s.dz,0,s.len)
    const h=s.a.y+(s.b.y-s.a.y)*clamp((t-1.583)/(s.len-3.166),0,1)
    const dy=knownHeight?abs((p.ground||0)-h):0
    const score=(x-t*s.dx)**2+(z-t*s.dz)**2+dy*dy
    if(score<best){
      best=score
      part={i,t,h,s}
    }
  }
  return best<3.36?part:null
}

export function deckHeight(world,segment,t,p){
  if(segment.r.shortSpan||segment.r.viaduct||segment.r.riverWalk||segment.r.railFlight)return world.walkSpan(p.x,p.z,9)
  if(segment.r.spanApproach||segment.r.river&&!segment.r.drive)return world.walkSpan(p.x,p.z)
  if(!segment.r.walkbridge||!world.sites?.overpass)return world.floor?.(p.x,p.z,0)||0
  const flights=world.sites.overpass.flights
  const s=flights.find(l=>(distance2(l.a,segment.a)<.1&&distance2(l.b,segment.b)<.1)||
    (distance2(l.a,segment.b)<.1&&distance2(l.b,segment.a)<.1))
  const height=s?s.a.y+(s.b.y-s.a.y)*(distance2(segment.a,s.a)<.1?t/s.len:1-t/s.len):
    locate(world,p,false)?.h||0
  return world.floor(p.x,p.z,height)
}

export function stationAim(world,p,goal) {
  const line=world.sites?.overpass?.line
  if(!line||!p.ground&&!goal.ground)return goal
  const current=locate(world,p),target=locate(world,goal)
  if(!current&&!target)return goal
  const end=q=>gap(q,line[0])<gap(q,line.at(-1))?0:line.length-1
  if(!current)return line[end(p)]
  const from=current.i+current.t/current.s.len
  const dest=target?target.i+target.t/target.s.len:end(goal)
  if(Math.abs(dest-from)<.15)return goal
  if(dest>from){
    const i=current.i+1+(current.s.len-current.t<.45?1:0)
    return i>dest?goal:line[min(i,line.length-1)]
  }
  const i=current.i-(current.t<.45?1:0)
  return i<dest?goal:line[max(0,i)]
}
