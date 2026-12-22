import {edge} from './blocks.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './addresses46.json' with {type:'json'}

// Append after the current expansion. Never create gaps when an optional
// district is absent. Existing door IDs are verified by indexNumberedHomes.
export function addresses46(w){
  if(w.buildings[1322]?.suburbHome!=='address45')return
  const first=w.doors.length
  indexNumberedHomes(w,{first,profiles:survey.profiles},'address46')
  if(w.doors.length===first)return
  w.sites.addresses46={first,count:w.doors.length-first}
  // Aligning the loop also affects the preliminary entrance estimator.
  // Patches loaded from version 45 must use the positions it saw then.
  const west=w.doors[2890],north=w.doors[2891]
  if(west.b.id===45&&north.b.id===45){
    const wall=edge(west.b.p,2)
    west.previousPorch=wall.point(wall.length*.25,.956)
    north.previousPorch=wall.point(wall.length*.75,.956)
  }
  // Both wings of Stepana Razina 22 have five residential levels in
  // the city register. Keep the 3.8 m opening below the connecting span.
  for(const id of [3057,3058,21440]){
    const b=w.buildings[id]
    if(b?.suburbHome!=='address46')continue
    b.levels=5
    b.h=16.1
    if(id===3057)for(const span of b.spans||[])span.h=b.h
  }
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    if(b.type==='yes')b.type='apartments'
  }
}
