import {aisleRoute} from './life/aisle.js'
import {gap} from './life/math.js'

// A short route local to a blocked approach. Search only near an actual
// obstruction, reuse the corners, and leave all movement to normal foot
// collisions. On a slope the next node must be reachable from its parent.
const step=.415, diagonal=Math.SQRT2
const neighbours=[[1,0,1],[1,1,diagonal],[1,-1,diagonal],[0,1,1],[0,-1,1],
  [-1,1,diagonal],[-1,-1,diagonal],[-1,0,1]]
function plan(g,n,p,d,usable){
  const x=(p.x-n.x)/d,z=(p.z-n.z)/d
  const queue=[],examined=new Map()
  const origin={i:0,j:0,x:n.x,z:n.z,ground:n.ground,score:0,cost:0}
  queue.push(origin)
  examined.set(0,origin)
  // Stop before the target, whose actual centre can be too close to a
  // fender to admit an entire navigation cell.
  for(let tries=0;queue.length&&tries<224;tries++){
    let first=0
    for(let i=1;i<queue.length;i++)if(queue[i].score<queue[first].score)first=i
    const a=queue[first]
    queue[first]=queue[queue.length-1]
    queue.pop()
    a.closed=true
    const distance=gap(a,p)
    if(distance<1.123&&Math.abs((a.ground||0)-(p.ground||0))<.43){
      const mid={x:(p.x+a.x)*.5,z:(p.z+a.z)*.5}
      if(usable(g,mid,a,true)){
        const path=[]
        let prev
        for(let q=a;q.via;q=q.via){
          if(!prev||q.i-q.via.i!==prev.i-q.i||q.j-q.via.j!==prev.j-q.j)
            path.push({x:q.x,z:q.z,ground:q.ground})
          prev=q
        }
        return path.reverse()
      }
    }
    for(const [di,dj,len] of neighbours){
      const i=a.i+di,j=a.j+dj
      if(i< -10||i*step>d+3.1||Math.abs(j)>16)continue
      const key=i*64+j
      const cost=a.cost+len*step
      let q=examined.get(key)
      if(q?.closed||q&&cost>=q.cost-.001)continue
      if(!q){
        q={i,j,x:n.x+step*(x*i-z*j),z:n.z+step*(z*i+x*j)}
        if(gap(q,p)<.775||!usable(g,q,a,true)){
          examined.set(key,{closed:true})
          continue
        }
        examined.set(key,q)
      }
      if(di&&dj){
        const left=examined.get(a.i*64+j),right=examined.get(i*64+a.j)
        if(left?.cost==null||right?.cost==null){
          if(!usable(g,{x:(a.x+q.x)/2,z:(a.z+q.z)/2},a,true))continue
        }
      }
      if(q.cost==null)queue.push(q)
      q.cost=cost
      q.via=a
      q.score=cost+gap(q,p)*1.12+(j*n.flank<0?.075:0)
    }
  }
}

export function approachCorner(g,n,usable){
  const p=g.player,d=gap(n,p)
  if(d<.8||d>24||p.swimming)return null
  let path=n.detour
  if(path&&(path.until<g.t||gap(p,path)>1.16))path=n.detour=null
  if(path){
    while(path.steps.length&&gap(n,path.steps[0])<.074)path.steps.shift()
    if(path.steps.length)return path.steps[0]
    n.detour=null
  }
  if(n.nextDetour>g.t||g.nextPlan>g.t)return null
  n.nextDetour=g.t+.23
  const k=Math.min(d*.75,.67)
  const check=u=>usable(g,{x:n.x+(p.x-n.x)*u/d,z:n.z+(p.z-n.z)*u/d},n,true)
  if(check(k*.5)&&check(k))return null
  g.nextPlan=g.t+.07
  n.nextDetour=g.t+.68
  const via=!n.ground&&!p.ground&&g.life.world&&aisleRoute(g.life,n,p,.257)
  const steps=via?.length?via:plan(g,n,p,d,usable)
  if(!steps?.length)return null
  n.detour={x:p.x,z:p.z,until:g.t+2.6,steps}
  return steps[0]
}
