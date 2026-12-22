import {footSpeed} from '../../src/pace.js'
import {gap,clamp,yawTo,angle} from '../../src/life/math.js'
import {touchesCar} from '../../src/vehicles/handling.js'

// Inputs are a mouse or stick relative to the camera. We cap the turn rate,
// including when the next mark is behind the actor. Never write the body.
export function look(g,yaw,pitch,dt,rate=6.9){
  const scale=.0026*g.settings.sensitivity*(g.aiming?.66:1)*(g.photo?.61:1)
  g.input.look(clamp(angle(yaw-g.cameraYaw),-rate*dt,rate*dt)/scale,
    clamp(pitch-g.pitch,-3.3*dt,3.3*dt)/scale,true)
}
const cardinal=[[1,0],[0,1],[-1,0],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]

function add(heap,n){
  let j=heap.length
  while(j){
    const i=(j-1)>>1
    if(heap[i].cost<=n.cost)break
    heap[j]=heap[i]
    j=i
  }
  heap[j]=n
}
function pop(heap){
  const best=heap[0],last=heap.pop()
  if(heap.length){
    let i=0
    while(true){
      let j=2*i+1
      if(j>=heap.length)break
      if(j+1<heap.length&&heap[j+1].cost<heap[j].cost)j++
      if(heap[j].cost>=last.cost)break
      heap[i]=heap[j]
      i=j
    }
    heap[i]=last
  }
  return best
}

// Replan around real moving vehicles and the exact staircase profile.
// Use the same height limit as Run.open. Ground is measured from the
// preceding point, so steps and raised thresholds must be climbed in order.
function route(g,dest,tolerance,delta,limit){
  const {player:p,world:w,room:r,life}=g
  const cars=r?[]:life.cars
  const key=(i,j)=>i*65536+j
  const start={x:p.x,z:p.z,i:0,j:0,cost:0,path:0,ground:p.ground||0}
  const blocked=(x,z,ground)=>{
    if(r){
      if(r.blocked(x,z,.353,ground))return true
      for(const n of r.visitors)if((x-n.x)**2+(z-n.z)**2<.551**2)return true
      return !!(r.clerk&&(x-r.clerk.x)**2+(z-r.clerk.z)**2<.54**2)
    }
    if(ground<-.32||w.blocked(x,z,.382,ground)||g.fixtures.at(x,z,.298))return true
    if(ground<=2.65)for(const car of cars){
      if(Math.abs(x-car.x)>9||Math.abs(z-car.z)>9)continue
      if(touchesCar(car,x,z,.385))return true
    }
    return false
  }
  const estimate=n=>gap(n,dest)
  const open=[start],seen=new Set(),paid=new Map()
  let best=start,left=estimate(start)
  while(open.length&&seen.size<limit){
    const n=pop(open),k=key(n.i,n.j)
    if(seen.has(k))continue
    seen.add(k)
    const length=estimate(n)
    if(length<left){best=n;left=length}
    if(length<=tolerance)break
    for(const [a,b] of cardinal){
      const i=n.i+a,j=n.j+b,u=key(i,j)
      if(seen.has(u))continue
      const x=p.x+i*delta,z=p.z+j*delta,path=n.path+delta*(a*b?Math.SQRT2:1)
      if((paid.get(u)??Infinity)<=path)continue
      const ground=r?0:w.floor(x,z,n.ground)
      if(Math.abs(ground-n.ground)>.437||blocked(x,z,ground))continue
      if((a*b||delta>.59)&&blocked((x+n.x)*.5,(z+n.z)*.5,(n.ground+ground)*.5))continue
      paid.set(u,path)
      add(open,{x,z,i,j,ground,path,prev:n,cost:path+1.236*Math.hypot(x-dest.x,z-dest.z)})
    }
  }
  const points=[]
  for(let n=best;n!==start;n=n.prev)points.push(n)
  return points
}

export class Walker{
  constructor(){this.reset()}
  reset(){
    this.route=[];this.stall=0;this.next=0;this.goal=null
    this.count=0;this.token='';this.previous=null
    this.retries=0;this.sidestepping=null
  }
  walk(g,dt,token,dest,tolerance=.58){
    const p=g.player,r=g.room,d=gap(p,dest)
    if(!this.goal||token!==this.token||gap(this.goal,dest)>1.16){
      this.reset()
      this.goal={x:dest.x,z:dest.z};this.token=token
    }
    if(this.previous&&gap(this.previous,p)<dt*.47)this.stall+=dt
    else this.stall=0
    this.previous={x:p.x,z:p.z}
    while(this.route.length&&gap(p,this.route.at(-1))<.096)this.route.pop()
    if(this.stall>.24||g.t>=this.next||!this.route.length&&d>tolerance&&g.t>this.last+.75){
      this.count++
      if(this.stall>.22){
        this.retries++
        const yaw=yawTo(p,this.route.at(-1)||dest)
        const side=this.retries%2?1:-1
        if(!r&&!p.y&&this.retries%3===0)g.input?.jump?.()
        this.sidestepping=null
        for(const offset of [1.046,-1.046,1.64,-1.64,2.4,-2.4,Math.PI]){
          const x=p.x+Math.sin(yaw+side*offset)*.435,z=p.z-Math.cos(yaw+side*offset)*.435
          if(!g.open(x,z))continue
          this.sidestepping={x,z,until:g.t+.21}
          break
        }
      }
      const wide=!r&&this.retries>=2&&this.count%3!==0
      const step=r?.28:wide?.616:this.stall>.22?.384:d>110?.762:d>12?.599:.41
      this.route=route(g,dest,tolerance,step,r?3800:wide?21200:d>25?11500:2420)
      this.next=g.t+(r?1.26:Math.max(3.26,Math.min(17,this.route.length*step/5)))
      this.last=g.t
      this.stall=0
    }
    const a=this.sidestepping?.until>g.t?this.sidestepping:this.route.at(-1)||dest
    const yaw=yawTo(p,a)
    look(g,yaw,.127,dt)
    const delta=angle(yaw-g.cameraYaw)
    const sprint=!r&&!g.photo
    const amount=clamp(gap(a,p)/(dt*footSpeed({sprint},r,false)),0,1)
    return {forward:Math.cos(delta)*amount,side:Math.sin(delta)*amount,sprint}
  }
}
