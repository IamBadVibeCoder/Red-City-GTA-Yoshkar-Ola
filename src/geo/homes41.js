import survey from './homes41.json' with {type:'json'}

// Keep the generic footprint fields separate from hand-authored buildings.
// Any extra geometry, a named court, an arch or a custom roof takes priority.
const ordinary=new Set([
  'id','type','addr','name','color','roof','roofShape','structure','material','year',
  'p','levels','h','x','z','left','top','right','bottom','doors','porches'
])

// Apply after the legacy doors and custom courtyards are in place. A registry
// count describes stairwells, not individual exit doors or their positions.
export function applyHomes41(world){
  if(world.sourceSha256!==survey.source)return
  for(const [id,address,original,levels,structure,porches,year] of survey.homes){
    const b=world.buildings[id]
    if(b?.id!==id||b.addr!==address||b.levels!==original||Object.keys(b).some(k=>!ordinary.has(k)))continue
    if(original!==levels&&b.h===(original*31+6)/10){
      b.levels=levels
      b.h=(levels*31+6)/10
    }
    if(structure&&!b.material&&!b.structure){
      b.structure=structure
      if(structure==='wood')b.surveyedTimber=true
    }
    if(year&&!b.year)b.year=year
    if(porches)b.surveyedPorches=porches
  }
}
