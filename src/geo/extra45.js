import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './extra45.json' with {type:'json'}

// Independent of sample45. These stairwells follow the sports quarter,
// preserving existing shops, passageways and entrance keys.
export function extra45(w){
  if(w.doors.length!==survey.first)return
  indexNumberedHomes(w,survey,'address45')
  if(w.doors.length===survey.first)return
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    if(b.type==='yes')b.type='apartments'
  }
}
