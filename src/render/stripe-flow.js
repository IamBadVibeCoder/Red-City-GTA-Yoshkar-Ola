import {streetMarks} from '../geo/street-marks.js'
import {paintedLanes} from '../life/lanes.js'

// Measure one dash pattern along a chain of almost straight links. Start
// at a stable endpoint, regardless of which streaming tile is built first.
// A network fork, unpainted street or speed-pattern change breaks the chain.
const runs=new WeakMap()
function neighbour(w,s,node){
  let next
  for(const other of node.links){
    if(other===s||!other.r.drive||other.r.type==='service'||other.r.type==='track')continue
    if(next)return null
    next=other
  }
  if(!next||!next.a||!next.b||next.len<.25||s.len<.25)return null
  const p=s.r,r=next.r
  if(!!p.oneway!==!!r.oneway||(p.speed>60)!==(r.speed>60)||p.bridge!==r.bridge||
    r.width<5.9||p.width<5.9||Math.abs(r.width-p.width)>3.6||
    (streetMarks(w,r)?.[2]&4)||(streetMarks(w,p)?.[2]&4))return null
  const dir=(s.a===node)===(next.a===node)?-1:1
  if((dir<0&&r.oneway)||dir*(next.dx*s.dx+next.dz*s.dz)<.972)return null
  return next
}
export function course(w,s){
  if(runs.has(s))return runs.get(s)
  const seen=new Set([s]),todo=[s],chain=[]
  let origin=s
  while(todo.length){
    const road=todo.pop()
    if(road.id<origin.id)origin=road
    const a=neighbour(w,road,road.a),b=neighbour(w,road,road.b)
    const row={a,b}
    chain.push(road)
    runs.set(road,row)
    for(const next of [a,b])if(next&&!seen.has(next)){
      seen.add(next);todo.push(next)
    }
  }
  const anchor=runs.get(origin)
  anchor.phase=Math.min(3.55,origin.len*.28)
  for(const back of [false,true]){
    let prev=origin,node=back?origin.a:origin.b,offset=back?0:origin.len
    for(let i=1;i<chain.length;i++){
      const row=runs.get(prev),next=prev.a===node?row.a:row.b,step=runs.get(next)
      if(!step||step.phase!==undefined)break
      const dir=next.a===node?1:-1
      // The phase describes the beginning of a dash in local coordinates.
      const distance=offset+(back?-1:1)*(dir===1?0:next.len)
      const length=next.r.speed>60?4:2
      step.phase=dir===(back?-1:1)?anchor.phase-distance:distance-anchor.phase-length
      node=dir===1?next.b:next.a
      offset+=next.len*(back?-1:1)
      prev=next
    }
  }
  return runs.get(s)
}

// On the wider side of a transition ease the edges and lane dividers
// toward the narrower footprint. Meet angled segments at the bisector.
function join(s,node,other,side,edge){
  if(!other)return [0,0]
  const dir=(other.a===node)===(s.a===node)?-1:1
  const cross=dir*(s.dx*other.dz-s.dz*other.dx)
  const dot=dir*(s.dx*other.dx+s.dz*other.dz)
  let common=side
  const w=s.r.width,n=other.r.width
  if(w>n){
    if(edge)common=Math.sign(side)*(n*.5-.24)
    else if(s.r.oneway){
      const large=paintedLanes(s),small=paintedLanes(other)
      if(large&&small){
        const index=Math.round((side/w+.5)*small.count)
        common=n*(index/small.count-.5)
      }
    }else if(Math.abs(side)>.2)common=side*n/w
  }
  return [-common*cross/(1+dot),common-side]
}

export function paintRun(g,s,paint,colour,y,start,end,side,edge=false){
  const road=s.source||s,offset=s.offset||0
  const {a,b}=course(g.world,road)
  const reach=Math.min(road.len*.5,14)
  const head=start+offset<reach?join(road,road.a,a,side,edge):[0,0]
  const tail=road.len-end-offset<reach?join(road,road.b,b,side,edge):[0,0]
  const point=d=>{
    const f=Math.max(0,1-(d+offset)/reach),h=Math.max(0,1-(road.len-d-offset)/reach)
    const at=d+head[0]*f+tail[0]*h,q=side+head[1]*f+tail[1]*h
    return [s.a.x+s.dx*at-s.dz*q,s.a.z+s.dz*at+s.dx*q]
  }
  if(!(head[0]||head[1]||tail[0]||tail[1])){
    paint.strip(colour,s.a.x+s.dx*start,s.a.z+s.dz*start,s.a.x+s.dx*end,s.a.z+s.dz*end,.15,y,1,0,side)
    return
  }
  let [x,z]=point(start),last=start
  for(const d of [reach-offset,road.len-reach-offset,end]){
    if(d<=last+.0001||d>end)continue
    const [X,Z]=point(d)
    paint.strip(colour,x,z,X,Z,.15,y,1,0,0)
    x=X;z=Z;last=d
  }
}
