import {kursantovWalk} from './kursantov45.js'
import {indexNumberedHomes} from './medvedevo-homes41.js'
import survey from './sample45.json' with {type:'json'}

// Подольских Курсантов 6, southern wing. Six independent east-facing
// entrance marks sit 3.05–3.46 m inside the original footprint. The
// photographed staircase and planting strip fit the corrected frontage.
// Trimming inward keeps every point inside the original spatial index.
const original=[-1156.6,-1908.9,-1154.4,-1994.6,-1169.2,-1994.9,-1171.4,-1909.2]

export function sample45(w,box){
  if(w.doors.length!==survey.first)return
  const wing=w.buildings[311],p=wing?.p
  if(p?.length!==original.length||!original.every((v,k)=>p[k]===v))return
  // Never modify shared world.json or the coordinates of the old save.
  wing.p=[-1159.6,-1908.97,-1157.4,-1994.67,...p.slice(4)]
  indexNumberedHomes(w,survey,'address45')
  if(w.doors.length===survey.first){
    wing.p=p
    return
  }
  Object.assign(wing,box(wing.p))
  kursantovWalk(w)
  for(const [id]of survey.profiles){
    const b=w.buildings[id]
    if(b.type==='yes')b.type='apartments'
  }
}
