import {elevation} from './elevation.js'

// District vertices and the collision world share foundation-relative heights.
// Fit a single plane to the corners. The roof can be a large unsplit triangle,
// so sampling the terrain independently per brick would tear the eaves apart.
const planes=new WeakMap()
const skirt=3.62
function measure(b){
  if(!(b.h>=6.3)||!b.addr||!b.p?.length||b.holes?.length||b.base||b.volumes||b.spans?.length||
    b.groundWings||b.wingHeights||b.parts?.length||b.openShelter||b.forecourtRoof||b.quayRow||b.shoreHouse||
    !(b.bath49||b.porches?.length||b.suburbHome||b.levels>=3&&b.p.length===8))return null
  const p=b.p,n=p.length/2
  let x=0,z=0
  for(let i=0;i<p.length;i+=2){x+=p[i];z+=p[i+1]}
  x/=n;z/=n
  const h=elevation(x,z)
  let xx=0,xz=0,zz=0,xy=0,zy=0
  for(let i=0;i<p.length;i+=2){
    const u=p[i]-x,v=p[i+1]-z,y=elevation(p[i],p[i+1])-h
    xx+=u*u;xz+=u*v;zz+=v*v;xy+=u*y;zy+=v*y
  }
  const det=xx*zz-xz*xz
  if(!(det>.01))return null
  const dx=(xz*zy-zz*xy)/det,dz=(xz*xy-xx*zy)/det
  const grade=Math.hypot(dx,dz)
  if(grade<.012)return null
  let lo=Infinity,hi=-Infinity
  for(let i=0;i<p.length;i+=2){
    const v=dx*(p[i]-x)+dz*(p[i+1]-z)
    lo=Math.min(lo,v);hi=Math.max(hi,v)
  }
  if(hi-lo<.35)return null
  // Leave the entire street level unchanged. Limit the change in storey
  // height and keep a single linear plane even along very long buildings.
  const span=b.h-skirt,reach=(hi-lo)*.5+grade*1.6
  const k=Math.min(1,.18*span/reach,.09/grade)
  return {x,z,dx:k*dx,dz:k*dz,base:-k*(lo+hi)*.5,scale:1/Math.min(span,Math.max(1.7,k*reach/.18))}
}
export function foundation(b){
  let plane=planes.get(b)
  if(plane===undefined){plane=measure(b);planes.set(b,plane)}
  return plane
}
export function floorShift(plane,x,y,z){
  if(y<=skirt)return 0
  const delta=(x-plane.x)*plane.dx+(z-plane.z)*plane.dz+plane.base
  return delta*Math.min(1,(y-skirt)*plane.scale)
}
// A point in a split wing shares the grade of its own stairwell.
// The coarse parent check must admit even the highest corner. A second
// check against the actual polygon below resolves the exact height.
export function wingHeight(v,x,z){
  if(v.pitchedWing){
    const {c,s,mid,half}=v.pitchedWing
    return v.h+v.roofHeight*Math.max(0,1-Math.abs(z*c-x*s-mid)/half)
  }
  return v.terrace38?cappedHeight(v,x,z):v.h
}
export function cappedHeight(b,x,z){
  if(b.ridgeLimit)return b.ridgeLimit
  const plane=foundation(b)
  return plane?b.h+floorShift(plane,x,b.h,z):b.h
}
