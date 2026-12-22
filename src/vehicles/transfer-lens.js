// The forward entrance is hidden by the whole length of a bus when
// viewed from the usual chase camera. While it is still parked, find a
// short unobstructed view from the kerb, or keep the standard camera.
export function transferLens(graphics,g,c,camera){
  const a=c.busEvac
  const u=Math.sin(c.yaw),v=Math.cos(c.yaw),ground=c.ground||0
  const x=c.x+v*1.173+u*a.front,z=c.z+u*1.173-v*a.front
  if(!a.view){
    a.view={gap:0}
    for(const angle of [.298,-.44,.016,.683,-.769]){
      const dx=v*Math.cos(angle)+u*Math.sin(angle)
      const dz=u*Math.cos(angle)-v*Math.sin(angle)
      let gap=.26
      for(;gap<=3.56;gap+=.23){
        const px=x+dx*gap,pz=z+dz*gap
        if(graphics.blocked(g,px,pz,.233,ground,ground+1.354+gap*.166)||
          g.fixtures.at(px,pz,.297)||g.world.clearance(px,pz,.55)<ground+2.48)break
      }
      if(gap-.23>a.view.gap)a.view={dx,dz,gap:gap-.23}
      if(gap>=3.44)break
    }
  }
  const {dx,dz,gap}=a.view
  if(gap<2.87)return false
  const k=Math.min(1,a.time/3.2)
  camera.position.set(x+gap*dx,ground+1.407+.134*k,z+gap*dz)
  camera.lookAt(x-.28*k*u,ground+1.198+.09*k,z+.28*k*v)
  camera.fov=Math.max(47,62-13*(gap-3))
  graphics.camDist=gap
  graphics.lastCamPlayer=null
  return true
}
