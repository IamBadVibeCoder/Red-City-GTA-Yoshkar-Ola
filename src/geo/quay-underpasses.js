// Axis measured along each bridge, entry and exit offsets from the outer
// parapets. The two levels share x,z but have separate floors and walls.
// Depth and tread dimensions are estimates for the existing bridge models.
// On the Central Bridge the western stairs miss the abutment at 17.06 m.
const plans=[
  [92,13.7,6.12,5.67,[46192]],
  [92,107.49,4.87,6.28,[49182]],
  [92,117.28,6.42,6.19,[46531,46532,46525]],
  [2618,15.98,6.56,6.43,[22524,45719,66024]],
  [2618,127.51,6.05,5.78,[45720,73340]],
  [4557,15.7,6.09,5.16,[66082,66080,66081]]
]
const half=1.48,bottom=-2.97,steps=17,roof=-.809
export const passage={half,bottom,steps,roof}
export function underpassIndex(w,Layer){
  const grid=w.layers.underpasses=new Layer(),list=w.sites.underpasses=[]
  for(const [id,t,down,up,links] of plans){
    const b=w.sites.riverBridges.find(q=>q.id===id)
    const s=w.segments[links[0]]
    if(!b||!s||s.r.drive||Math.hypot(s.a.x-b.x,s.a.z-b.z)>142)continue
    const {x,z}=b.at(t),left=b.left-.17,right=b.right+.17
    const min=left-down,max=right+up,lo=b.at(t,min),hi=b.at(t,max)
    const q={id,b,t,min,max,left,right,x,z,
      extent:[Math.min(lo.x,hi.x)-2,Math.min(lo.z,hi.z)-2,Math.max(lo.x,hi.x)+2,Math.max(lo.z,hi.z)+2]}
    grid.insert(q,lo.x,lo.z,hi.x,hi.z,half+5)
    list.push(q)
    for(const k of links)w.segments[k].underway=id
  }
}

// Keep spatial queries off the general vehicle and footstep hot paths.
export function underpassAt(w,x,z,r=0){
  if(x<467||x>1164||z< -572||z>684||z> -448&&z<107||z>197&&z<535)return null
  for(const q of w.layers?.underpasses?.at(x,z)||[]){
    const dx=x-q.x,dz=z-q.z,u=dx*q.b.c+dz*q.b.s
    if(Math.abs(u)>half+r)continue
    const v=dz*q.b.c-dx*q.b.s
    if(v<q.min-r||v>q.max+r)continue
    const covered=v>=q.b.left-.03&&v<=q.b.right+.03
    const slope=v<q.left?(v-q.min)/(q.left-q.min):v>q.right?(q.max-v)/(q.max-q.right):1
    return {q,u,v,covered,h:Math.max(0,slope)*bottom}
  }
  return null
}
export function lowerFloor(w,x,z,y,surface=false){
  const q=underpassAt(w,x,z)
  if(!q||q.covered&&!(y< -1.5))return null
  if(!surface)return q.h
  if(q.h===bottom)return bottom+.03
  return bottom*Math.round(q.h/bottom*steps)/steps+.025
}
export function underpassBlock(q,r,y,vehicle,rayHeight){
  const side=Math.abs(q.u)>half-r-.09,lower=y< -1.5
  const edge=Math.min(r,.15)
  if(rayHeight&&y<0&&q.v>q.q.left-edge-.17&&q.v<q.q.right+edge+.17&&rayHeight>=roof-edge)return true
  if(q.covered&&!lower)return false
  if(rayHeight){
    if(q.covered&&rayHeight>=roof-edge)return true
    if(rayHeight<q.h+r*.63)return true
    return side&&rayHeight<1.064+r
  }
  return side||vehicle
}
export function tunnelCamera(w,p){
  if(!(p.ground<0))return 0
  const a=underpassAt(w,p.x,p.z,.12)
  if(!a)return 0
  const d=Math.min(Math.abs(a.v-a.q.left),Math.abs(a.v-a.q.right))
  const portal=Math.min(1,Math.max(0,(3.76-d)/2.98))
  return {depth:Math.min(1,-p.ground/1.75),portal}
}
export function underpassSolid(q,y){
  if(y<=q.h||q.covered&&y>=roof)return true
  return Math.abs(q.u)>half-.065
}
