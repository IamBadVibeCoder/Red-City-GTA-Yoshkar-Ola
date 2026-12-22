import records from './housing-records.json' with {type:'json'}

// Keep door assignment, courtyard passages and custom landmarks independent
// of the survey. Some villages even share street names and house numbers.
// Each record binds the original footprint index, address and floor count.
export function applyHousing(world){
  if(world.sourceSha256!==records.source)return
  for(const [id,address,original,levels,structure] of records.homes){
    const b=world.buildings[id]
    if(b?.addr!==address||b.levels!==original||b.parts||b.spans||b.groundWings)continue
    // Only the generic heights exported by tools/geo/geometry.py are
    // replaceable. Keep the same decimetre rounding for the new storeys.
    if(original!==levels&&b.h===(original*31+6)/10){
      b.levels=levels
      b.h=(levels*31+6)/10
    }
    if(structure&&!b.material&&!b.structure)b.structure=structure
  }
}
