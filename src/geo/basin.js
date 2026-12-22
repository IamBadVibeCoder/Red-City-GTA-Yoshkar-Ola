// OSM way 171222405 has both amenity=fountain and natural=water. Its
// footprint is also a hole in the square. The pool stands on paving.
export const gabriel={x:830.2,z:41.1,r:12.58,top:.367,tier:4,tierTop:1.331}
export const coupleBasin={angle:.347,offset:3.2,r:2.75,top:.48}

// Match the surveyed outline, independently of area order and winding.
// Small ponds elsewhere still have banks and can be entered from shore.
export function raisedBasin(a){
  if(a.type!=='water'||a.p.length<16)return false
  for(let i=0;i<a.p.length;i+=2){
    const d=(a.p[i]-gabriel.x)**2+(a.p[i+1]-gabriel.z)**2
    if(d<12**2||d>13**2)return false
  }
  return true
}
