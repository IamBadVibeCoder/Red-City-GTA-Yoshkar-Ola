// Distances in this local frame run along the skewed roadway. Keep both
// flangeways and the 1.52 m gauge clear even on a diagonal crossing.
export function railPanels(g,q,detail){
  const mesh=g.use('details'),foot=!q.stop
  const h=q.ground||0
  for(const band of q.panels){
    const {v,t,slope,k}=band
    const l=Math.min(v,0),r=Math.max(v,0)
    const point=(u,d,y)=>[q.x+q.dx*(t+d*slope+u*k)-q.dz*d,h+y,q.z+q.dz*(t+d*slope+u*k)+q.dx*d]
    const strip=(c,a,b,y)=>mesh.quad(c,point(a,l,y),point(a,r,y),point(b,r,y),point(b,l,y))
    if(!foot){
      strip(0x484541,-2.16,2.16,.031)
      if(detail)for(let j=-5;j<=5;j++){
        const d=j*.408
        strip(0x2d2927,d-.012,d+.012,.033)
      }
    }
    for(const d of [-.76,.76]){
      strip(0x24211f,d-.113,d+.113,.039)
      strip(0xb7b8b2,d-.038,d+.038,.047)
      if(detail)strip(0xe4ddca,d-.038,d-.023,.049)
    }
  }
}
