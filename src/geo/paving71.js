import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
const wall=(e,u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz]

// Join each row to the lane. The parking renderer provides the back kerb,
// including for the three smaller groups already recorded in survey 41.
export function lesnayaGround71(w){
  const site=w.sites.lesnayaBays71
  if(!site||site.pads.length)return
  const pad=(points,kerbs,material='tar')=>{
    const p=courtApron(w,{p:points.flat(),material,kerbs})
    if(kerbs)p.kerbColors=[0xd6d2c8,0xe4dfd5]
    site.pads.push(p)
  }
  function apron(id,t,u,d){
    const s=w.segments[id],side=2.11*Math.sign(d)
    const v=(t,d)=>point(s,t,d)
    pad([v(t-1.11,side),v(t,side*1.52),v(t,d),v(u,d),v(u,side*1.52),v(u+1.11,side)],[0,1,3,4])
  }
  apron(40001,5.18,23.11,9.33)
  apron(40003,14.24,46.11,9.34)
  apron(47097,5.23,16.91,-9.33)
  apron(47098,17.92,62.74,-9.33)
  apron(47099,5.44,25.79,-8.89)
  apron(47100,21.88,44.31,-8.89)
  apron(47100,51.61,92.19,-8.89)
  const p=w.segments[40001]
  // A 90-degree return at the joint of the two residential blocks.
  const e=edge(w.buildings[16931].p,5),r=edge(w.buildings[16931].p,0)
  const a=e.length-3.23,c=e.length-5.39
  pad([wall(e,.12,3.23),wall(e,a,3.23),wall(e,c,5.39),wall(e,.12,5.39)],[[0,.61,4.52],[0,9.25,22.95],3])
  pad([wall(e,a,3.23),wall(r,r.length-.17,3.23),wall(r,r.length-.17,5.39),wall(e,c,5.39)],
    [[0,2.29,13.19],[0,17.71,30.23],[0,34.34,46.75],[0,51.04,55.75],1])
  // White kerbstones stop short of every walking route.
  const gaps=(end,centres,shift=0)=>{
    const intervals=[]
    let cursor=0
    for(const mid of centres){
      if(mid+shift-1.41>cursor)intervals.push([0,cursor,mid+shift-1.41])
      cursor=mid+shift+1.41
    }
    if(cursor<end)intervals.push([0,cursor,end])
    return intervals
  }
  const path=(s,lo,hi,d,centres)=>{
    const start=2.093*Math.sign(d)
    pad([point(s,lo,d),point(s,hi,d),point(s,hi,start),point(s,lo,start)],gaps(hi-lo,centres,-lo))
  }
  path(p,0,27.23,-2.73,[11.56])
  path(w.segments[40003],.68,49.57,-2.708,[15.21,31.72])
  // At the corner two approaches share a broader path from the wall.
  const x=11.56,k=1.3
  pad([wall(e,7.25-k,5.39),wall(e,7.25+k,5.39),point(p,x+k,-2.73),point(p,x-k,-2.73)],[1,3])
  pad([wall(e,24.56,5.39),wall(e,29.4,5.39),wall(e,29.4,16.71),point(p,30.11,-2.73),
    point(p,27.23,-2.73)],[1])
  for(const [id,max,inner,outer]of [[16933,67.18,2.52,4.52],[16932,67.09,2.48,3.36]]){
    const b=w.buildings[id],side=edge(b.p,0)
    const q=(u,d)=>wall(side,u,d)
    pad([q(.14,inner),q(max,inner),q(max,outer),q(.14,outer)],[[0,.44,2.24]])
    for(const d of b.doors){
      const u=d.porch.u
      pad([q(u-1.23,.35),q(u+1.23,.35),q(u+1.23,inner),q(u-1.23,inner)])
    }
  }
  path(w.segments[47097],.42,20.59,2.59,[16.56])
  path(w.segments[47098],.62,48.66,2.59,[9.97,27.7,42.01])
  path(w.segments[47100],30.56,94.21,2.592,[47.1,63.58,79.18,94.14])
  // Turnaround at the dead end of the east service lane.
  const s=w.segments[47100]
  pad([point(s,s.len-3.6,2.25),point(s,s.len+2.34,2.25),point(s,s.len+2.34,-5.65),
    point(s,s.len-.51,-5.65),point(s,s.len-3.6,-2.25)],[1,2])
}

// Open row of wheeled green containers between the end of 15 and
// the cross-lane. It has a paved pad and no stationary wall or shelter.
export function lesnayaCarts71(w){
  const site=w.sites.lesnayaBays71
  if(!site||site.carts)return
  const road=w.segments[40004],angle=Math.atan2(road.dz,road.dx)+Math.PI
  site.carts=[]
  for(let i=0;i<4;i++){
    const [x,z]=point(road,4.54+1.529*i,4.783+(i%2)*.08)
    const bin={x,z,angle:angle+.035*(i-1),kind:'dumpster'}
    w.layers.yardBins.insert(bin,x,z)
    site.carts.push(bin)
  }
  site.pads.push(courtApron(w,{p:[...point(road,2.88,2.09),...point(road,3.54,5.84),
    ...point(road,10.22,5.84),...point(road,10.73,2.09)],kerbs:[0,1,2]}))
}

// Concrete yard lights on the grass side of the bend, behind the
// parking kerbs. Keep the lamp origin separate from the pole contact.
export function lesnayaLights71(w){
  const site=w.sites.lesnayaBays71
  if(!site||site.lamps)return
  site.lamps=[]
  for(const [x,z,yaw] of [[-8577.61,379.41,-.775],[-8578.77,399.71,-.262],[-8585.51,419.68,1.187]]){
    const p={x,z,yaw,r:.134,top:7.347,lesnayaLamp:true}
    site.lamps.push(p)
    w.layers.fixed.insert(p,x,z,x,z,5.516)
    w.sites.civicLamps.push({x:x+1.93*Math.cos(yaw),z:z+1.93*Math.sin(yaw),y:7.952,lesnayaLamp:true})
  }
}
