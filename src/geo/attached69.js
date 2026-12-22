import rows from './attached69.json' with {type:'json'}
import {edge} from './blocks.js'

// Collinearity alone would also catch opposite sides of a passage.
// Require the full overlap to touch and the faces to be opposed.
export function sharedWall(e,f){
  if(e.length<4||f.length<4||e.nx*f.nx+e.nz*f.nz>-.9995)return 0
  const base=(f.x-e.x)*e.nz-(f.z-e.z)*e.nx
  const lo=Math.max(0,base-f.length),hi=Math.min(e.length,base)
  if(hi-lo<4||hi-lo<.51*Math.min(e.length,f.length))return 0
  for(const u of [lo,hi]){
    const p=e.point(u)
    if(Math.abs((p.x-f.x)*f.nx+(p.z-f.z)*f.nz)>=.129)return 0
  }
  return hi-lo
}

export function attached69(w){
  if(w.sourceSha256!==rows.source)return
  for(const [id,parent,i,j,span] of rows.rows){
    const a=w.buildings[id],b=w.buildings[parent]
    if(a?.id!==id||b?.id!==parent||a.attached69||!b.addr||b.levels<3||b.parts||
      a.type!=='yes'||a.levels>2||a.name||a.addr||a.doors.length||a.porches?.length||
      a.material||a.structure||a.roofShape||a.color||a.roof||a.spans||a.parts||a.plot||
      a.sombathei||a.frontDoors||i*2>=a.p.length||j*2>=b.p.length)continue
    const overlap=sharedWall(edge(a.p,i),edge(b.p,j))
    if(Math.abs(overlap-span)<.006)a.attached69={i,parent,j,material:b.structure||b.material}
  }
}
