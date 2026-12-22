import {abs,cos,distance2,gap,sin,vehicleLength,vehicleWidth} from './math.js'

// A short-lived visibility graph routes evacuees around both the old
// car and the replacement. It is built on demand, never for through traffic.
function rectangle(c,pad){
  const x=c.x,z=c.z,u=cos(c.yaw),v=sin(c.yaw)
  const w=vehicleWidth(c)*.5+pad,l=vehicleLength(c)*.5+pad
  return {x,z,u,v,w,l}
}
function hits(a,b,c){
  const ax=a.x-c.x,az=a.z-c.z,dx=b.x-a.x,dz=b.z-a.z
  const x=ax*c.u+az*c.v,z=az*c.u-ax*c.v
  const vx=dx*c.u+dz*c.v,vz=dz*c.u-dx*c.v
  const w=c.w,l=c.l
  if(x<=-w&&x+vx<=-w||x>=w&&x+vx>=w||z<=-l&&z+vz<=-l||z>=l&&z+vz>=l)return false
  if(abs(vx)<1e-6||abs(vz)<1e-6)return true
  const x0=(-w-x)/vx,x1=(w-x)/vx,z0=(-l-z)/vz,z1=(l-z)/vz
  return Math.max(Math.min(x0,x1),Math.min(z0,z1),0)<Math.min(Math.max(x0,x1),Math.max(z0,z1),1)
}

export function aisleRoute(life,a,b,pad=.342){
  const length=gap(a,b)
  if(length<.42||length>32)return null
  const cars=[]
  for(const c of life.cars){
    if(abs(c.speed)>3||distance2(a,c)>(length+6.8)**2)continue
    if(gap(a,c)+gap(b,c)>length+8.8)continue
    cars.push(rectangle(c,pad))
  }
  const free=(p,q)=>{
    for(const c of cars)if(hits(p,q,c))return false
    const steps=Math.max(2,Math.ceil(gap(p,q)/.48))
    for(let i=1;i<steps;i++){
      const x=p.x+(q.x-p.x)*i/steps,z=p.z+(q.z-p.z)*i/steps
      if(life.world.blocked(x,z,.337)||life.hooks?.fixture?.(x,z,.288))return false
    }
    return true
  }
  if(free(a,b))return []
  const nodes=[{x:a.x,z:a.z,d:0,h:length},{x:b.x,z:b.z,d:Infinity,h:0}]
  function add(x,z){
    const p={x,z}
    if(gap(a,p)+gap(b,p)>length+9.4||life.world.blocked(x,z,.327)||life.hooks?.fixture?.(x,z,.28))return
    for(const c of cars)if(hits(p,p,c))return
    nodes.push({x,z,d:Infinity,h:gap(p,b)})
  }
  // Prefer a narrow aisle to a long walk around the far side of the row.
  cars.sort((c,d)=>gap(a,c)+gap(b,c)-gap(a,d)-gap(b,d))
  for(let i=0;i<cars.length&&i<8;i++){
    const c=cars[i]
    for(const u of [-1,1])for(const v of [-1,1]){
      const x=u*(c.w+.102),z=v*(c.l+.105)
      add(c.x+c.u*x-c.v*z,c.z+c.v*x+c.u*z)
    }
  }
  for(const s of [-1,1]){
    const x=(b.z-a.z)*1.78*s/length,z=(a.x-b.x)*1.78*s/length
    add(a.x+x,a.z+z)
    add((a.x+b.x)*.5+x,(a.z+b.z)*.5+z)
    add(b.x+x,b.z+z)
  }
  for(let step=0;step<nodes.length;step++){
    let first=null,best=Infinity
    for(const p of nodes)if(!p.seen&&p.d+p.h<best){first=p;best=p.d+p.h}
    if(first==null)return null
    if(first===nodes[1]){
      const way=[]
      for(let p=first.via;p?.via;p=p.via)way.push({x:p.x,z:p.z})
      return way.reverse()
    }
    first.seen=true
    for(const q of nodes){
      if(q.seen)continue
      const d=first.d+gap(first,q)
      if(d<q.d&&d+q.h<nodes[1].d&&free(first,q)){
        q.d=d;q.via=first
      }
    }
  }
  return null
}
