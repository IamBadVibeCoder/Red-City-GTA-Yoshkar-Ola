import {arcRail,arcFoot,railing,waterline} from './quay.js'

// The custom concrete apron is cut out of the ordinary shore mesh.
// The diagonal of each quad runs from the first rim vertex to the
// second toe vertex, as in render/quay.retainingWall.
export const rims=[...arcRail.slice(0,-1),...railing]
export const toes=[...arcFoot.slice(0,-1),...waterline]
export const rim=-.012,toe=-3.25
const tiles=new Map()
const key=(x,z)=>Math.floor(x/32)*65536+Math.floor(z/32)

function triangle(a,b,c,upper){
  const u=b.x-a.x,v=b.z-a.z,dx=c.x-a.x,dz=c.z-a.z
  const area=u*dz-v*dx
  if(Math.abs(area)<1e-7)return
  const grade=Math.abs((rim-toe)/area)*Math.hypot(u,v)
  const face={a,u,v,dx,dz,area,upper,grade}
  const l=Math.floor(Math.min(a.x,b.x,c.x)/32),r=Math.floor(Math.max(a.x,b.x,c.x)/32)
  const t=Math.floor(Math.min(a.z,b.z,c.z)/32),d=Math.floor(Math.max(a.z,b.z,c.z)/32)
  for(let i=l;i<=r;i++)for(let j=t;j<=d;j++){
    const id=key(i*32,j*32)
    if(!tiles.has(id))tiles.set(id,[])
    tiles.get(id).push(face)
  }
}
for(let i=1;i<rims.length;i++){
  triangle(rims[i-1],rims[i],toes[i],true)
  triangle(toes[i-1],toes[i],rims[i-1],false)
}

export function quayLevel(x,z,info){
  const list=tiles.get(key(x,z))
  if(!list)return
  for(const {a,u,v,dx,dz,area,upper,grade} of list){
    const rx=x-a.x,rz=z-a.z
    const s=(rx*dz-rz*dx)/area,t=(u*rz-v*rx)/area
    if(t< -1e-7||s< -1e-7||t+s>1.0000001)continue
    if(info){
      info.style=1
      info.quay=grade<=1.2
    }
    return rim+(toe-rim)*(upper?t:1-t)
  }
}
