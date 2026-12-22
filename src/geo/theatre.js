export function theatreSteps(world){
  const d=world.doors[479]
  if(!d||d.b?.addr!=='площадь Никонова, 1')return
  const {x,z,nx,nz}=d,at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  const stairs=d.stairs={x,z,nx,nz,at,half:13.173,start:3.47,depth:7.693,count:11,height:1.682,porch:true}
  world.sites.courtyardSteps.push(stairs)
  for(const sign of [-1,1]){
    const a=at(sign*stairs.half,0),b=at(sign*stairs.half,stairs.depth)
    world.layers.fixed.insert({s:{a,b,dx:nx,dz:nz,len:stairs.depth},r:.05,thinRail:stairs},a.x,a.z,b.x,b.z,5.08)
  }
  for(const u of [-9.123,-3.041,3.041,9.123]){
    const a=at(u,.858),b=at(u,1.581)
    world.layers.fixed.insert({s:{a,b,dx:nx,dz:nz,len:.723},r:.926,top:5.63},a.x,a.z,b.x,b.z,6)
  }
  d.b.drama=true
  d.b.h=14.32
}
