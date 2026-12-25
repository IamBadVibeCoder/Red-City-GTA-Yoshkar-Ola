import {commuter,imported} from './vehicles/chassis.js'
import {heavyFor} from './vehicles/heavy-spec.js'
import {vehicleLength,vehicleWidth} from './life/math.js'
import {trainSize} from './life/trains.js'

// Slab intersection in the target's local space. Avoid dividing by zero for
// a view parallel to a door, the roof of a car, or an end face of a coach.
function box(sx,sy,sz,dx,dy,dz,w,h,l,max){
  let near=0,far=max
  if(Math.abs(dx)<1e-8){
    if(Math.abs(sx)>w)return max
  }else{
    const a=(-w-sx)/dx,b=(w-sx)/dx
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
    if(near>far)return max
  }
  if(Math.abs(dy)<1e-8){
    if(Math.abs(sy)>h)return max
  }else{
    const a=(-h-sy)/dy,b=(h-sy)/dy
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
    if(near>far)return max
  }
  if(Math.abs(dz)<1e-8){
    if(Math.abs(sz)>l)return max
  }else{
    const a=(-l-sz)/dz,b=(l-sz)/dz
    near=Math.max(near,Math.min(a,b));far=Math.min(far,Math.max(a,b))
  }
  return near<=far?near:max
}

export function throughCar(a,v,c,limit){
  const u=Math.sin(c.yaw),w=Math.cos(c.yaw)
  const rx=a.x-c.x,rz=a.z-c.z
  let x=rx*w+rz*u,dx=v.x*w+v.z*u
  const z=rz*w-rx*u,dz=v.z*w-v.x*u
  const cosine=c.grade?Math.cos(c.grade):1,sine=c.grade?Math.sin(c.grade):0
  const height=a.y-(c.ground||0)
  let localHeight=height*cosine+z*sine,vertical=v.y*cosine+dz*sine
  const localZ=z*cosine-height*sine,depth=dz*cosine-v.y*sine
  if(c.crossfall){
    const sn=Math.sin(c.crossfall),cs=Math.cos(c.crossfall),side=x,rate=dx
    x=side*cs+localHeight*sn
    dx=rate*cs+vertical*sn
    localHeight=localHeight*cs-side*sn
    vertical=vertical*cs-rate*sn
  }
  const radius=vehicleWidth(c)*.5,half=vehicleLength(c)*.5
  const truck=heavyFor(c),sedan=commuter(c)||imported(c)
  if(truck){
    const deck=truck.model==='lorry'?1.69:truck.model==='tipper'?2.585:truck.height
    const base=box(x,localHeight-(deck+.18)*.5,localZ,dx,vertical,depth,radius,(deck-.18)*.5,half,limit)
    return box(x,localHeight-(truck.height+.22)*.5,localZ+half-1.08,dx,vertical,depth,radius*.98,(truck.height-.22)*.5,1.08,base)
  }
  const van=c.variant===2&&c.model!=='pickup'
  const high=sedan?sedan.sill+.035:c.transit||c.bus?3.15:van?2.16:c.model==='pickup'?1.09:.93
  const d=box(x,localHeight-(high+.09)*.5,localZ,dx,vertical,depth,radius,(high-.09)*.5,half,limit)
  if(c.transit||c.bus||van)return d
  if(sedan){
    const mid=(sedan.z0+sedan.z1)*.5
    return box(x,localHeight-(high+sedan.height)*.5,localZ-mid,dx,vertical,depth,radius*.924,(sedan.height-high)*.5,(sedan.z1-sedan.z0)*.449,d)
  }
  const roof=c.model==='cross'?1.64:c.model==='pickup'?1.82:c.model==='retro'?1.39:1.464
  return box(x,localHeight-(high+roof)*.5,localZ-(c.model==='pickup'?-.29:.084),
    dx,vertical,depth,radius*.92,(roof-high)*.5,c.variant===1?1.266:1.132,d)
}

// The raised, raked cab has a mullion, two windshields and a pair
// of small side windows. Only a sight line terminating at the controls
// can use these apertures. Weapons and physical reach use the full hull.
function cabGlass(x,y,z,dx,dy,dz,max){
  const front=dz+.436*dy
  if(front<-.001){
    const t=(11.126+.436*2.064-z-.436*y)/front
    const u=Math.abs(x+t*dx),h=y+t*dy
    if(t>=0&&t<max&&h>2.214&&h<3.376&&u>.067&&u<1.239-.079*(h-2.214))return true
  }
  if(Math.abs(x)<1.539||Math.abs(dx)<.001)return false
  const t=(Math.sign(x)*1.539-x)/dx,h=y+t*dy,w=z+t*dz
  return t>=0&&t<max&&h>2.24&&h<3.17&&(w>9.37&&w<10.26||w>8.11&&w<9.068)
}

export function throughTrain(life,a,v,limit,viewCab=null){
  if(!life?.trains?.length)return limit
  for(const t of life.trains){
    if(Math.abs(t.x-a.x)>limit+27||Math.abs(t.z-a.z)>limit+27)continue
    for(const c of t.coaches){
      const x=a.x-c.x,z=a.z-c.z,up=a.y-(c.ground||0)
      const cs=c.pitch?Math.cos(c.pitch):1,sn=c.pitch?Math.sin(c.pitch):0
      const forward=x*c.ux+z*c.uz,rate=v.x*c.ux+v.z*c.uz
      const u=z*c.ux-x*c.uz,h=up*cs-forward*sn,w=forward*cs+up*sn
      const du=v.z*c.ux-v.x*c.uz,dh=v.y*cs-rate*sn,dw=rate*cs+v.y*sn
      if(viewCab===c&&cabGlass(u,h,w,du,dh,dw,limit))continue
      limit=box(u,h-trainSize.height/2,w,du,dh,dw,
        trainSize.width*.5,trainSize.height*.5,trainSize.length*.5,limit)
    }
  }
  return limit
}

export function throughPerson(a,v,p,max){
  if(p.hp<=0||p.hidden||p.gesture==='down'||p.ragdoll||p.inCar)return max
  const x=a.x-p.x,z=a.z-p.z,y=a.y-(p.ground||0),h=1.79-.6*(p.crouch||0)
  const dot=-(x*v.x+z*v.z)
  const speed=v.x*v.x+v.z*v.z
  if(dot<-.36||dot>max+.4)return max
  // A finite cylinder gives the hands and feet natural clearance from a
  // passing ray without making a rotating NPC's silhouette jump in size.
  const disc=dot*dot-speed*(x*x+z*z-.34*.34)
  if(disc<0||speed<1e-8&&x*x+z*z>.34*.34)return max
  const rad=Math.sqrt(disc)
  const near=speed>1e-8?Math.max(0,(dot-rad)/speed):0
  const far=speed>1e-8?Math.min(max,(dot+rad)/speed):max
  if(near>far)return max
  if(Math.abs(v.y)<1e-8)return y>=0&&y<h?near:max
  const l=-y/v.y,r=(h-y)/v.y
  const d=Math.max(near,Math.min(l,r))
  return d<=Math.min(far,Math.max(l,r))?d:max
}

export function scenery(world,a,v,max){
  const increment=.295
  for(let d=Math.min(.07,max);d<max;d+=increment){
    if(!world.solid(a.x+v.x*d,a.y+v.y*d,a.z+v.z*d))continue
    let lo=Math.max(0,d-increment)
    for(let i=0;i<4;i++){
      const m=(lo+d)*.5
      if(world.solid(a.x+v.x*m,a.y+v.y*m,a.z+v.z*m))d=m
      else lo=m
    }
    return d
  }
  return max
}

export function trace(g,a,v,limit){
  let d=throughTrain(g.life,a,v,limit),object=null,kind=d<limit?'wall':'air'
  for(const list of (g.net?[g.net.targets,g.enemies,g.life.people]:[g.enemies,g.life.people])){
    for(const n of list){
      if(n===g.player)continue
      const hit=throughPerson(a,v,n,d)
      if(hit<d){object=n;kind='person';d=hit}
    }
  }
  for(const c of g.life.cars){
    if(Math.abs(c.x-a.x)>d+7||Math.abs(c.z-a.z)>d+7)continue
    const hit=throughCar(a,v,c,d)
    if(hit<d){object=c;kind='car';d=hit}
  }
  const fixture=g.fixtures.trace(a,v,d)
  if(fixture&&fixture.d<d){object=fixture.o;kind='fixture';d=fixture.d}
  const wall=scenery(g.world,a,v,d)
  if(wall<d){object=null;kind='wall';d=wall}
  return {d,object,kind,at:{x:a.x+v.x*d,y:a.y+v.y*d,z:a.z+v.z*d}}
}
