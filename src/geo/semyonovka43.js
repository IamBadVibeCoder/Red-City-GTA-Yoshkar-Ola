import {indexNumberedHomes,pairPorches} from './medvedevo-homes41.js'
import survey from './semyonovka43.json' with {type:'json'}

export function molodyozhnaya(w){
  indexNumberedHomes(w,survey,'sem43')
  for(const [id] of survey.profiles){
    const b=w.buildings[id]
    if(b?.suburbHome!=='sem43')continue
    // New parking aisles change which wall the initial estimator picks.
    // Use the actual v42 door coordinates when restoring an indoor save.
    if(id===29887)w.doors[7115].previousPorch={x:4455.532694899239,z:-1786.6024735328283}
    if(id===30191)w.doors[7320].previousPorch={x:4492.785198933357,z:-1767.2511979137698}
    if(id===30564)Object.assign(b,{type:'apartments',year:2026,structure:'brick'})
    if(b.type==='yes')b.type='apartments'
    if(id===4289||id===4290)b.structure='panel'
    // Lipovaya 2A has level entrances beside the glazed bays.
    if(id===30579)for(const p of b.porches)Object.assign(p,{suburb:'sem43',atGrade:true})
    if(id!==30192)continue
    for(const d of b.doors){
      if(d.porch?.suburb!=='sem43')continue
      const street=d.porch.i===1
      d.porch.side=street?'street':'court'
      if(!street)d.porch.stairNo-=3
    }
    pairPorches(b)
  }
}
