import {sections} from './foreshore.js'

// Central Beach. The mapped semicircular stair (segments 88521–88530)
// ends at the path south-east of the tower. Follow it in reverse up to
// the observation deck. Height disambiguates the open area underneath.
const {abs,sin,cos,hypot,atan2,PI,min,max}=Math
const TAU=2*PI
const x0=600.25,z0=913.75,initial=.563
export const tower={x:x0,z:z0,inner:1.824,outer:3.119,top:6.2,first:1.979,
  second:2.41,last:4.389,exit:5.258,steps:18,middle:3.1,centre:2.472}
export const nearTower=(x,z)=>abs(x-x0)<5&&abs(z-z0)<5
export const towerAt=(t,r=tower.centre)=>({x:x0+r*cos(initial-t),z:z0+r*sin(initial-t)})
export const towerPosts=[.97,2.50,4.104,5.666].map(t=>towerAt(t,1.601))
export function towerAngle(x,z){
  const t=initial-atan2(z-z0,x-x0)
  return t<0?t+TAU:t
}
export function towerStair(t,skin){
  const {first,second,last,steps,middle,top}=tower
  if(t>last)return top
  if(t>=first&&t<=second)return middle
  const k=t<first?t/first:(t-second)/first
  return (t<first?0:middle)+middle*(skin?(Math.floor(min(k*steps,steps-.00001))+.5)/steps:k)
}
export function towerFloor(x,z,previous,skin=false){
  const d=hypot(x-x0,z-z0)
  if(d>tower.outer)return 0
  const t=towerAngle(x,z),skinY=skin?.022:0
  if(d<tower.inner)return previous>5.55?tower.top+skinY:0
  if(t>tower.exit)return 0
  const h=towerStair(t,skin)
  if(previous<1.6&&h>2.66)return 0
  return h+skinY
}
export function towerClearance(x,z,ground){
  const d=hypot(x-x0,z-z0)
  if(d>tower.outer+.04)return Infinity
  if(ground>1.59)return d<=2.926?9.097:Infinity
  if(d<tower.inner)return 2.826
  const t=towerAngle(x,z),h=towerStair(t,false)
  return t<tower.exit&&h>=2.66?h-.184:Infinity
}
function nearPillar(x,z,r){
  for(const p of towerPosts)if((x-p.x)**2+(z-p.z)**2<(r+.156)**2)return true
  return false
}
export function towerSolid(x,y,z,r=0){
  const d=hypot(x-x0,z-z0)
  if(d>tower.outer+.084+r)return false
  if(nearPillar(x,z,r)&&y<=9.178)return true
  if(y>=9.097&&d<2.926&&y<9.888)return true
  if(d<tower.inner+r&&y>=2.82&&y<=tower.top)return true
  const t=towerAngle(x,z),h=towerStair(t)
  const cut=t>=tower.last-.055&&t<tower.exit
  if(t<tower.exit&&d>=tower.inner-r){
    if(y>=h-.184&&y<h+.05)return true
    if(abs(d-tower.outer)<.054+r&&y>=h-.1&&y<h+1.09)return true
    if(t>tower.exit-.036&&y>h-.13&&y<h+1.09)return true
  }
  if(!cut&&abs(d-tower.inner)<.055+r&&(
    y>tower.top&&y<tower.top+1.044||t<tower.last&&y>=h-.1&&y<h+1.09))return true
  return false
}
export function towerLimit(x,z,r,ground,vehicle,rayHeight){
  const d=hypot(x-x0,z-z0)
  if(d>tower.outer+r+.096)return false
  if(rayHeight)return towerSolid(x,rayHeight,z,min(.127,r))
  if(vehicle)return d<tower.outer+r
  if(nearPillar(x,z,r))return true
  const t=towerAngle(x,z),h=towerStair(t)
  if(ground>5.53){
    const landing=t>=tower.last-.055&&t<tower.exit
    if(!landing&&abs(d-tower.inner)<r+.053)return true
    if(t>=tower.exit-r*.41&&t<tower.exit+r*.41&&d>=tower.inner)return true
    if(d<tower.inner)return false
  }
  if(ground<1.6&&h>=2.66)return false
  if(t>tower.exit)return false
  if(abs(d-tower.outer)<r+.054||abs(d-tower.inner)<r+.054&&t<tower.last-.055)return true
  return false
}

export function beachIndex(w){
  const b=w.buildings[30670]
  if(!b||b.x!==x0||b.z!==z0||w.segments[88521]?.r.type!=='steps')return
  b.beachTower=true
  w.sites.beach=b
  w.segments[88521].r.beachStair=true
  const fixed=w.layers.fixed
  // Follow the surveyed high bank rather than a straight row across
  // the swimming water. The individual parasols are estimates.
  b.shades=sections(w.areas[2392])[0].slice(323,344).map(p=>({
    x:p.u+.65*(p.u-p.x),z:p.v+.65*(p.v-p.z),
    angle:atan2(p.v-p.z,p.u-p.x)+PI/2
  }))
  for(const p of b.shades){
    const o={x:p.x,z:p.z,r:.061,top:2.165}
    fixed.insert(o,p.x,p.z,p.x,p.z,4)
  }
  // Three walls with a half-width return. The open part remains
  // usable on foot. Each segment matches an actual panel.
  const panels=b.screens=[]
  for(const [x,z,a] of [[553.5,865,.69],[558,895,.41],[577,884,.36],[603,896,.21],[638,891,.24],[654,899,-.6],[669,877,-.44]]){
    const point=(u,d)=>({x:x+u*cos(a)-d*sin(a),z:z+u*sin(a)+d*cos(a)})
    const pts=[point(-.99,.86),point(-.99,-.86),point(.99,-.86),point(.99,.86),point(.019,.86)]
    for(let i=1;i<pts.length;i++){
      const a=pts[i-1],b=pts[i],len=hypot(a.x-b.x,a.z-b.z)
      const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
      fixed.insert({s,r:.047,top:2.09},a.x,a.z,b.x,b.z,4)
      panels.push(s)
    }
  }
  // Benches on the outside of the two straight footways.
  for(const [id,d,u] of [[49147,-2.16,7.17],[49147,-2.16,14.07],[49150,2.14,8.35],[49150,2.14,16.35]]){
    const s=w.segments[id],p={x:s.a.x+s.dx*u-s.dz*d,z:s.a.z+s.dz*u+s.dx*d,
      angle:atan2(s.dz,s.dx)+(d>0?PI:0)}
    w.benches.push(p)
    w.layers.benches.insert(p,p.x,p.z)
  }
}
