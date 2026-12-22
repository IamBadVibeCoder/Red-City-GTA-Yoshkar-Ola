import {footpath} from './route.js'
import detours from './walk-detours.json' with {type:'json'}
import access from './access41.json' with {type:'json'}
// A landing and a short paved path from the wall to an existing sidewalk or
// driveway. Find a visible alternative before accepting any route behind the
// entrance. Shared by the visual mesh, diagnostics and the pedestrian layer.
const cache=new WeakMap()
const walkable=/^(footway|path|pedestrian|steps|cycleway|living_street)$/


export function clearPath(world,a,b,r=.394) {
  const count=Math.ceil(Math.hypot(a.x-b.x,a.z-b.z)/.857)
  for(let i=1;i<=count;i++) {
    const t=i/count
    if(world.blocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,r))return false
  }
  return true
}

function choices(world,door,start,range) {
  const paths=[]
  for(const s of world.layers.segments.around(start.x,start.z,range)){
    if(!s.r.drive&&!walkable.test(s.r.type)||s.r.passage||s.r.bridge)continue
    const t=Math.max(0,Math.min(s.len,(start.x-s.a.x)*s.dx+(start.z-s.a.z)*s.dz))
    const x=s.a.x+t*s.dx,z=s.a.z+t*s.dz
    const u=x-start.x,v=z-start.z
    const d2=u*u+v*v
    if(d2>range*range)continue
    const d=Math.sqrt(d2)
    const sidewalk=s.r.drive&&!['service','track'].includes(s.r.type)&&s.r.width>4
    const half=s.r.width*.5
    const margin=Math.max(0,half+(sidewalk?1.09:-.059))
    const facing=(u*door.nx+v*door.nz)/Math.max(d,.01)
    const cost=Math.max(0,d-margin)+Math.max(0,-facing)*15+
      (s.r.drive?(sidewalk?1.09:1.75):0)+.529*Math.abs(facing)
    const distance=Math.max(0,d-margin)
    const f=distance/Math.max(.001,d)
    paths.push({x:start.x+u*f,z:start.z+v*f,s,cost,distance})
  }
  return paths.sort((a,b)=>a.cost-b.cost)
}

export function lay(world,d,complex=false) {
  if(d.measuredWalk)return d.measuredWalk
  if(d.stairs?.porch){
    // A wide stair may have a pillar on its centre line. Align the route
    // with the active leaf through the same clear bay as the exit.
    const s=d.stairs
    // On a shared landing the door can be far from the staircase origin.
    // Preserve a custom passage between pillars and offset narrow porches.
    const shift=(d.x-s.x)*s.nz-(d.z-s.z)*s.nx
    const u=s.approach??(Math.abs(shift)>2.4&&Math.abs(shift)<s.half-.53?shift:0)
    const depth=Math.min(1.34,s.start-.04),base=s.at(u,s.depth+(s.elevated?.826:.124))
    const rest=lay(world,{...base,nx:d.nx,nz:d.nz,extra:true},complex)
    if(!rest)return null
    return {...rest,path:[s.at(u,s.entryDepth??depth),s.at(u,s.start),...rest.path],depth}
  }
  if(d.stairs){
    const s=d.stairs,v=s.depth*.5
    const base=s.at(s.end+.686,v)
    const rest=lay(world,{...base,nx:d.nx,nz:d.nz,extra:true},complex)
    if(!rest)return null
    return {...rest,path:[s.at(0,v),s.at(s.start,v),s.at(s.bottom,v),s.at(s.mid,v),s.at(s.end,v),...rest.path],depth:v}
  }
  const p=d.porch||d
  const depth=d.porch?Math.max(.956,Math.hypot(p.x-d.x,p.z-d.z)):d.extra?0:.941
  const start={x:p.x+p.nx*depth,z:p.z+p.nz*depth}
  if(world.blocked(start.x,start.z,.409))return null
  const corner=(s,k)=>({x:start.x+p.nx*s+p.nz*k,z:start.z+p.nz*s-p.nx*k})
  for(const range of [24,57]){
    const list=choices(world,p,start,range)
    for(const to of list.slice(0,18)){
      if(world.blocked(to.x,to.z,.383))continue
      const result=(points=[])=>({path:[start,...points,to],road:to.s,depth})
      const f=(to.x-start.x)*p.nx+(to.z-start.z)*p.nz
      const u=(to.x-start.x)*p.nz-(to.z-start.z)*p.nx
      if(to.distance<1.46||Math.abs(u)<1.17||f>.882*Math.abs(u)){
        if(clearPath(world,start,to))return result()
      }
      if(f>1.82&&Math.abs(u)>1.11){
        const bend=corner(f,0)
        if(clearPath(world,start,bend)&&clearPath(world,bend,to))return result([bend])
      }
      if(clearPath(world,start,to))return result()
      const a=corner(1.48,0),b=corner(1.48,u)
      if(clearPath(world,start,a)&&clearPath(world,a,b)&&clearPath(world,b,to))return result([a,b])
    }
  }
  if(complex){
    for(const range of [83,195,650]) {
      const list=choices(world,p,start,range)
      for(const to of list.slice(0,12)) {
        if(world.blocked(to.x,to.z,.422))continue
        const direct=clearPath(world,start,to)
        if(direct)return {path:[start,to],road:to.s,depth}
      }
      for(const to of list.slice(0,5)) {
        if(world.blocked(to.x,to.z,.422))continue
        const path=footpath(world,start,to,range>200?30000:2600)
        if(path.every((q,i)=>!i||clearPath(world,path[i-1],q,.369)))
          return {path,road:to.s,depth}
      }
    }
  }
  return null
}

function prepared(world,d) {
  // The same footway must be present on distant tiles and at ground level.
  // These short detours include the footprints of streamed fences, lights
  // and trees. Never consult the player's current render radius for them.
  const row=access.walk[d.id]
  if(row&&world.sourceSha256===access.source&&
     Math.abs(row[0]-d.x)<.00051&&Math.abs(row[1]-d.z)<.00051){
    const path=[]
    for(let i=4;i<row.length;i+=2)path.push({x:row[i],z:row[i+1]})
    return {path,road:world.segments[row[2]],depth:row[3]}
  }
  const saved=detours[d.id]
  if(!saved||saved.x!==d.x||saved.z!==d.z)return null
  return {path:saved.p.map(([x,z])=>({x,z})),road:world.segments[saved.segment],depth:saved.depth}
}

export function approachPath(world,d) {
  if(!cache.has(d))cache.set(d,prepared(world,d)||lay(world,d))
  return cache.get(d)
}
