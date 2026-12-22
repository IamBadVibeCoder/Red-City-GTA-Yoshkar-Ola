import {abs,angle,cos,sin,atan2,clamp,gap,distance2,insideCar,vehicleLength,vehicleWidth,point} from './math.js'
import {driveable,canFit,collision,trafficOffset} from './traffic.js'
import {trainImpact} from './trains.js'

const aisle=s=>driveable(s)&&s.len>12&&(s.r.width>=3.65||s.pavedPocket&&s.r.width>=2.9)&&s.r.width<=8&&
  (s.r.type==='service'||s.r.type==='living_street'||s.r.type==='residential')
export function aisleAt(world,bay){
  const u=sin(bay.yaw),v=-cos(bay.yaw)
  if(bay.parallel){
    // Sample on the driver's left, at the axis of the service road.
    const x=bay.x+v*4,z=bay.z-u*4
    // At Kirpichnaya the tapered driveway is angled 0.75 degrees to
    // the original bays. Only the surveyed apron admits that mismatch.
    const hit=world.nearest(x,z,.74,aisle)||world.nearest(x,z,.9,s=>s.pavedPocket&&aisle(s))
    if(!hit||abs(u*hit.s.dz-v*hit.s.dx)>(hit.s.pavedPocket?.014:.006))return null
    return hit
  }
  // A surveyed indentation on an ordinary street has its own bounds.
  // Never claim a nearby traffic lane for the neighbouring yard rows.
  const access=bay.streetBay
  if(access){
    const hit=world.nearest(bay.x+u*5.81,bay.z+v*5.81,2.4,s=>s.id===access.id&&driveable(s))
    if(!hit||hit.t<access.from||hit.t>access.to)return null
    const side=hit.s.dx*(bay.z-hit.z)-hit.s.dz*(bay.x-hit.x)
    if(abs(side-access.d)>.12||(u*hit.s.dz-v*hit.s.dx)*side<abs(side)*.999)return null
    return hit
  }
  const hit=world.nearest(bay.x+u*5.81,bay.z+v*5.81,2.4,aisle)
  if(!hit||abs(u*hit.s.dx+v*hit.s.dz)>.17)return null
  return hit
}
export function laneAt(s,t,dir){
  return {...point(s,t,dir*trafficOffset(s)),yaw:atan2(dir*s.dx,-dir*s.dz)}
}
const mix=(a,b,t)=>a+(b-a)*t
export function samplePath(path,d){
  if(d<=0)return path[0]
  if(d>=path.at(-1).at)return path.at(-1)
  let a=0,b=path.length-1
  while(b-a>1){
    const i=(a+b)>>1
    if(path[i].at<d)a=i
    else b=i
  }
  const p=path[a],q=path[b],f=(d-p.at)/(q.at-p.at)
  return {x:mix(p.x,q.x,f),z:mix(p.z,q.z,f),yaw:p.yaw+angle(q.yaw-p.yaw)*f}
}

// Parallel parking follows the rear axle through two tangent arcs. The
// front swings out before the back of the car crosses the side of the bay.
// Arrivals drive a little beyond the space and use this curve in reverse.
function parallelPath(space,{s,t},dir){
  const u=s.dx*dir,v=s.dz*dir
  if(u*sin(space.yaw)-v*cos(space.yaw)<.999)return null
  const road=laneAt(s,t,dir)
  const offset=(road.x-space.x)*v-(road.z-space.z)*u
  if(offset<2.35||offset>3.7)return null
  const radius=4,axle=1.27
  const angle0=Math.acos(1-offset/(2*radius)),advance=2*radius*sin(angle0)
  const run=Math.min(2.35,(dir>0?s.len-t:t)-1.85-advance)
  if(run<.2)return null
  const end=t+dir*(advance+run)
  const path=[{x:space.x,z:space.z,yaw:space.yaw,at:0}]
  function add(p){p.at=path.at(-1).at+gap(p,path.at(-1));path.push(p)}
  const steps=18
  for(let i=1;i<=2*steps;i++){
    const a=angle0*(i<=steps?i:2*steps-i)/steps
    const x=radius*sin(a),y=radius*(1-cos(a))
    const forward=(i<=steps?x:advance-x)-axle*(1-cos(a))
    const left=(i<=steps?y:offset-y)+axle*sin(a)
    add({x:space.x+u*forward+v*left,z:space.z+v*forward-u*left,yaw:road.yaw-a})
  }
  const n=Math.ceil(run/.35)
  for(let j=1;j<=n;j++)add(laneAt(s,end-dir*run*(1-j/n),dir))
  return {path,s,end,dir,length:path.at(-1).at}
}

// The car pulls straight out until the front wheels clear the row. A
// circular quarter-turn approximation meets the tangent of the aisle.
// Reverse parking follows these same centre poses in reverse order.
export function parkingPath(space,hit,dir){
  const {s,t}=hit
  if(dir<0&&s.r.oneway)return null
  if(space.parallel)return parallelPath(space,hit,dir)
  const forward=sin(space.yaw),south=-cos(space.yaw)
  const road=laneAt(s,t,dir)
  const depth=(road.x-space.x)*forward+(road.z-space.z)*south
  const radius=clamp(depth-1.74,2.72,4.35)
  const end=t+dir*(radius+2.35)
  if(depth<4.2||depth>8.6||end<2||end>s.len-2)return null
  const b=laneAt(s,t+dir*radius,dir)
  const length=(b.x-space.x)*forward+(b.z-space.z)*south-radius
  if(length<1.38)return null
  const a={x:space.x+length*forward,z:space.z+south*length,yaw:space.yaw}
  const k=.55228475*radius
  const u={x:a.x+k*forward,z:a.z+k*south},v={x:b.x-k*dir*s.dx,z:b.z-k*dir*s.dz}
  const path=[{x:space.x,z:space.z,yaw:space.yaw,at:0}]
  function add(p){p.at=path.at(-1).at+gap(p,path.at(-1));path.push(p)}
  const steps=Math.ceil(length/.42)
  for(let i=1;i<=steps;i++)add({x:mix(space.x,a.x,i/steps),z:mix(space.z,a.z,i/steps),yaw:space.yaw})
  for(let i=1;i<=19;i++){
    const t=i/19,q=1-t
    const value=j=>q*q*q*a[j]+3*q*q*t*u[j]+3*q*t*t*v[j]+t*t*t*b[j]
    const slope=j=>q*q*(u[j]-a[j])+2*q*t*(v[j]-u[j])+t*t*(b[j]-v[j])
    add({x:value('x'),z:value('z'),yaw:atan2(slope('x'),-slope('z'))})
  }
  for(let i=1;i<=6;i++)add(laneAt(s,end-dir*2.35*(1-i/6),dir))
  return {path,s,end,dir,length:path.at(-1).at}
}

export function approachPath(car,join){
  const n=Math.max(2,Math.ceil(gap(car,join)/.51)),path=[]
  const length=gap(car,join)
  for(let i=0;i<=n;i++){
    const t=i/n
    path.push({x:mix(car.x,join.x,t),z:mix(car.z,join.z,t),
      yaw:car.yaw+angle(join.yaw-car.yaw)*t,at:t*length})
  }
  return path
}

export function lotClear(life,c,q,cars=life.cars,people=life.people){
  if(!canFit(life.world,c,q,q.yaw)||trainImpact(life,c,q,q.yaw))return false
  if(life.hooks.fixture){
    const r=vehicleWidth(c)*.48,l=vehicleLength(c)*.5-r
    const dx=l*sin(q.yaw),dz=-l*cos(q.yaw)
    for(const k of [-1,0,1])if(life.hooks.fixture(q.x+k*dx,q.z+k*dz,r))return false
  }
  for(const other of cars)if(other!==c&&collision(c,q,q.yaw,other))return false
  const player=life.player
  const shape={x:q.x,z:q.z,yaw:q.yaw,model:c.model,variant:c.variant}
  if(!player.hidden&&!player.car&&!player.passenger&&insideCar(player,shape,.58))return false
  for(const n of people){
    if(n.hp<=0||n.ground>2.65||n.gesture==='down'||distance2(n,q)>32)continue
    const motor=n.scooter?.ai?.proxy
    if(motor?collision(c,q,q.yaw,motor):insideCar(n,shape,.46))return false
  }
  return true
}

export function clearPath(life,c,path){
  const origin=path[0],distance=path.at(-1).at
  const cars=life.cars.filter(other=>other!==c&&distance2(origin,other)<(distance+9)**2)
  const people=life.people.filter(n=>distance2(origin,n)<(distance+5)**2)
  for(const q of path)if(!lotClear(life,c,q,cars,people))return false
  return true
}
