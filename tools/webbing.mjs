import {Cast} from '../src/render/people.js'
import {writeFileSync} from 'node:fs'
import library from '../public/actors-v6.json' with {type:'json'}

// Build a small set of garment outlines offline, directly from the high
// resolution Blender rest meshes. Each pose can reuse the same webbing
// with its own torso rig, even on a mobile low-poly occupant.
const cast=new Cast(library)
function section(skin){
  const {g,pivots}=cast.model(skin,-1,0)
  const {position,skinIndex}=g.attributes
  const p=pivots.torso
  const triangles=[]
  for(let n=0;n<g.index.count;n+=3){
    const i=g.index.array[n],j=g.index.array[n+1],k=g.index.array[n+2]
    if(skinIndex.getX(i)!==0)continue
    const a=position.getX(i),b=position.getY(i),c=position.getZ(i)
    const ax=position.getX(j)-a,ay=position.getY(j)-b,az=position.getZ(j)-c
    const bx=position.getX(k)-a,by=position.getY(k)-b,bz=position.getZ(k)-c
    const d=ax*by-ay*bx
    if(Math.abs(d)<1e-10)continue
    triangles.push([a-p.x,b-p.y,c-p.z,ax,ay,az,bx,by,bz,1/d])
  }
  return function(x,y){
    let z=Infinity
    for(const [a,b,c,ax,ay,az,bx,by,bz,d] of triangles){
      const u=((x-a)*by-(y-b)*bx)*d
      if(u<0||u>1)continue
      const v=((y-b)*ax-(x-a)*ay)*d
      if(v<0||u+v>1)continue
      z=Math.min(z,c+az*u+bz*v)
    }
    return Math.max(-242,Math.min(0,Math.floor(z*1000)))
  }
}
function depth(skin){
  const at=section(skin)
  const size=library.parts[library.skins[skin+'.0'].armR].p[0]>.18
  const half=size?177:156
  const cut=(s,i,hip=false)=>{
    const t=i/16
    const x=(hip?-.96+1.92*t:-.92+1.701*t)*half
    const y=hip?11+39*Math.sin(Math.PI*t):32+t*452
    let z=0
    for(let j=-1;j<2;j++){
      const u=x+j*(hip?0:18),v=y+j*(hip?17:-11)
      z=Math.min(z,at(s*u*.001,v*.001))
    }
    return z
  }
  const lines=[]
  for(const s of [-1,1])for(const hip of [false,true])lines.push(Array.from({length:17},(_,i)=>cut(s,i,hip)))
  return [half,...lines]
}
const result={}
for(const skin of Object.keys(library.facePivots)){
  const [half,r,l,b,z]=depth(skin)
  if(process.env.LOG)console.log(skin,half,r.join(' '),' | ',l.join(' '))
  result[skin]=[half,r,l,b,z]
}
writeFileSync('src/vehicles/restraints.json',JSON.stringify(result)+'\n')
