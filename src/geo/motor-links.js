import {clearanceTools} from './civic-square.js'
import links from './motor-links.json' with {type:'json'}

// The high-flow dispenser lies on a separate island west of the
// existing canopy. Keep the six numbered approaches in the map as is.
const nolkaDiesel77=[
  [[11604,.287,-8.311,8.255,5.917,22],[6703,5.621,3.485,8.144,6.73,17]],
  [[11604,.287,-8.31,8.045,5.93,22],[6703,9.34,5.361,7.23,6.11,18]]
]


// The map stores a link to a specific point of an OSM segment followed by
// the two handle lengths of a cubic and the straight entry distance. A
// single common sampler keeps route guidance and physical drive tests on
// identical geometry. A leg always ends on the axis, at the service point.
export function serviceLink(w,bay,dir,row){
  const [id,t,first,last,L,n]=row,s=w.segments[id]
  const u=-Math.sin(bay.yaw)*dir,v=Math.cos(bay.yaw)*dir
  const x=s.a.x+t*s.dx,z=s.a.z+t*s.dz
  const x1=x+s.dx*first,z1=z+s.dz*first
  const x2=bay.x+(L+last)*u,z2=bay.z+(L+last)*v
  const x3=bay.x+L*u,z3=bay.z+L*v
  const path=[{x,z,road:id,dir:Math.sign(first),reverse:dir<0}]
  for(let i=1;i<n;i++){
    const a=i/n,b=1-a,h=b*b*b,k=3*a*b*b,l=3*b*a*a,m=a*a*a
    path.push({x:h*x+k*x1+l*x2+m*x3,z:h*z+k*z1+l*z2+m*z3})
  }
  const M=Math.ceil(L/1.49)
  for(let i=M;i>=0;i--){
    const d=L*i/M
    path.push({x:bay.x+d*u,z:bay.z+d*v})
  }
  return path
}

export function serviceApproaches(w){
  if(w.sourceSha256!==links.source)return
  const {reserve}=clearanceTools(w)
  for(const type of ['wash','fuel']){
    const list=type==='wash'?w.sites.carWashes:w.sites.fuelStops
    for(const d of list||[]){
      const points=type==='wash'?(d.carWashes||[d.carWash]):d.fuelPumps
      const rows=links.rows[type+d.id]
      const extra=type==='fuel'&&d.id===873?nolkaDiesel77:null
      if(!rows)continue
      for(const [index,bay] of points.entries()){
        bay.approaches=[]
        for(const [n,row] of (rows[index]||extra?.[index-6]||[]).entries()){
          if(!row||!w.segments[row[0]])continue
          const path=serviceLink(w,bay,n?-1:1,row)
          bay.approaches.push(path)
          // Reserve only the curved lane until the dispenser or tunnel
          // apron. The covered part is already free of shrubs and trees.
          const lane=path.slice(0,row[5]+1)
          for(let i=0;i<lane.length-1;i+=3)reserve(lane[i],lane[Math.min(i+3,lane.length-1)],5.11)
          ;(d.b.serviceLanes??=[]).push(lane)
          kerbAccess(w.segments[row[0]],lane)
        }
      }
    }
  }
}

// Lower the pavement kerb exactly where the joining curve crosses it.
// Subsequent short render chunks of a long road share this chainage.
function kerbAccess(s,lane){
  if(s.r.type==='service'||s.r.width<4)return
  const side=p=>(p.z-s.a.z)*s.dx-(p.x-s.a.x)*s.dz
  const half=s.r.width*.5+.116
  for(let i=1;i<lane.length;i++){
    const a=lane[i-1],b=lane[i]
    const before=side(a),after=side(b)
    if(Math.abs(before)>half||Math.abs(after)<=half)continue
    const dir=Math.sign(after),f=(half*dir-before)/(after-before)
    const t=(a.x+(b.x-a.x)*f-s.a.x)*s.dx+(a.z+(b.z-a.z)*f-s.a.z)*s.dz
    const delta=Math.min(8.42,2.638*Math.hypot(b.x-a.x,b.z-a.z)/Math.abs(after-before))
    ;(s.kerbAccess??=[]).push([dir,t-delta,t+delta])
  }
}
