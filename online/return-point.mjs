const radius=.46,reach=20

// Check every carriageway at junctions. The closest centreline can be a
// narrow service lane beside a much wider avenue.
function inLane(s,x,z){
  const u=x-s.a.x,v=z-s.a.z
  const t=Math.max(0,Math.min(s.len,u*s.dx+v*s.dz))
  return (u-s.dx*t)**2+(v-s.dz*t)**2<(s.r.width*.5+.57)**2
}

export function returnPoint(world,anchor,occupied){
  if(!anchor)return null
  const {x,z,yaw=0}=anchor,{left,right,top,bottom}=world.extent
  if(![x,z,yaw].every(Number.isFinite)||Math.abs(yaw)>1e8||
     x<left||x>right||z<top||z>bottom)return null
  // The segment index already includes the road half-width. Reuse one
  // neighbourhood query for all probes, even if the whole bank is occupied.
  const roads=world.near?.(x,z,reach+1,'segments').filter(s=>s.r.drive)||[]
  function free(a,b){
    if(a<=left+radius||a>=right-radius||b<=top+radius||b>=bottom-radius||
      (a-x)**2+(b-z)**2>reach**2||roads.some(s=>inLane(s,a,b))||
      world.onTurnPad?.(a,b,radius)||world.rail?.(a,b,radius)||
      world.blocked(a,b,radius)||world.wet(a,b,radius)||occupied(a,b))return null
    // The client first resolves a street-level save and then samples the floor.
    const floor=world.floor(a,b)
    if(!Number.isFinite(floor)||floor&&world.blocked(a,b,radius,floor)||
      world.clearance?.(a,b,radius,floor)<floor+1.85)return null
    return {x:a,z:b,yaw}
  }
  const exact=free(x,z)
  if(exact)return exact
  // Saved anchors are in whole metres. Check adjusted points at that same
  // precision so repeated reconnects don't drift back into a carriageway.
  for(const s of roads){
    if(!inLane(s,x,z))continue
    const side=(z-s.a.z)*s.dx-(x-s.a.x)*s.dz
    const verge=(side<0?-1:1)*(s.r.width*.5+1.35)
    for(const offset of [verge,-verge]){
      for(const along of [0,2,-2]){
        const q=free(Math.round(x+s.dx*along-s.dz*(offset-side)),
          Math.round(z+s.dz*along+s.dx*(offset-side)))
        if(q)return q
      }
    }
    break
  }
  // Short, deterministic search for a pavement, courtyard gap or shore.
  // Avoid World.safe's wide fallback, especially in open water.
  for(const d of [1,2,3,5,7,10,14,19]){
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6
      const q=free(Math.round(x+d*Math.cos(a)),Math.round(z+d*Math.sin(a)))
      if(q)return q
    }
  }
  return null
}
