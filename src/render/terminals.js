// Depots and turning pads use the same asphalt and paving textures as
// surrounding streets. Keep every generated kerb off the through lanes.
function edgePoint(a,b,t){
  return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t}
}
function waiting(g,mark,detail){
  const {x,z,nx,nz}=mark
  const side=(u,v)=>({x:x-nz*u+nx*v,z:z+nx*u+nz*v})
  const paint=g.use('stripes')
  const road=g.world.nearest(x,z,11)
  const half=road&&road.d<6?1.86:3.37
  const low=side(-half,.884),high=side(half,.884)
  g.use('paving').strip(0xe4ccaf,low.x,low.z,high.x,high.z,1.97,.0162,2.4,.03)
  const stripe=(color,u,v,U,V,width)=>{
    const a=side(u,v),b=side(U,V)
    paint.strip(color,a.x,a.z,b.x,b.z,width,.026,1)
  }
  stripe(0xf5ebca,-half,-.171,half,-.171,.115)
  if(!detail)return
  const length=half*.485
  for(let i=0;i<4;i++){
    const u=(i-2)*length
    stripe(0xeec35b,u,-.426,u+length,-1.365,.143)
  }
  for(const a of [-1,1])stripe(0xeec35b,a*2*length,-.409,a*2*length,-1.365,.143)
}
export function terminal(g,pad,detail){
  const {p}=pad,w=g.world
  g.use('tar').horizontal(0xe4e2e1,pad,.0054,4.7)
  const marks=[]
  for(const s of w.near(pad.x,pad.z,35,'stops')){
    if(Math.hypot(s.x-pad.x,s.z-pad.z)<27)marks.push({s,w:Infinity})
  }
  for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
    const a={x:p[j],z:p[j+1]},b={x:p[i],z:p[i+1]}
    const X=b.x-a.x,Z=b.z-a.z,len=Math.hypot(X,Z)
    if(len<.08)continue
    for(const m of marks){
      const t=Math.max(0,Math.min(1,((m.s.x-a.x)*X+(m.s.z-a.z)*Z)/(len*len)))
      const q=edgePoint(a,b,t)
      const dx=m.s.x-q.x,dz=m.s.z-q.z,d=Math.hypot(dx,dz)
      if(d<.2||d>=m.w)continue
      Object.assign(m,{...q,w:d,nx:dx/d,nz:dz/d})
    }
    const n=Math.max(1,Math.ceil(len/2.1))
    for(let k=0;k<n;k++){
      const c=edgePoint(a,b,(k+.5)/n),street=w.nearest(c.x,c.z,15)
      if(street&&street.d<street.s.r.width*.5+1.63)continue
      g.use('plain').box(0xa49c8d,c.x,.033,c.z,len/n-.008,.101,.186,Math.atan2(Z,X))
    }
  }
  for(const m of marks)if(m.w<2.8)waiting(g,m,detail)
}
