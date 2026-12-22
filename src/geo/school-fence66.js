// Pass the two end points of a fence run, in world coordinates.
// Leave gates as gaps between runs. Panels reuse the breakable
// metal fence collision size and carry a separate painted finish.
export function schoolFence66(w,a,b){
  const out=[],rails=w.layers.courtRails
  if(!rails)return out
  const dx=b.x-a.x,dz=b.z-a.z,length=Math.hypot(dx,dz)
  const count=Math.ceil(length/2.45),angle=Math.atan2(dz,dx)
  for(let i=0;i<count;i++){
    const t=(i+.5)/count,x=a.x+dx*t,z=a.z+dz*t
    const panel={x,z,angle,width:length/count,tall:true,schoolFence:true}
    rails.insert(panel,x,z,x,z,1.31)
    out.push(panel)
  }
  return out
}
