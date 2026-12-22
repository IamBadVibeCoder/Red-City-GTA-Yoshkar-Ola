import {suburbYards} from './suburb-yards41.js'
import survey from './suburb-homes41.json' with {type:'json'}
import {indexNumberedHomes} from './medvedevo-homes41.js'

// Append only after our predecessors have reserved their persistent IDs.
export function indexSuburbHomes(w){
  if(w.sourceSha256!==survey.source||w.doors.length!==survey.ruem.first)return
  alignSuburbs(w)
  indexNumberedHomes(w,survey.ruem,'ruem')
  indexNumberedHomes(w,survey.znamen,'znamen')
  suburbYards(w)
}

// Both blocks on the west side of Lugovaya have legal addresses on
// Shumelyova. Changing the directory label leaves all saved IDs intact.
function alignSuburbs(w){
  for(const [id,n] of [[13265,30],[13266,31]]){
    const b=w.buildings[id]
    if(b?.addr!=='Луговая улица, '+n||b.levels!==5||b.type!=='apartments')continue
    b.addr='улица Шумелёва, '+n
    b.year??=2014
    b.structure??='brick'
  }
  for(const [id,address,raw,levels] of [[30038,'Зелёная улица, 1А',5,2],[5962,'улица Победы, 4',1,2]]){
    const b=w.buildings[id]
    if(b?.addr!==address||b.levels!==raw||b.h!==(raw*31+6)/10||b.parts||b.spans)continue
    b.levels=levels
    b.h=(levels*31+6)/10
    if(id===30038)b.type='detached'
  }
}
