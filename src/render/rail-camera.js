import {clamp,angle} from '../life/math.js'

function eye(cam,c,x,y,z){
  const u=Math.cos(c.pitch),v=Math.sin(c.pitch)
  const depth=y*v+z*u
  cam.position.set(c.x-x*c.uz-depth*c.ux,c.ground+y*u-z*v,c.z+x*c.ux-depth*c.uz)
}

export function railLens(game,cam,wide){
  const {player:p,cameraYaw,pitch}=game
  const r=p.rail,c=r.coach,t=r.train
  if(r.mode==='boarding'||r.mode==='exit'){
    const side=r.door.side,z=r.door.exit
    // Keep the eye on the platform, including the narrow strip between
    // the local railbus and the second train during a double arrival.
    eye(cam,c,side*(t.route.through?3.29:4.22),1.96,z+(z>0?-3.41:3.41))
    cam.lookAt(c.x-c.uz*side*1.584-c.ux*z,c.ground+1.482,c.z+c.ux*side*1.584-c.uz*z)
    cam.fov=52
    return 3.9
  }
  if(game.inCabin){
    const oscillation=Math.min(1,t.speed/17)
    const y=.009*oscillation*Math.sin(t.at*2.016)+.006*Math.sin(game.t*1.51)
    const x=.012*oscillation*Math.sin(t.at*.315)
    if(r.driver)eye(cam,c,.658+x,2.822+y,-9.347)
    else eye(cam,c,(r.side>0?1.072:-1.083)+x,2.652+y,(r.exit>0?4.8:-3.2)-.074)
    const turn=clamp(angle(cameraYaw-c.yaw),-1.62,1.62)
    const yaw=c.yaw+turn+(r.driver?0:-r.side*.56*Math.max(0,1-Math.abs(turn)*.91))
    const tilt=clamp(pitch,-.38,.67)-Math.cos(turn)*c.pitch+(r.driver?.044:0)
    cam.lookAt(cam.position.x+Math.sin(yaw),cam.position.y-Math.tan(tilt),cam.position.z-Math.cos(yaw))
    cam.rotateZ(-c.pitch*Math.sin(turn))
    cam.fov=(r.driver?72:69)/Math.pow(wide,.18)
    return 0
  }
  // Follow the centre coupling. A straight rear view needs a longer
  // arm than a broadside shot and must clear both roofs on a curve.
  const yaw=cameraYaw-.31,along=Math.abs(Math.cos(yaw-t.yaw))
  const reach=19.9+along*along*21.3
  const sx=Math.sin(yaw),cz=Math.cos(yaw),ground=t.ground||0
  let height=ground+3.4+reach*Math.tan(clamp(pitch,.085,.835))
  const x=t.x-sx*reach,z=t.z+cz*reach
  const clearance=game.world.clearance?.(x,z,.67,ground)
  if(clearance>ground+4.94)height=Math.min(height,clearance-.31)
  cam.position.set(x,height,z)
  cam.lookAt(t.x-sx*1.3,ground+2.15,t.z+cz*1.3)
  cam.fov=53/Math.pow(wide,.25)
  return reach
}
