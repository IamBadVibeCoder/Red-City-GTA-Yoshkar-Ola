// The road navigator follows vehicle access and one-way signs. A passenger
// may cross a square or a block on foot, but cannot take a shortcut through
// a wall, canal, fence or tree. Bound the search to short feeder walks.
import {routeCrossing} from '../life/crossings.js'
import {gap} from '../life/math.js'

const point=p=>({x:p.x,z:p.z})
const length=path=>{
  let d=0
  for(let i=1;i<path.length;i++)d+=gap(path[i-1],path[i])
  return d
}

export function walkClear(world,a,b,fixture,spacing=world.walkSpacing??.64){
  const n=Math.max(1,Math.ceil(gap(a,b)/spacing))
  for(let i=1;i<=n;i++){
    const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n
    if(world.blocked(x,z,.364)||fixture?.(x,z,.31))return false
  }
  return true
}

// The destination may be several kilometres outside the live area. Cache
// fence panels along the candidate paths, leaving nearby broken panels
// to the actual fixture lookup. No new geometry survives the map search.
export function distantFences(world,focus){
  if(!world.layers?.plotFence)return ()=>false
  const cells=new Map()
  const chain=world.sites?.academic?.fence?.panels
  return (x,z)=>{
    if((x-focus.x)**2+(z-focus.z)**2<105*105)return false
    const i=Math.floor(x/16),j=Math.floor(z/16),id=i*65536+j
    let list=cells.get(id)
    if(!list){
      list=[]
      const a=i*16+8,b=j*16+8
      const append=(q,h=.052)=>{
        if(Math.abs(q.x-a)>11||Math.abs(q.z-b)>11)return
        list.push({x:q.x,z:q.z,w:(q.width||2.45)/2,h,c:Math.cos(q.angle),s:Math.sin(q.angle)})
      }
      for(const q of world.near(a,b,15,'plotFence'))append(q)
      if(chain&&Math.abs(a-29)<229&&Math.abs(b-359)<220){
        for(const q of chain)append(q,.109)
      }
      cells.set(id,list)
    }
    for(const q of list){
      const u=x-q.x,v=z-q.z
      if(Math.abs(u)>3||Math.abs(v)>3)continue
      const dx=Math.max(0,Math.abs(u*q.c+v*q.s)-q.w)
      const dz=Math.max(0,Math.abs(v*q.c-u*q.s)-q.h)
      if(dx*dx+dz*dz<.32*.32)return true
    }
    return false
  }
}

function push(q,node){
  let i=q.length
  while(i){
    const j=(i-1)>>1
    if(q[j].f<=node.f)break
    q[i]=q[j]
    i=j
  }
  q[i]=node
}
function pop(q){
  const root=q[0],tail=q.pop()
  if(q.length){
    let i=0
    for(;;){
      let j=i*2+1
      if(j>=q.length)break
      if(j+1<q.length&&q[j+1].f<q[j].f)j++
      if(q[j].f>=tail.f)break
      q[i]=q[j]
      i=j
    }
    q[i]=tail
  }
  return root
}

// The heap contains only tentative grid points. Edge clearance is paid
// for only when that candidate actually wins a pop.
function grid(world,from,to,fixture,size,limit){
  const q=[],seen=new Set()
  push(q,{...from,i:0,j:0,d:0,f:0})
  while(q.length&&seen.size<limit*1.09){
    const a=pop(q),key=a.i*65536+a.j
    if(seen.has(key))continue
    if(a.parent){
      if(world.blocked(a.x,a.z,.364)||fixture?.(a.x,a.z,.31)){seen.add(key);continue}
      if(!walkClear(world,a.parent,a,fixture))continue
    }
    seen.add(key)
    const left=gap(a,to)
    if(left<Math.max(14,size*3.2)&&walkClear(world,a,to,fixture)){
      const path=[to]
      for(let n=a;n;n=n.parent)path.push(n)
      path.reverse()
      const line=[from]
      for(let i=0;i<path.length-1;){
        let j=Math.min(i+13,path.length-1)
        while(j>i+1&&!walkClear(world,path[i],path[j],fixture))j=i+Math.floor((j-i)*.64)
        line.push(point(path[j]))
        i=j
      }
      return line
    }
    for(let i=a.i-1;i<=a.i+1;i++)for(let j=a.j-1;j<=a.j+1;j++){
      if(seen.has(i*65536+j))continue
      const x=from.x+i*size,z=from.z+j*size
      const d=a.d+size*(i!==a.i&&j!==a.j?Math.SQRT2:1)
      const dx=Math.abs(to.x-x),dz=Math.abs(to.z-z)
      push(q,{i,j,x,z,d,parent:a,f:d+1.475*(Math.max(dx,dz)+.415*Math.min(dx,dz))})
    }
  }
  return null
}

export function walkSection(world,start,end,fixture,{limit=580,zebra=true,stride=0}={}){
  if(!start||!end)return null
  const from=point(start),to=point(end),d=gap(from,to)
  if(world.blocked(to.x,to.z,.364))return null
  let path,marked=false
  if(zebra&&d>5&&d<68){
    const across=routeCrossing({world,hooks:{fixture}},{...from,pace:1.55,variant:0},to)
    if(across){
      const via=[from,...across.approach,across.start,across.end,...across.leaving,to].map(point)
      if(via.every((p,i)=>!i||walkClear(world,via[i-1],p,fixture))){
        path=via
        marked=true
      }
    }
  }
  if(!path&&walkClear(world,from,to,fixture))path=[from,to]
  if(!path)path=grid(world,from,to,fixture,stride||(d>116?3.7:1.96),limit)
  if(!path&&d<110&&limit>=150)path=grid(world,to,from,fixture,1.48,limit)?.reverse()
  if(!path)return null
  return {kind:'walk',path,distance:length(path),marked}
}
