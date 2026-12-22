import {vehicleLength,vehicleWidth} from '../life/math.js'

// Point clearance at both ends still allows a chord across the rounded
// corner. Check the nearest point of the swept step to that corner.
function corner(c,x,z,dx,dz,d2,u,v){
  const across=x*v+z*u,along=x*u-z*v
  const a=Math.abs(across)-vehicleWidth(c)*.5,b=Math.abs(along)-vehicleLength(c)*.5
  if(a>.61||b>.61||a<-.35||b<-.35)return false
  const vx=(dx*v+dz*u)*Math.sign(across),vz=(dx*u-dz*v)*Math.sign(along)
  const t=-(a*vx+b*vz)/d2
  return t>0&&t<1&&(a+t*vx)**2+(b+t*vz)**2<.275**2-1e-10
}

export function stepClipsCar(g,x,z,dx=g.player.x-x,dz=g.player.z-z){
  const d2=dx*dx+dz*dz
  if(d2<1e-9||g.player.ground>2.65)return false
  for(const c of g.life.cars){
    const a=x-c.x,b=z-c.z
    if(a*a+b*b<=64&&corner(c,a,b,dx,dz,d2,Math.sin(c.yaw),Math.cos(c.yaw)))return true
  }
  return false
}

// Two angled bumpers can leave enough space to walk but neither of
// the world axes fits the passage. Retain the component of the input
// along the close face, with the same swept clearance as a normal step.
export function walkPast(g,dx,dz){
  const p=g.player,d2=dx*dx+dz*dz
  if(p.ground>2.65||d2<1e-10)return
  let best=d2*.0121,x=p.x,z=p.z
  for(const c of g.life.cars){
    const a=p.x-c.x,b=p.z-c.z
    if(a*a+b*b>8*8)continue
    const u=Math.sin(c.yaw),v=Math.cos(c.yaw)
    const along=a*u-b*v,across=a*v+b*u
    const end=Math.abs(along)-vehicleLength(c)/2
    const side=Math.abs(across)-vehicleWidth(c)/2
    if(Math.max(end,side)>.275+Math.sqrt(d2))continue
    let ux=end>side?v:u,uz=end>side?u:-v
    if(end>0&&side>0){
      // Follow the tangent of the rounded clearance at the bumper.
      // The nearer flat face can still point straight into this corner.
      const length=Math.hypot(end,side)
      const e=end*Math.sign(along)/length,s=side*Math.sign(across)/length
      ux=e*v-s*u
      uz=e*u+s*v
    }
    const dot=dx*ux+dz*uz
    if(dot*dot<=best)continue
    const sx=ux*dot,sz=uz*dot
    const n=Math.max(1,Math.ceil(Math.abs(dot)/.07))
    let i=1
    for(;i<=n;i++)if(!g.open(p.x+sx*i/n,p.z+sz*i/n))break
    if(i>n&&!stepClipsCar(g,p.x,p.z,sx,sz)){best=dot*dot;x=p.x+sx;z=p.z+sz}
  }
  p.x=x;p.z=z
}
