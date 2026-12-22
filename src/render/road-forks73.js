import {streetMarks} from '../geo/street-marks.js'

// A divided highway can fan out from a single OSM node. The rectangular
// ribbons then overlap for tens of metres. Suppress inner kerbs, gutters
// and markings inside the other branch. Fill the two outer shoulders.
const nodes=new WeakMap()
function split(node){
  if(nodes.has(node))return nodes.get(node)
  nodes.set(node,null)
  const links=node.links.filter(s=>s.r.drive&&s.r.type!=='service'&&s.r.type!=='track')
  if(links.length<3||links.length>5||links.some(s=>s.len<8||s.r.bridge||!s.a||!s.b))return
  const road=links.find(s=>!s.r.oneway)
  if(!road||road.r.width<6)return
  const branches=links.filter(s=>s!==road)
  if(!branches.every(s=>s.r.oneway)||!branches.some(s=>s.a===node)||!branches.some(s=>s.b===node))return
  const k=road.b===node?1:-1,dx=road.dx*k,dz=road.dz*k
  const rows=[]
  for(const s of branches){
    const dir=s.a===node?1:-1
    const x=dir*s.dx,z=dir*s.dz
    if(x*dx+z*dz<.91)return
    rows.push({s,dir,x,z,slope:dx*z-dz*x})
  }
  rows.sort((a,b)=>a.slope-b.slope)
  const fork={road,dx,dz,rows}
  nodes.set(node,fork)
  return fork
}
function apron(road,s){
  if(road.r.width<=s.r.width+.2)return 0
  return Math.min(24,.48*s.len)
}
export function forkCut(s,node,side,edge=false){
  if(!s.r.oneway||node.links.length<3)return 0
  const f=split(node)
  if(!f)return 0
  const row=f.rows.find(p=>p.s===(s.source||s))
  if(!row)return 0
  const outer=side*row.dir<0?f.rows[0]:f.rows.at(-1)
  if(edge&&row===outer)return apron(f.road,row.s)
  let distance=0
  for(const other of f.rows){
    if(row===other)continue
    const cross=other.x*row.z-other.z*row.x
    const run=other.x*row.x+other.z*row.z
    const width=other.s.r.width*.5+.32
    const d=(width-Math.sign(cross)*side*row.dir*run)/Math.max(.0001,Math.abs(cross))
    distance=Math.max(distance,Math.min(other.s.len,d))
  }
  return Math.min(s.len,distance)
}

export function paintFork(group,s,y,tar,surface,base){
  if(s.r.oneway)return
  for(const node of [s.a,s.b]){
    if(node.links.length<3)continue
    const f=split(node)
    if(!f||f.road!==(s.source||s))continue
    // Both asphalt strips extend beyond the node to seal the joint.
    // The topmost of these two caps can change with viewing distance.
    // Carry the median onto both supports across the short overlap.
    if(group.groundGrid&&base!==undefined&&f.road.r.lanes===4){
      const ink=group.use('stripes')
      ink.over(tar,base)
      for(const row of f.rows)median(group,row.s,y,node)
      ink.release()
    }
    for(const sign of [-1,1]){
      const row=sign===-1?f.rows[0]:f.rows.at(-1)
      const reach=apron(f.road,row.s)
      if(!reach)continue
      const {x,z}=row,half=row.s.r.width*.5
      const outside=(dist,t)=>[node.x+x*dist-z*sign*t,y,node.z+z*dist+x*sign*t]
      const end=t=>[node.x-f.dz*sign*t,y,node.z+f.dx*sign*t]
      const w=f.road.r.width*.5
      const a=end(w),b=outside(reach,half),c=outside(reach,half-.67),d=outside(0,half-.67)
      const first=tar.pos.length/3,scale=(w-half+.67)/4.7,length=reach/4.7
      if(sign===1)tar.quad(surface,a,b,c,d,[0,0,0,length,.14,length,scale,0])
      else tar.quad(surface,d,c,b,a,[scale,0,.14,length,0,length,0,0])
      if((streetMarks(group.world,s.r)?.[2]&4)||(streetMarks(group.world,row.s.r)?.[2]&4))continue
      const p=end(w-.24),q=outside(reach,half-.24),ink=group.use('stripes')
      if(group.groundGrid)ink.over(tar,first)
      ink.strip(0xbdb9a6,p[0],p[2],q[0],q[2],.15,y+.008,1,0,0)
      ink.release?.()
    }
  }
}

// Where the double centre line becomes a median, follow the bisector
// until the inside edges of the two opposite carriageways separate.
export function median(group,s,y,cap){
  if(!s.r.oneway||s.r.width<5.9||streetMarks(group.world,s.r)?.[2]&4)return
  for(const node of [s.a,s.b]){
    if(node.links.length<3||(cap&&cap!==node))continue
    const f=split(node)
    if(!f||f.road.r.lanes!==4||streetMarks(group.world,f.road.r)?.[2]&4)continue
    const row=f.rows.find(p=>p.s===(s.source||s))
    if(!row)continue
    const other=f.rows[f.rows.indexOf(row)-row.dir]
    if(!other||other.dir===row.dir||Math.abs(other.s.r.width-s.r.width)>.5)continue
    const angle=Math.abs(row.x*other.z-row.z*other.x)
    if(angle<.04)continue
    const h=s.r.width*.5-.24
    const t=Math.min(h*(1+row.x*other.x+row.z*other.z)/angle,s.len-.3,other.s.len-.3)
    const inset=Math.min(h,t*angle/(1+row.x*other.x+row.z*other.z)-.13)
    if(inset<.15)continue
    const x=node.x-f.dz*.15*row.dir,z=node.z+f.dx*.15*row.dir
    const X=node.x+row.x*t+row.z*inset*row.dir,Z=node.z+row.z*t-row.x*inset*row.dir
    const ink=group.use('stripes')
    if(!cap&&ink.road)ink.strip(0xece7da,x-f.dx*1.3,z-f.dz*1.3,x,z,.15,y+.011,1,0,0)
    const span=cap?Math.min(1,1.8/t):1
    ink.strip(0xece7da,x,z,x+(X-x)*span,z+(Z-z)*span,.15,y+.011,1,0,0)
  }
}
