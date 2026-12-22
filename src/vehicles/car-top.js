import {vehicleLength,vehicleWidth} from '../life/math.js'
import {commuter,imported} from './chassis.js'
import {heavyFor} from './heavy-spec.js'

// Longitudinal sections of the body mesh, in car-local metres (+z aft).
// A bonnet is a much lower foothold than the crown of the passenger cell.
const shapes=[
  [.83,-1.12,-.46,.82,1.32,1.42],
  [.815,-1.05,-.29,1.23,1.55,1.51],
  [1.177,-2.234,-1.881,2.184,2.33,2.16],
  [.87,-1.15,-.41,.78,1.39,1.49],
]
const cross=[1.002,-1.05,-.552,1.306,1.55,1.672]
const vintage=[.83,-1.12,-.571,.887,1.32,1.42]
const pickup=[1.177,-2.234,-1.881,.458,.533,2.06]
const clamp=(v,l,h)=>Math.max(l,Math.min(v,h))

export function climbableCar(c){
  return !c.bike&&!c.transit&&!c.bus&&!c.rail&&!c.production&&!c.fire&&c.hp!==0&&
    c.variant>=0&&c.variant<=3&&!heavyFor(c)&&Math.abs(c.speed||0)<.31
}

export function carTop(c){
  const u=Math.sin(c.yaw),v=Math.cos(c.yaw),x0=c.x,z0=c.z,base=c.ground||0
  const w=vehicleWidth(c)*.5,l=vehicleLength(c)*.5
  const s=commuter(c)||imported(c)
  const [sill,front,a,b,rear,h]=s?[s.sill,s.z0,s.za??s.z0+.69,s.zb??s.z1-.55,s.z1,s.height]:
    c.model==='cross'?cross:c.model==='retro'?vintage:c.model==='pickup'?pickup:shapes[c.variant]
  const pitch=Math.tan(c.grade||0),roll=Math.tan(c.crossfall||0)
  return {
    kind:'car',car:c,x0,z0,yaw:c.yaw,base,top:base+h,
    contains(x,z,pad=0){
      const dx=x-x0,dz=z-z0
      return Math.abs(dx*v+dz*u)<=w+pad&&Math.abs(dz*v-dx*u)<=l+pad
    },
    height(x,z){
      const dx=x-x0,dz=z-z0,xr=dx*v+dz*u,zr=dz*v-dx*u
      const f=clamp(Math.min((zr-front)/(a-front),(rear-zr)/(rear-b)),0,1)
      const low=c.model==='pickup'&&zr>b?.906:sill
      return base+low+f*(h-low)-zr*pitch+xr*roll
    },
    edge(x,z){
      const dx=x-x0,dz=z-z0,across=dx*v+dz*u,along=dz*v-dx*u
      const a=clamp(across,-w,w),b=clamp(along,-l,l)
      const ex=x0+a*v-b*u,ez=z0+a*u+b*v
      const d=Math.hypot(x-ex,z-ez)
      return {x:ex,z:ez,nx:(x-ex)/(d||1),nz:(z-ez)/(d||1),d}
    }
  }
}

export function nearbyCarTops(g,x,z,radius){
  const out=[]
  for(const car of g.life.cars){
    if((car.x-x)**2+(car.z-z)**2>(radius+3)**2||!climbableCar(car))continue
    out.push(carTop(car))
  }
  return out
}
