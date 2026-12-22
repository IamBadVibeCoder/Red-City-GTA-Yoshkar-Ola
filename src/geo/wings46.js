import records from './wing-layout46.json' with {type:'json'}
import {edge} from './blocks.js'

// The child outlines share all exterior corners with the old building.
// Some endpoints were rounded to a different decimetre on export. Move
// only these to the exact parent wall. Never move the parent or a door.
function partition(b,box,rows){
  const high=Math.max(...rows.map(([h])=>h)),volumes=[]
  // Sverdlova 49А has an OSM height of 46 metres. Preserve the existing
  // 14-floor upper limit shared by camera and collision at that address.
  if(Math.abs(high-b.h)>1.2&&!(b.id===23539&&high===46&&b.h===43.9))return
  for(const [k,[h,snap,faces]] of rows.entries()){
    const raw=b.parts[k]
    if(raw?.h!==h||raw.base||raw.roofHeight||raw.p.length!==2*faces.length)return
    const p=raw.p.slice()
    for(let i=0;i<snap.length;i+=2){
      const offset=snap[i]*2,e=edge(b.p,snap[i+1])
      const x=p[offset]-e.x,z=p[offset+1]-e.z,u=x*e.nz-z*e.nx
      if(!(u>=0&&u<=e.length&&Math.abs(x*e.nx+z*e.nz)<=.18))return
      p[offset]=e.x+u*e.nz
      p[offset+1]=e.z-u*e.nx
    }
    const levels=h===high?b.levels:h<=5?1:Math.max(1,Math.round(h/3.1))
    // A height in full metres denotes a measured rather than a floor-
    // derived eave. Keep the 5 m shop on Chavayna as a single storey.
    const top=h===high?b.h:h===levels*31/10?(31*levels+5)/10:h
    const part={...b,...box(p),p,h:top,levels,
      roofShape:'flat',parts:[],doors:[],porches:[],party:{},outerWall:faces}
    volumes.push(part)
  }
  for(const part of volumes){
    for(const [j,id] of part.outerWall.entries()){
      if(id<0){
        const neighbour=volumes[-id-1]
        if(!neighbour||neighbour===part)return
        part.party[j]=neighbour.h
      }else{
        const a=edge(b.p,id),e=edge(part.p,j)
        if(!(e.length>.095&&a.nx*e.nx+a.nz*e.nz>.99999))return
        for(const t of [0,e.length]){
          const q=e.point(t),x=q.x-a.x,z=q.z-a.z,u=x*a.nz-z*a.nx
          if(!(Math.abs(x*a.nx+z*a.nz)<.002&&u>=-.002&&u<=a.length+.002))return
        }
      }
    }
  }
  return volumes
}
function assign(volumes,d){
  const a=d.porch||d
  let best,dist=.17
  for(const part of volumes)for(const [i,index] of part.outerWall.entries()){
    if(index<0)continue
    const e=edge(part.p,i)
    if(e.nx*a.nx+e.nz*a.nz<.96)continue
    const u=(a.x-e.x)*e.nz-(a.z-e.z)*e.nx,q=e.point(Math.max(0,Math.min(e.length,u)))
    const delta=Math.hypot(a.x-q.x,a.z-q.z)
    if(delta>=dist)continue
    best=part
    dist=delta
  }
  if(!best)return false
  best.doors.push(d)
  if(d.porch)best.porches.push(d.porch)
  return true
}

// New map sheets assign IDs at runtime. Check the actual outline and
// heights, not its append position, when called with a local survey.
export function installWings(b,box,[,height,x,z,rows]){
  if(!b||b.volumes||b.base||b.spans?.length||b.holes?.length||b.parts?.length!==rows.length||
    b.p[0]!==x||b.p[1]!==z||b.h!==height||b.roofShape&&b.roofShape!=='flat'||b.roofHeight)return false
  const volumes=partition(b,box,rows)
  if(!volumes||!b.doors.every(d=>assign(volumes,d)))return false
  // The door remains attached to the original stairwell and floor plan.
  // Its position and normal are used directly for the exterior fixture.
  b.volumes=volumes
  b.wingHeights=Math.min(...volumes.map(v=>v.h))
  return true
}

export function wingBlocks(w,box){
  for(const row of records)installWings(w.buildings[row[0]],box,row)
}

// Late entrance surveys must retain the parent address and its door IDs.
// The volumes predate those corrections, so rebuild only their door lists.
export function refreshWingDoors(b){
  if(!b.volumes)return
  const parts=b.volumes.map(({p,outerWall})=>({p,outerWall,doors:[],porches:[]}))
  if(!b.doors.every(d=>assign(parts,d)))return
  for(const [i,v] of b.volumes.entries()){
    v.doors=parts[i].doors
    v.porches=parts[i].porches
    v.suburbHome=b.suburbHome
  }
}
