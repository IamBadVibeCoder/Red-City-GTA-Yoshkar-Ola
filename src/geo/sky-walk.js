// Plan of the deck above the upper hall, metres along and across the wings.
// The open strip wraps all four sides. The central lift block remains solid.
export const skyWalk={x:960.35,z:654.1,angle:.32175,ground:55.8,
  low:-11.446,high:9.78,back:-12.398,front:8.614,left:-7.458,right:6.183,north:-8.656,south:4.823}
const {x,z,angle,low,high,back,front,left,right,north,south}=skyWalk
const c=Math.cos(angle),s=Math.sin(angle)
export function skyPoint(u,d){return {x:x+u*c-d*s,z:z+u*s+d*c}}
export function skyPosition(p){
  const u=(p.x-x)*c+(p.z-z)*s,d=(p.z-z)*c-(p.x-x)*s
  return {u,d,inside:u>=low-.001&&u<=high+.001&&d>=back-.001&&d<=front+.001&&
    (u<=left+.001||u>=right-.001||d<=north+.001||d>=south-.001)}
}
export const skyEntry=skyPoint(-8.137,-1.873)
const clamp=(a,b,c)=>Math.min(c,Math.max(a,b))
export function skyStep(p,dx,dz){
  const {u,d}=skyPosition(p)
  let a=clamp(u+dx*c+dz*s,low,high),b=clamp(d+dz*c-dx*s,back,front)
  if(d>north&&d<south)a=u<=left+.001?Math.min(a,left):Math.max(a,right)
  if(a>left&&a<right)b=d<=north+.001?Math.min(b,north):Math.max(b,south)
  return skyPoint(a,b)
}
// Stop an orbit camera at the lift block even when both ends of a
// diagonal camera ray lie outside the corner of the core.
export function skyOrbit(p,sin,cos){
  const {u,d}=skyPosition(p),a=cos*s-sin*c,b=cos*c+sin*s
  let first=0,last=2.86
  for(const [t,r,min,max] of [[u,a,left+.115,right-.115],[d,b,north+.11,south-.11]]){
    if(Math.abs(r)<1e-8){
      if(t<min||t>max)return 2.86
      continue
    }
    const l=(min-t)/r,h=(max-t)/r
    first=Math.max(first,Math.min(l,h))
    last=Math.min(last,Math.max(l,h))
    if(first>last)return 2.86
  }
  return Math.max(0,first-.061)
}
