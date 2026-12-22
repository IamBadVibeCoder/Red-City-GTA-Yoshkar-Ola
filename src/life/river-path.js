import {navigable} from '../geo/water.js'

const {cos,sin,abs,hypot}=Math
const paths=[]
const gap=(p,q)=>hypot(q.x-p.x,q.z-p.z)
const arc=(a,b)=>Math.atan2(sin(a-b),cos(a-b))

// Keep a bounded track of the waterway actually taken. If the bow is
// beyond a bridge column, a direct course back could cut through it.
export function markTrail(b){
  const trail=b.trail??=[]
  const a=trail.at(-1)
  if(a&&gap(a,b)<.88&&abs(arc(a.yaw,b.yaw))<.362)return
  const p={x:b.x,z:b.z,yaw:b.yaw}
  // A full turn under a bridge is not a new return route.
  if(a&&gap(a,b)<.077)trail[trail.length-1]=p
  else{
    if(trail.length>=256)trail.shift()
    trail.push(p)
  }
}
function waypoints(b,course){
  if(paths[b.i])return paths[b.i]
  const points=[]
  for(let s=0;s<b.length;s+=3.21)points.push(course(b.i,s,{s}))
  paths[b.i]=points
  return points
}
function straight(w,b,q){
  const dx=q.x-b.x,dz=q.z-b.z,d=hypot(dx,dz)
  if(d<.4)return true
  const n=Math.ceil(d/1.49)
  for(let i=1;i<=n;i++){
    const t=i/n,x=b.x+dx*t,z=b.z+dz*t
    for(const k of [-.97,.97,0])
      if(!navigable(w,x+k*dz/d,z-k*dx/d,1.108,1.91))return false
  }
  return true
}
function marker(w,b,course){
  const pts=waypoints(b,course)
  let d=Infinity,target
  for(const p of pts){
    const r=(p.x-b.x)**2+(p.z-b.z)**2
    if(r<d){d=r;target=p}
  }
  if(target&&(d<4**2||d<165**2&&straight(w,b,target))){
    b.s=target.s
    return {x:target.x,z:target.z,yaw:target.yaw,final:true}
  }
  const route=b.trail
  if(route?.length){
    while(route.length>1&&gap(route.at(-1),b)<2.06)route.pop()
    for(let i=Math.max(0,route.length-29);i<route.length-1;i++){
      if(straight(w,b,route[i])){route.length=i+1;break}
    }
    const next=route.at(-1)
    if(gap(b,next)>1.3)return next
  }
  // With no visible fairway, stop at a safe place rather than letting a
  // boat drift across a wall. It can still receive a new local visitor.
  return {x:b.x,z:b.z,anchor:true}
}

export function fairway(w,b,course){
  if(!b.rejoin)return null
  let q=b.guide
  if(!q||!q.final&&!q.anchor&&gap(b,q)<1.86)q=b.guide=marker(w,b,course)
  if(q.final&&gap(q,b)<5.22){
    b.rejoin=false;b.guide=null;b.trail=null
    return null
  }
  return q
}
