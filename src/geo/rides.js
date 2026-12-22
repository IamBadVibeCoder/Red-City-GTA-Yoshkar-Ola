import {parkPoint,avenue} from './park.js'

// OSM tags identify the location and general kind. The specific machines
// on unsigned ride points are an interpretation using local photographs.
const spec=[
  ['train',39.9,-171.8,-.611,4.76,2.54,1.66,14004367185,'Детская горка'],
  ['castle',26.94,-160.9,.213,4.84,3.126,4.72,0,'Батутный городок'],
  ['ropes',21,-428.7,.351,7.44,6.17,6.08,14426047855,'Верёвочный парк'],
  ['chairs',59.5,-397.2,.343,7.13,7.13,2.45,14102268346,'Карусель'],
  ['booth',104.8,-410.4,.258,1.47,1.15,3.12,14102268363,'Касса аттракционов'],
  ['glider',115,-367.4,.35,6.54,6.54,3.31,0,'Весёлый планер'],
  ['circle',172.1,-407.7,.351,9.96,9.96,2.15,0,'Волна'],
  ['arm',192.8,-415,.351,5.64,7.61,4.58,14102268368,'Эпицикл']
]
export const rides=spec.map(([key,x,z,ang,A,B,h,ref,name])=>({key,x,z,ang,A,B,h,ref,name,c:Math.cos(ang),s:Math.sin(ang)}))
export const parkBoards=[
  {...parkPoint(270,8.36),ang:avenue.angle+Math.PI},
  {...parkPoint(205,-8),ang:avenue.angle},
  {x:124,z:-390,ang:.27+Math.PI}
]
const local=(p,u,d)=>({x:p.x+p.c*u-p.s*d,z:p.z+p.s*u+p.c*d})
export const ridePaths=[
  [32.43,-424.5,29.3,-425.3,1.837],[76.5,-376,61.65,-389.69,2.77],
  [80.8,-390.15,66.43,-395.2,2.79],[101.8,-399.7,104.8,-410.4,4.14],
  [117.16,-376.2,114.95,-366.37,2.326],[115,-367.4,128.31,-366.32,2.063],
  [85.2,-404.3,130,-392.1,4.76],[128.4,-369.63,130,-392.1,3.98],
  [130,-392.1,181.6,-384.2,4.72],[181.6,-384.2,192.8,-415,3.83],
  [181.6,-384.2,185.77,-398.24,2.13],[185.77,-398.24,176.8,-400.28,2.81]
]
export function rideClearance(x,z,r){
  if(x< -18||x>217||z< -453||z> -134)return false
  for(const p of rides){
    const u=x-p.x,v=z-p.z
    if(Math.abs(u*p.c+v*p.s)<p.A+2.32+r&&Math.abs(v*p.c-u*p.s)<p.B+2.32+r)return true
  }
  for(const [a,b,u,v,d] of ridePaths){
    const dx=u-a,dz=v-b,t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)))
    if((a+t*dx-x)**2+(b+t*dz-z)**2<(r+d*.5)**2)return true
  }
  for(const p of parkBoards)if((x-p.x)**2+(z-p.z)**2<(2.1+r)**2)return true
  return false
}
export function amusements(world){
  world.sites.rides=rides
  const post=(p,r,top)=>world.layers.fixed.insert({x:p.x,z:p.z,r,top,park:true},p.x,p.z,p.x,p.z,5+r)
  function wall(a,b,r,top){
    const dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz)
    const s={a,b,len,dx:dx/len,dz:dz/len}
    world.layers.fixed.insert({s,r,top,park:true},a.x,a.z,b.x,b.z,5+r)
  }
  for(const p of rides){
    const {A,B,h,key}=p
    if(key==='chairs'||key==='circle'||key==='glider'){
      post(p,A,1.129)
      post(p,1.19,key==='chairs'?8.22:h)
    }else if(key==='train'){
      wall(local(p,-A+B,0),local(p,A-B,0),B,1.046)
    }else if(key==='ropes'){
      // Leave both routes through the elevated climbing course open.
      for(const u of [-A,0,A])for(const d of [-B,B])post(local(p,u,d),.236,6.4)
      wall(local(p,-A,-B+1),local(p,-A,-B+4.41),1.237,6.3)
    }else{
      const cover=key==='arm'?.73:h
      const xspan=A>B,U=Math.abs(A-B),R=Math.min(A,B)
      wall(local(p,xspan?-U:0,xspan?0:-U),local(p,xspan?U:0,xspan?0:U),R,cover)
      for(const k of [-1,1])wall(local(p,k*A,-B),local(p,k*A,B),.075,cover)
      for(const k of [-1,1])wall(local(p,-A,k*B),local(p,A,k*B),.075,cover)
      if(key==='arm')for(const k of [-1,1])post(local(p,3.3*k,0),.55,5.461)
    }
  }
  for(const p of parkBoards){
    const q={...p,c:Math.cos(p.ang),s:Math.sin(p.ang)}
    wall(local(q,-1.352,0),local(q,1.352,0),.138,2.44)
  }
}
