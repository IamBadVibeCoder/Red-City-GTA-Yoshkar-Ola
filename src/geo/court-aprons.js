// A single planar footprint feeds ground materials, plant clearance, and
// the breaks in the roadside kerb. Split each road side as an even/odd
// scanline, so a concave apron or grass island keeps every intervening kerb.
function entrances(s,shape,side){
  const at=side*(s.r.width*.5+.09)
  const crosses=[]
  function trace(p){
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const x=p[j]-s.a.x,z=p[j+1]-s.a.z,X=p[i]-s.a.x,Z=p[i+1]-s.a.z
      const a=z*s.dx-x*s.dz-at,b=Z*s.dx-X*s.dz-at
      if((a>0)===(b>0))continue
      const u=a/(a-b)
      crosses.push((x+(X-x)*u)*s.dx+(z+(Z-z)*u)*s.dz)
    }
  }
  trace(shape.p)
  if(shape.holes)for(const h of shape.holes)trace(h)
  crosses.sort((a,b)=>a-b)
  for(let i=1;i<crosses.length;i+=2){
    const from=Math.max(0,crosses[i-1]),to=Math.min(s.len,crosses[i])
    if(to-from>.05)(s.kerbAccess??=[]).push([side,from-.07,to+.07])
  }
}

// Rings are flat game coordinates [x,z,...] without a repeated end vertex.
// kerbs: outer edge indices or [edge,from,to] in metres along that edge.
// A footway crossing the street edge may opt in to a lowered kerb too.
export function courtApron(w,{p,holes,material='tar',kerbs,access=material==='tar'}){
  if(!w.layers.courtAprons||p.length<6)return
  let left=Infinity,top=Infinity,right=-Infinity,bottom=-Infinity
  for(let i=0;i<p.length;i+=2){
    left=Math.min(p[i],left);right=Math.max(p[i],right)
    top=Math.min(p[i+1],top);bottom=Math.max(p[i+1],bottom)
  }
  const x=(left+right)*.5,z=(top+bottom)*.5
  const pad={p,material,left,right,top,bottom,x,z}
  if(holes)pad.holes=holes
  if(kerbs)pad.kerbs=kerbs
  w.layers.courtAprons.insert(pad,left,top,right,bottom,5)
  if(access)for(const s of w.layers.segments.around(x,z,Math.max(right-x,bottom-z)+.5)){
    if(!s.r.drive||s.r.width<=4||s.r.type==='service'||s.r.type==='track'||s.r.bridge)continue
    for(const k of [-1,1])entrances(s,pad,k)
  }
  return pad
}

// Roadside parking rows are measured perpendicular to the kerb. Match
// their fronts, not the nearest arbitrary road at a crossroads. The nose
// and flanks lie just outside the white lines. The tail overlaps asphalt.
export function bayApron(w,row,half,depth){
  const {x,z,dx,dz}=row
  for(const s of w.layers.segments.around(x,z,6)){
    if(!s.r.drive||s.r.width<=4||s.r.type!=='residential')continue
    const px=x-s.a.x,pz=z-s.a.z,dot=s.dx*dx+s.dz*dz
    const t=px*s.dx+pz*s.dz,d=(pz*s.dx-px*s.dz)*Math.sign(dot)
    if(Math.abs(dot)<.99995||t<0||t>s.len||Math.abs(d-s.r.width*.5-depth)>.96)continue
    const point=(u,v)=>[x+dx*u-dz*v,z+dz*u+dx*v]
    const end=half+.095,a=s.r.width*.5-d-.41,b=depth+.127
    return courtApron(w,{p:[...point(-end-.41,a),...point(end+.41,a),
      ...point(end,a+.87),...point(end,b),...point(-end,b),...point(-end,a+.87)],kerbs:[2,4]})
  }
}
