import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './semyonovka42.json' with {type:'json'}

// The facades of the two nine-storey houses are also visible from the
// opposite side of the street. Apply the height to collision, LOD and roof.
export function semyonovkaHomes(w){
  indexNumberedHomes(w,survey,'semyonovka')
  for(const [id] of survey.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='semyonovka')continue
    if(b.type==='yes')b.type='apartments'
    if(id===29677||id===30190){
      b.levels=9
      b.h=28.5
      b.structure='brick'
      if(id===29677)b.year=2022
    }
    if(id===30588)b.year=2015
    if(id===1938||id===30588)b.structure='brick'
  }
}
