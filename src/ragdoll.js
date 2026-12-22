// Fixed-step position-based dynamics in world metres. The rig uses the same
// bind offsets as tools/actors.py. Inverse masses make the torso lead a fall.
import { insideCar,vehicleLength,vehicleWidth,clamp } from './life/math.js'
import {nearTower} from './geo/beach.js'
const step=1/60
const span=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const smooth=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
export function fall(n,dx,dz,speed=0,kind='car'){
  if(n.ragdoll)return
  const impulse=kind==='car'?clamp(.53*speed,1.42,10.8):kind==='fist'?2.35:1.04
  const launch=kind==='car'?clamp(.21*speed,.36,3.8):.1
  const mag=Math.hypot(dx,dz)||1
  dx/=mag;dz/=mag
  const s=Math.sin(n.yaw||0),c=Math.cos(n.yaw||0)
  const spin=clamp(dx*c+dz*s,-1,1)*.52+.18*Math.cos(3.71*n.z)
  const points={},links=[],nodes=[]
  function part(key,x,y,z,r,m){
    const gain=kind==='car'?1.31-.38*y:.14+y*.71
    const px=n.x+x*c-z*s,pz=n.z+x*s+z*c,py=(n.y||0)+y
    const side=Math.sign(x)
    const energy=clamp(.29+impulse*.155,.36,1.34)
    const arm=key.startsWith('hand')?1:key.startsWith('elbow')?.52:0
    const leg=key.startsWith('foot')?1:key.startsWith('knee')?.55:0
    const spread=energy*side*(arm*(1.64+.31*side)+leg*.72)
    const shift=energy*side*(leg*1.25-arm*.87)
    const lift=launch*(1.31-y*.33)+energy*(arm*(.56+.31*side)+leg*(.43-.28*side))
    const vx=(gain*dx+x*spin*dz)*impulse+spread*c+shift*s
    const vz=(gain*dz-x*spin*dx)*impulse+spread*s-shift*c
    const p={x:px,y:py,z:pz,ox:px-step*vx,oy:py-step*lift,oz:pz-step*vz,r,w:1/m}
    nodes.push(p);points[key]=p
  }
  function link(k,l,min,max,kappa=1){
    const a=points[k],b=points[l],d=span(a,b)
    links.push({a,b,min:min??d,max:max??d,kappa:kappa/(a.w+b.w)})
  }
  part('pelvis',0,.947,0,.148,11)
  part('chest',0,1.346,0,.158,10)
  part('neck',0,1.583,.009,.094,3.2)
  part('head',0,1.7,0,.128,4.6)
  link('pelvis','chest')
  link('chest','neck')
  link('neck','head')
  link('pelvis','neck',.586,.637)
  link('chest','head',.313,.356)
  for(const k of ['L','R']){
    const a=k==='L'?-1:1
    const h='hip'+k,l='knee'+k,f='foot'+k,u='shoulder'+k,e='elbow'+k,w='hand'+k
    part(h,a*.091,.947,0,.113,4.8)
    part(l,a*.091,.521,-.025,.089,4.3)
    part(f,a*.091,.106,0,.084,2.1)
    part(u,a*.193,1.447,0,.107,3.2)
    part(e,a*.226,1.181,.032,.069,2.1)
    part(w,a*.245,.888,-.052,.063,1.3)
    link('pelvis',h);link('chest',h)
    link('chest',u);link('neck',u);link('pelvis',u)
    link(u,h);link(u,'head',.26,.345)
    link(u,e);link(e,w);link(h,l);link(l,f)
    // Bounds on shoulder-to-wrist and hip-to-ankle limit hinge flexion.
    link(u,w,.155,.575)
    link(h,f,.242,.844)
    link(l,'pelvis',.363,.53);link(l,'chest',.42,.854)
    link(e,'chest',.205,.481);link(w,'chest',.205,.803)
    link(w,'head',.16,.94);link(w,'pelvis',.16,1.15)
    link(f,'pelvis',.25,.931)
  }
  link('shoulderR','shoulderL')
  link('hipR','hipL')
  link('shoulderR','hipL');link('shoulderL','hipR')
  link('kneeR','kneeL',.17,.82);link('footR','footL',.135,1.37)
  n.ragdoll={points,nodes,links,elapsed:0,carry:0,weight:0,recovering:false,still:0}
  n.speed=0
  n.gesture='down'
  n.speaking=false
}

function satisfy({a,b,min,max,kappa}){
  const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z
  const d=Math.sqrt(x*x+y*y+z*z)
  if(d<1e-8||d>=min&&d<=max)return
  const f=(d-(d<min?min:max))*kappa/d
  a.x+=a.w*x*f;a.y+=a.w*y*f;a.z+=a.w*z*f
  b.x-=b.w*x*f;b.y-=b.w*y*f;b.z-=b.w*z*f
}
// A capsule around the trunk keeps wrists and elbows out of the rib cage.
// The back vector is recomputed from the rotating shoulder line and spine.
function armLimits(p){
  const c=p.pelvis,h=p.neck,r=p.shoulderR,l=p.shoulderL
  const u=h.x-c.x,v=h.y-c.y,w=h.z-c.z,dd=u*u+v*v+w*w||1
  const x=r.x-l.x,y=r.y-l.y,z=r.z-l.z
  const bx=y*w-z*v,by=z*u-x*w,bz=x*v-y*u
  const length=Math.hypot(bx,by,bz)||1
  const shoulderSpan=Math.hypot(x,y,z)||1
  const apply=(joint,shoulder,side,isElbow)=>{
    const along=clamp(((joint.x-c.x)*u+(joint.y-c.y)*v+(joint.z-c.z)*w)/dd,0,1)
    const dx=joint.x-c.x-along*u,dy=joint.y-c.y-along*v,dz=joint.z-c.z-along*w
    const d=Math.hypot(dx,dy,dz)||.001
    const radius=(isElbow?.243:.224)+.018*along
    if(d<radius){
      const t=(radius-d)/d
      joint.x+=dx*t;joint.y+=dy*t;joint.z+=dz*t
    }
    if(!isElbow)return
    const rear=((joint.x-shoulder.x)*bx+(joint.y-shoulder.y)*by+(joint.z-shoulder.z)*bz)/length
    // At 0.27 m limb length, 0.243 m posterior travel allows about 64°.
    const delta=Math.max(0,rear-.243)/length
    const lateral=side*((joint.x-c.x)*x+(joint.y-c.y)*y+(joint.z-c.z)*z)/shoulderSpan
    const push=side*Math.max(0,.172-lateral)/shoulderSpan
    joint.x+=push*x-delta*bx
    joint.y+=push*y-delta*by
    joint.z+=push*z-delta*bz
  }
  apply(p.elbowL,l,-1,true);apply(p.elbowR,r,1,true)
  apply(p.handL,l,-1,false);apply(p.handR,r,1,false)
}
function collideVehicle(p,c){
  if(!insideCar(p,c,p.r))return
  const sin=Math.sin(c.yaw),cos=Math.cos(c.yaw),rx=p.x-c.x,rz=p.z-c.z
  const side=rx*cos+rz*sin,long=rx*sin-rz*cos
  const gapX=vehicleWidth(c)*.5+p.r-Math.abs(side),gapZ=vehicleLength(c)*.5+p.r-Math.abs(long)
  const roof=c.transit?3.08:c.variant===2?2.16:1.44
  const edge=c.transit?roof:(long>0?.89:1.03)
  const top=edge+(roof-edge)*smooth((gapZ-.57)*1.11)+p.r
  if(p.y>=top)return
  if(top-p.y<=Math.min(gapX,gapZ)+.08){
    p.y=top;p.oy=Math.min(top,Math.max(p.oy,top-.009))
    const roll=step*(c.speed||0)
    // Sloping body panels and limited tyre-to-cloth friction let a body
    // slide off the nearer edge. Avoid gluing the ragdoll to a moving hood.
    const slide=step*clamp(side*4.5,-1,1)*clamp(Math.abs(roll)*19,.27,1.63)
    const friction=Math.abs(roll)>.011?.048:.15
    p.ox+=(p.x-p.ox-roll*.68*sin-slide*cos)*friction
    p.oz+=(p.z-p.oz+roll*.68*cos-slide*sin)*friction
  }else if(gapX<gapZ){
    const u=gapX*(side<0?-1:1)
    p.x+=u*cos;p.z+=u*sin
  }else{
    const v=gapZ*(long<0?-1:1)
    p.x+=v*sin;p.z-=v*cos
  }
}
function collide(p,world,cars){
  for(const c of cars)collideVehicle(p,c)
  // Slide along either face instead of teleporting through a corner.
  if(world.blocked(p.x,p.z,p.r)){
    if(!world.blocked(p.x,p.oz,p.r))p.z=p.oz
    else if(!world.blocked(p.ox,p.z,p.r))p.x=p.ox
    else {p.x=p.ox;p.z=p.oz}
  }
  if(p.y<p.r){
    p.y=p.r
    p.oy=p.y+Math.min(.012,(p.oy-p.y)*.105)
    p.ox+=(p.x-p.ox)*.37;p.oz+=(p.z-p.oz)*.37
  }else if(p.y>3.1){
    const h=world.clearance?.(p.x,p.z,p.r)??Infinity
    if(p.y>h-p.r)p.y=p.oy=h-p.r
  }
}
function integrate(r,world,cars){
  const {nodes,links}=r
  for(const p of nodes){
    const x=p.x,y=p.y,z=p.z
    p.x+=clamp((x-p.ox)*.993,-.26,.26)
    p.y+=clamp((y-p.oy)*.996,-.26,.26)-9.81*step*step
    p.z+=clamp((z-p.oz)*.993,-.26,.26)
    p.ox=x;p.oy=y;p.oz=z
  }
  for(let i=0;i<6;i++){
    for(const l of links)satisfy(l)
    if(i===1||i===3||i===4)armLimits(r.points)
    if(i===2||i===5)for(const p of nodes)collide(p,world,cars)
  }
  const moving=nodes.some(p=>(p.x-p.ox)**2+(p.y-p.oy)**2+(p.z-p.oz)**2>.000004)
  r.still=moving?0:r.still+1
}
export function simulate(n,dt,world,life){
  const r=n.ragdoll
  if(!r)return
  if(r.recovering){
    r.u+=dt/.85
    r.weight=1-smooth(r.u)
    if(r.u>=1){n.ragdoll=null;n.gesture='idle';n.rejoin=true}
    return
  }
  r.elapsed+=dt
  r.weight=smooth(r.elapsed/.13)
  const raised=n.ground>0&&(n.ground===world.bluesTower?.height||nearTower(n.x,n.z)&&world.sites?.beach)
  // The integrator works in local vertical coordinates. A roof or the
  // spiral tower must use the current walking surface, not street level.
  const stage=raised?{
    blocked:(x,z,r)=>world.blocked(x,z,r,n.ground)||Math.abs(world.floor(x,z,n.ground)-n.ground)>.444,
    clearance:(x,z,r)=>world.clearance(x,z,r,n.ground)-n.ground
  }:world
  const cars=life.cars.filter(c=>(c.x-n.x)**2+(c.z-n.z)**2<(c.transit?81:32)&&
    (!raised||n.ground<(c.ground||0)+2.4))
  if(r.still<18||cars.some(c=>Math.abs(c.speed)>.38)){
    r.carry+=Math.min(.1,dt)
    while(r.carry>=step){integrate(r,stage,cars);r.carry-=step}
  }
  const {pelvis,shoulderL:a,shoulderR:b}=r.points
  n.x=pelvis.x;n.z=pelvis.z;n.y=0
  if(raised)n.ground=world.floor(n.x,n.z,n.ground)
  if(n.hp>0 && r.elapsed>1.08 && (!n.down||life.time>=n.down-.85)&&pelvis.y<.46){
    if(cars.some(c=>insideCar(n,c,.34))){n.down=life.time+1;return}
    const safe=stage.blocked(n.x,n.z,.32)?world.safe(n.x,n.z,.32,raised?n.ground:0):n
    n.x=safe.x;n.z=safe.z
    if(raised)n.ground=world.floor(n.x,n.z,n.ground)
    n.yaw=Math.atan2(b.z-a.z,b.x-a.x)
    r.u=0;r.recovering=true
    n.down=life.time+.86
  }
}
