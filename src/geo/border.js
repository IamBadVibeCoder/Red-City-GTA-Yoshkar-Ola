import border from './border-data.json' with {type:'json'}

// Keep the original rectangle as the usual collision shortcut. The actual
// polygon includes two road returns and stopping room at cut road ends.
// Never broaden the whole map to the bounding box of these narrow tabs.
export function prepareBorder(w,box){
  if(w.sourceSha256!==border.source)return
  w.borderCore=box(w.bounds)
  w.bounds=border.bounds.slice()
  w.areaKm2=border.areaKm2
  for(const a of border.areas)w.areas.push({...a,p:a.p.slice()})
}

function distanceToSegment(x,z,a,b,c,d){
  return Math.hypot(x-Math.min(Math.max(x,Math.min(a,c)),Math.max(a,c)),
    z-Math.min(Math.max(z,Math.min(b,d)),Math.max(b,d)))
}

// A sheet can continue into several other sheets. A shared edge is
// traversable, even for wheels straddling a seam outside the original city.
// The outline is rectilinear, so clamping to each edge is exact.
export function inExtension(e,x,z,r){
  let inside=x>=e.left&&x<=e.right&&z>=e.top&&z<=e.bottom
  for(const [a,b,c,d] of e.rects||border.rects){
    if(x<a||x>c||z<b||z>d)continue
    if(x>a+r&&x<c-r&&z>b+r&&z<d-r)return true
    inside=true
  }
  if(!inside)return false
  const p=e.outline||border.bounds
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    if(distanceToSegment(x,z,p[j],p[j+1],p[i],p[i+1])<=r)return false
  }
  return true
}

export function nearestExtension(e,x,z,pad){
  let nearest,dist=Infinity
  function test(l,t,r,b){
    if(r-l<=2*pad||b-t<=2*pad)return
    const u=Math.max(l+pad,Math.min(x,r-pad)),v=Math.max(t+pad,Math.min(z,b-pad))
    const d=(u-x)**2+(v-z)**2
    if(d<dist){dist=d;nearest={x:u,z:v}}
  }
  test(e.left,e.top,e.right,e.bottom)
  for(const rect of e.rects||border.rects)test(...rect)
  return nearest
}

export function borderIndex(w,vertex){
  if(!w.borderCore)return
  const exits=w.sites.exits=[]
  function mark(s,sign){
    const n=sign>0?s.b:s.a
    n.exit=true
    s.exit=sign
    exits.push({x:n.x,z:n.z,s,sign})
  }
  for(const [i,sign] of border.exits)mark(w.segments[i],sign)
  // MTB and cross-country ski trails. Keep the actual traces available
  // to cyclists and on foot, without car directions or spawning traffic.
  for(const i of [32958,32972,45086]){
    const r=w.segments[i].r
    r.drive=false
    r.trail=true
  }
  // The mapped one-way gates lead into a private parking aisle and
  // training area respectively. Back out via the last stretch, never
  // connect them through the neighbouring wall or turn traffic around.
  for(const i of [6327,6328,78111,21993]){
    const s=w.segments[i]
    s.r={...s.r,retreat:true}
  }
  const lane=w.segments[78111]
  const gate={x:lane.a.x,z:lane.a.z,angle:Math.atan2(lane.dx,-lane.dz)}
  lane.barrier=w.segments[6328].barrier=w.sites.kokshayGate=gate
  // Preserve all old road, node and segment indices (including the new
  // paths at the water tower). Join on the common decimetre grid.
  for(const raw of border.roads){
    const r={...raw,p:raw.p.slice(),drive:raw.drive??true}
    // At the last connector only one turn has an exit in the playable
    // polygon. Traffic on the reverse turn would need the off-map pair.
    if(r.osm===114969816){r.mappedTwoWay=true;r.oneway=true}
    w.roads.push(r)
    const freight=r.type.startsWith('trunk')?3:r.type.startsWith('primary')?2:0
    let a=vertex(r.p[0],r.p[1])
    for(let i=2;i<r.p.length;i+=2){
      const b=vertex(r.p[i],r.p[i+1]),len=Math.hypot(b.x-a.x,b.z-a.z)
      const s={id:w.segments.length,a,b,len,freight,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,r,frontier:true}
      a.links.push(s)
      b.links.push(s)
      w.segments.push(s)
      w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
      if((r.terminal===-1&&i===2)||(r.terminal===1&&i===r.p.length-2))mark(s,r.terminal)
      a=b
    }
  }
  const link=w.segments[92674]
  link.freight=2
  link.r.width=6.7
  link.r.speed=20
}
