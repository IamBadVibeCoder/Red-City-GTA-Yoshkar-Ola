import rows from './walls56.json' with {type:'json'}

// The housing survey is architectural only. Changes to the wall finish
// must not reseed roof heights, eaves, doors or a hand-modelled frontage.
const survey=new Map(rows.map(([id,address,kind])=>[id,{address,kind}]))
export function finishFor(b,p,colors){
  if(!p.housing||p.med||b.boulevard||b.panelCourt||b.polevaya||b.courtPassage||b.sportPosition)return p
  const report=survey.get(b.id)
  const kind=b.structure||b.material||(report&&b.addr===report.address?report.kind:null)
  if(!kind)return p
  if(kind==='brick'){
    // Keep an explicit colour and existing brickwork. In particular a
    // brick wing must not inherit sheet joints from a random panel style.
    if(!p.panel&&p.tile!==0&&p.tile!==1)return p
    if(p.panel){
      p.panel=false
      p.tile=1
      p.far=40
      p.tint=b.color?p.tint:colors.white[b.id%colors.white.length]
    }
    p.masonry=true
  }else if(!b.structure&&!b.material&&report?.address===b.addr){
    if(kind==='panel'){
      p.panel=true
      p.tile=2
      p.far=50
      if(!b.color)p.tint=colors.panel[b.id%colors.panel.length]
    }else if(kind==='wood'){
      p.panel=false
      p.timber=true
      p.tile=4
      p.far=70
      if(!b.color)p.tint=colors.wood[b.id%colors.wood.length]
    }else if(kind==='concrete'){
      p.panel=false
      p.tile=6
      p.far=60
    }
  }
  return p
}
