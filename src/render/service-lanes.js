// Blend the approaches into one asphalt surface, using common world-space
// UVs where the paths to different pumps overlap. Topology is shared with
// GPS guidance, the entrance kerbs and the vegetation exclusion buffers.
export function serviceLanes(g,lanes){
  const road=g.use('tar')
  for(const path of lanes){
    let before
    for(let i=0;i<path.length;i++){
      const p=path[i],a=path[i-1]||p,b=path[i+1]||p
      const len=Math.hypot(b.x-a.x,b.z-a.z)
      const dx=(b.x-a.x)/len,dz=(b.z-a.z)/len
      const width=2.533+.817*Math.max(0,1-i*.125)
      const rim=k=>[p.x-dz*k*width,-.037,p.z+dx*k*width]
      const now=[rim(-1),rim(1)]
      if(before){
        const [l,r]=before,[m,n]=now
        road.quad(0xe4e3df,l,r,n,m,[l[0],l[2],r[0],r[2],n[0],n[2],m[0],m[2]].map(t=>t/5.218))
      }
      before=now
    }
  }
}
