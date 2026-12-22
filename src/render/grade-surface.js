import {foundation,floorShift} from '../geo/foundation49.js'

// Only the span appended by this building belongs to its foundation. Leave
// previous meshes in shared material batches, road triangles and labels intact.
const starts=new WeakMap()
export function gradedSurface(group,b,detail,draw){
  const plane=foundation(b)
  if(!plane)return draw(group,b,detail)
  let label=group.signs.length
  for(const batch of group.batches.values())starts.set(batch,batch.pos.length)
  draw(group,b,detail)
  for(const batch of group.batches.values()){
    const p=batch.pos
    for(let i=starts.get(batch)??0;i<p.length;i+=3){
      p[i+1]+=floorShift(plane,p[i],p[i+1],p[i+2])
    }
  }
  for(;label<group.signs.length;label++){
    const s=group.signs[label]
    s[2]+=floorShift(plane,s[1],s[2],s[3])
  }
}
