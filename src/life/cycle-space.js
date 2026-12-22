import {abs,clamp,sin,cos,min,max,point,distance2} from './math.js'
import {twoWheel} from './two-wheel.js'

// Marked one-way cycle tracks in the city have separate adjacent
// footpaths. Keep ordinary pavements and shared paths bidirectional.
export const dedicatedCycleway = s => s.r.type==='cycleway'&&!!s.r.oneway

// Parked scooters, bikes and motorcycles don't have a rider in the
// pedestrian collision list. Model the wheelbase and the wider handlebar
// separately. A person already in contact must still be free to leave.
function space(s,x,z,u,v,length,pad){
  const front=x*u+z*v,side=z*u-x*v
  const f=max(0,abs(front)-length),h=front-length
  const body=(s.kind==='motorcycle'?.347:s.kind==='bicycle'?.198:.165)+pad
  const bar=(s.kind==='motorcycle'?.384:.312)+pad
  return min(f*f-body*body,h*h-bar*bar)+side*side
}

export function standAt(life,q,from=null,pad=.297){
  if(!life.scooters?.length)return null
  const ground=from?.ground||q.ground||0
  for(const s of life.scooters){
    if(!s.parked||s.rider||abs(s.x-q.x)>1.65||abs(s.z-q.z)>1.65||
       abs((s.ground||0)-ground)>.63)continue
    const u=sin(s.yaw),v=-cos(s.yaw),length=twoWheel[s.model]?.nose||.38
    const d=space(s,q.x-s.x,q.z-s.z,u,v,length,pad)
    if(d<0&&(!from||d<=space(s,from.x-s.x,from.z-s.z,u,v,length,pad)))return s
  }
  return null
}

// Plan one short detour around the whole stand, on the outside of the
// kerb. Walking between two scooters can easily catch the back wheel.
export function avoidStand(life,p,w){
  if(!life.scooters?.length||p.ground>.48)return
  const s=w.segment
  let first=Infinity,last=-Infinity,low=Infinity,high=-Infinity,object
  for(const b of life.scooters){
    if(!b.parked||b.rider||distance2(b,p)>5.27**2||abs((p.ground||0)-(b.ground||0))>.63)continue
    const x=b.x-s.a.x,z=b.z-s.a.z
    const t=x*s.dx+z*s.dz,side=z*s.dx-x*s.dz
    const u=sin(b.yaw),v=-cos(b.yaw),reach=twoWheel[b.model]?.nose||.38
    const half=reach*abs(u*s.dx+v*s.dz)+(b.kind==='motorcycle'?.65:.53)
    const span=reach*abs(v*s.dx-u*s.dz)+(b.kind==='motorcycle'?.788:.706)+(p.shopping?.123:0)
    const front=(t-w.t)*w.dir
    if(front< -half-.15||front>half+3.3||abs(side-w.offset)>span+.07)continue
    first=min(first,t-half)
    last=max(last,t+half)
    low=min(low,side-span)
    high=max(high,side+span)
    object??=b
  }
  if(!object)return
  const near=abs(high-w.offset)<abs(low-w.offset)
  for(const offset of near?[high,low]:[low,high]){
    if(abs(w.offset-offset)>1.91||s.r.drive&&(offset*w.offset<0||abs(offset)<s.r.width*.5+.43))continue
    let free=true
    for(const t of [first,(first+last)*.5,last]){
      const q=point(s,clamp(t,0,s.len),offset)
      if(life.world.blocked(q.x,q.z,.369,p.ground)||life.hooks?.fixture?.(q.x,q.z,.341)||standAt(life,q)){
        free=false
        break
      }
    }
    if(free)return {o:object,start:w.dir>0?first:last,end:w.dir>0?last:first,offset,wheels:true}
  }
}
