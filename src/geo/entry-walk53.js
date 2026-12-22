import {approachPath} from './walk.js'
import index from './entry-index53.json' with {type:'json'}

// Generated from the visible entrance calls by tools/city53/entry-index.mjs.
// Leave grass clear along a custom approach but use the actual surface below
// it (platform, fuel apron, etc.) when the standard paving isn't drawn.
const special=new Set(index.special),partial=new Map(),outward=new Set(index.outward)
for(const [house,...doors] of index.partial)for(const id of doors)partial.set(id,house)

export const walkOverlap=.239
const cached=new WeakMap(),empty=[]
export function entryStrips(world,entry,origin){
  const old=cached.get(origin)
  if(old)return old
  if(!entry||!origin)return empty
  // The six ground-floor shops at no. 3 have no built-in paving. Use
  // their actual approach paths, including the Ozon door at the corner.
  const house=entry.b?.boulevard
  if(house&&!origin.mirny&&!origin.uraeva48&&!(house===3&&origin===entry&&!entry.extra))return empty
  const path=approachPath(world,entry)?.path
  if(!path)return empty
  const width=origin.mirny||origin.uraeva48?2.1:origin===entry?1.885:1.54
  const id=entry.b?.id,paved=!special.has(id)&&partial.get(entry.id)!==id
  let a=origin,len=0
  const rows=[]
  for(const b of origin.shortWalk?path.slice(0,2):path){
    const dx=b.x-a.x,dz=b.z-a.z,L=Math.hypot(dx,dz)
    len+=L
    if(len>81)break
    if(L>=.001)rows.push({a,b,width,L,ux:dx/L,uz:dz/L,paved,r2:(width*.5+.37)**2})
    a=b
  }
  cached.set(origin,rows)
  return rows
}

function collect(w,cx,cz,half){
  const rows=[],pad=half+1.5
  for(const d of w.near(cx,cz,81+pad+5,'doors')){
    if(!d.b||d.foodTruck)continue
    const origin=outward.has(d.b.id)?d:d.porch||d
    for(const s of entryStrips(w,d,origin)){
      if(Math.min(s.a.x,s.b.x)>cx+pad||Math.max(s.a.x,s.b.x)<cx-pad||
         Math.min(s.a.z,s.b.z)>cz+pad||Math.max(s.a.z,s.b.z)<cz-pad)continue
      rows.push(s)
    }
  }
  return rows
}

// A 12 m patch matches meadowTile. A player running across a tile and all
// nearby pedestrians reuse its rows. Bound the cache during long trips.
const fields=new WeakMap()
function tile(w,i,j){
  let map=fields.get(w)
  if(!map)fields.set(w,map=new Map())
  const key=i*65536+j
  let rows=map.get(key)
  if(rows)return rows
  if(map.size>=384)map.delete(map.keys().next().value)
  rows=collect(w,i*12+6,j*12+6,6)
  map.set(key,rows)
  return rows
}
export function nearbyWalks(w,cx,cz,half){
  if(half===6&&(cx-6)%12===0&&(cz-6)%12===0)return tile(w,(cx-6)/12,(cz-6)/12)
  return collect(w,cx,cz,half)
}

// Keep the blades clear beyond the tile edge. Footfalls use the exact
// rectangular strip (including its small overlap), without this margin.
export function overWalk(rows,x,z){
  for(const {a,ux,uz,L,r2} of rows){
    const u=x-a.x,v=z-a.z,t=Math.max(0,Math.min(L,u*ux+v*uz))
    if((u-t*ux)**2+(v-t*uz)**2<r2)return true
  }
  return false
}

export function pavedApproach(w,x,z){
  if(!w.layers?.doors||!w.near)return false
  for(const {a,ux,uz,L,width,paved} of tile(w,Math.floor(x/12),Math.floor(z/12))){
    if(!paved)continue
    const u=x-a.x,v=z-a.z,t=u*ux+v*uz
    if(t>=-walkOverlap&&t<=L+walkOverlap&&Math.abs(v*ux-u*uz)<=width*.5)return true
  }
  return false
}
