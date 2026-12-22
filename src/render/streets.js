import {forkCut} from './road-forks73.js'
import {paintRun} from './stripe-flow.js'
import {along} from '../geo/index.js'
import {crossingMark,crossingHalf,dividingLine,missingWalk,streetMarks} from '../geo/street-marks.js'
import {random} from './mesh.js'

// Work in metres along the current carriageway. Cut the kerb and edge line
// at connected junctions, pedestrian crossings and access to parking bays.
function edgeAt(s,node,dir,depth){
  let cut=forkCut(s,node,dir*(depth-.24),true)
  for(const other of node.links){
    if(other===s||!other.r.drive)continue
    const side=other.a===node?1:-1
    const across=(s.dx*other.dz-s.dz*other.dx)*side*dir
    if(across<.24)continue
    const turn=(s.dx*other.dx+s.dz*other.dz)*side*(s.a===node?1:-1)
    cut=Math.max(cut,Math.min(depth*1.83,(depth*turn+other.r.width*.5+.56)/across))
  }
  return cut
}
function spans(group,s,dir){
  const half=s.r.width*.5
  const splits=[[0,edgeAt(s,s.a,dir,half)],[s.len-edgeAt(s,s.b,dir,half),s.len]]
  const cuts=(s.source||s).kerbAccess
  if(cuts)for(const [k,a,b] of cuts){
    if(k===dir)splits.push([a-(s.offset||0),b-(s.offset||0)])
  }
  const {world}=group
  const x=(s.a.x+s.b.x)*.5,z=(s.a.z+s.b.z)*.5
  if(s.r.name==='бульвар Ураева'){
    // The parking aprons and footpaths share the UE layout coordinate system.
    const flip=s.dx*.94822+s.dz*.31761
    if(dir*flip>0&&Math.abs(z+490)<90&&Math.abs(x-2440)<160){
      const o=(s.a.x-2416.8)*.94822+(s.a.z+495.9)*.31761
      for(const [a,b] of [[-1.6,22.58],[25.74,49.8]]){
        const lo=(a-o)/flip,hi=(b-o)/flip
        splits.push([Math.min(lo,hi),Math.max(lo,hi)])
      }
    }
  }
  for(const c of world.near(x,z,s.len/2+6,'crossings')){
    const u=c.x-s.a.x,v=c.z-s.a.z
    if(Math.abs(s.dx*v-s.dz*u)>half+1)continue
    const d=s.dx*u+s.dz*v
    if(d>-2.4&&d<s.len+2.4)splits.push([d-2.27,d+2.27])
  }
  // A convex bus apron crosses a kerb at most twice. Project intersections
  // onto this road so even a long segment keeps its remaining kerb.
  for(const a of world.near(x,z,s.len/2+46,'turnPads')){
    const p=a.p,offset=dir*(half+.13)
    let lo=s.len,hi=0
    for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
      const x0=p[j]-s.a.x,z0=p[j+1]-s.a.z,x1=p[i]-s.a.x,z1=p[i+1]-s.a.z
      const w0=z0*s.dx-x0*s.dz-offset,w1=z1*s.dx-x1*s.dz-offset
      if((w0>0)===(w1>0))continue
      const t=w0/(w0-w1),d=(x0+t*(x1-x0))*s.dx+(z0+t*(z1-z0))*s.dz
      lo=Math.min(lo,d)
      hi=Math.max(hi,d)
    }
    if(hi>lo)splits.push([lo-.67,hi+.67])
  }
  splits.sort((a,b)=>a[0]-b[0])
  const result=[]
  let at=0
  for(const [l,h] of splits){
    if(l-at>.82)result.push([at,Math.min(s.len,l)])
    at=Math.max(at,h)
    if(at>=s.len)break
  }
  if(s.len-at>.82)result.push([at,s.len])
  return result.filter(([a,b])=>b-a>.75)
}
const kerb=[0x88847e,0x928d84,0xaaa597,0x7d7a72,0x9a9286]
export function edges(g,s,detail,y){
  const {r,len}=s,w=r.width
  const paint=g.use('stripes')
  const near=detail&&!r.bridge&&r.type!=='unclassified'&&!(s.source||s).frontier
  const rnd=random(s.id+728),unmarked=streetMarks(g.world,r)?.[2]&4
  for(const sign of [-1,1]){
    for(const [l,h] of spans(g,s,sign)){
      const a=along(s,l),b=along(s,h)
      if(w>6&&!unmarked)paintRun(g,s,paint,0xbdb9a6,y+.008,l,h,sign*(w*.5-.24),true)
      if(!near||missingWalk(g.world,r,sign))continue
      const path=g.use('details'),offset=sign*(w*.5+.091)
      const n=Math.max(1,Math.round((h-l)/2.12))
      const point=(d,q,k)=>[s.a.x+s.dx*d-s.dz*q,y+k,s.a.z+s.dz*d+s.dx*q]
      for(let i=0;i<n;i++){
        const start=l+i*(h-l)/n+.008,end=l+(i+1)*(h-l)/n-.008
        const base=offset-.085*sign,top=offset+.087*sign
        const level=.104+rnd()*.012
        const c=kerb[Math.floor(rnd()*5)]
        const p=point(start,base,level),q=point(end,base,level)
        path.quad(c,point(start,base,-.015),point(end,base,-.015),q,p,undefined,.62)
        path.quad(c,p,q,point(end,top,level),point(start,top,level))
        path.quad(0x736d65,point(start,top,-.068),point(end,top,-.068),point(end,top,level),point(start,top,level))
      }
      // A recessed water channel at the base and a cast-iron grate at low points.
      paint.strip(0x4b4846,a.x,a.z,b.x,b.z,.096,y+.004,1,0,sign*(w*.5-.051))
      if(h-l>14&&rnd()<.7){
        const d=l+4+rnd()*(h-l-8)
        const center=along(s,d,sign*(w*.5-.44))
        const yaw=Math.atan2(s.dz,s.dx)
        path.box(0x393832,center.x,y+.01,center.z,.83,.019,.41,yaw)
        for(let i=-5;i<=5;i++){
          const t=along(s,d+i*.069,sign*(w*.5-.44))
          path.box(0x65645d,t.x,y+.02,t.z,.031,.011,.39,yaw)
        }
      }
    }
  }
  if(w>7&&len>24&&s.id%4===0){
    const c=along(s,.55*len,.32*w)
    if(detail){
      const b=g.use('details')
      b.cylinder(0x302d28,c.x,y,c.z,.363,.016,.363,13)
      b.cylinder(0x55514a,c.x,y+.016,c.z,.315,.005,.315,13)
      b.cylinder(0x393631,c.x,y+.022,c.z,.267,.002,.267,13)
    }
  }
}
// Look toward the junction from the crossing. An exit needs no stop line
// facing back into the junction. At a mid-block crossing both approaches
// remain available. Distances are local to the source road, never its tile.
function insideJunction(w,s,x,z,dir){
  for(const link of w.near(x,z,17,'segments')){
    if(!link.r.drive||link.r.type==='service'||link.r.bridge)continue
    if(Math.abs(s.dx*link.dz-s.dz*link.dx)<.63)continue
    const u=x-link.a.x,v=z-link.a.z
    const d=(v*link.dx-u*link.dz)/(s.dx*link.dz-s.dz*link.dx)
    const t=(u+s.dx*d)*link.dx+(v+s.dz*d)*link.dz
    if(d*dir>0&&d*dir<link.r.width*.5+7&&t>=-.2&&t<=link.len+.2)return true
  }
  return false
}

function landing(g,s,t,side,half,tactile){
  const w=g.world,d=s.r.width*.5
  if(missingWalk(w,s.r,side))return
  // Flush transition beside the dropped kerb. Keep it below road level so
  // a side street can never acquire a patch of pavement over its asphalt.
  const pad=g.use('stripes')
  const band=(l,h,v,width,height,tint)=>{
    const a=along(s,t+l,side*(d+v)),b=along(s,t+h,side*(d+v))
    pad.strip(tint,a.x,a.z,b.x,b.z,width,height)
  }
  band(-half,half,.15,.30,.001,0xb7afa4)
  for(const k of [-1,1])band(k*half,k*half*.72,.15,.30,.003,0x928c81)
  if(!tactile)return
  for(let i=-5;i<5;i++){
    const size=half/5,a=i*size
    band(a,a+size,.6,.6,.002,i%2?0xe4ac40:0xeebb47)
    for(let j=0;j<5;j++){
      const u=t+a+size*(j+.5)/5
      const start=along(s,u,side*(d+.315)),end=along(s,u,side*(d+.885))
      pad.strip(0xb6852b,start.x,start.z,end.x,end.z,.025,.006)
    }
  }
}

export function crossing(g,road,mark,detail){
  const {s,t,x,z}=road,r=s.r,w=r.width
  const profile=crossingMark(g.world,mark)
  const half=crossingHalf(r)
  if(detail&&!r.bridge&&r.type!=='service'&&r.type!=='track')
    for(const side of [-1,1])landing(g,s,t,side,half,profile==='S'||profile==='N')
  if(profile==='u'||r.type==='track')return
  const paint=g.use('stripes'),y=r.bridge?.059:.034
  // 1.14.1. White bars on 1 m centres, 0.40 m yellow infill separated
  // from the white by 0.10 m. Outer bars are white on both sides.
  const count=Math.floor(w-.65)
  const yellow=half>2||w>7||/^(primary|secondary|tertiary)/.test(r.type)
  for(let i=0;i<=count*2;i+=yellow?1:2){
    const d=(i-count)*.5
    const a=along(s,t-half,d),b=along(s,t+half,d)
    paint.strip(i%2?0xf0b337:0xf4f0e2,a.x,a.z,b.x,b.z,.4,y)
  }
  if(r.bridge||!['s','S'].includes(profile))return
  const centre=dividingLine(g.world,r)
  for(const dir of [-1,1]){
    if(dir===1&&r.oneway||insideJunction(g.world,s,x,z,dir))continue
    const at=t+dir*(half+1.45)
    const a=along(s,at,centre),b=along(s,at,-dir*w*.5)
    paint.strip(0xf4f0e2,a.x,a.z,b.x,b.z,.4,y)
  }
}
