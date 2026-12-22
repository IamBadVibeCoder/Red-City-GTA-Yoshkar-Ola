// The lane is a single unmarked track at Telmana. The clearance pass
// allowed for a 6.5 m carriageway and pushed both joins too far east.
// Use a narrow shared entrance and move both incident roads together.
export const roseBends=[
  [[631,1345],3628.1,-1143.6,3627.1,-1143.66],
  [[1345,7111],3621.7,-1028.3,3620.6,-1028.35]
]
export function roseLane(w,commonJunction){
  const r=w.roads[1345]
  if(r?.name!=='переулок Розы Люксембург'||r.p.length!==6||r.p[4]!==3615.6)return
  for(const q of roseBends)commonJunction(w,...q)
  Object.assign(r,{width:3.85,bareVerge:true,unmarked:true,surface:'earth'})
}

// Confirmed along Telmana up to the gravel frontage of nos. 25 and 27.
export function telmanaEdge(s){
  if(s.id>=4924&&s.id<=4928&&s.r.name==='улица Тельмана')
    s.r={...s.r,bareVerge:true,unmarked:true,surface:'gravel'}
}

// Continuous overhead lines. Separate IDs prevent a cable between
// the perpendicular runs or between these poles and the Nagorny ones.
export function telmanaLines(w){
  if(w.segments[10049]?.r.name!=='переулок Розы Люксембург')return
  const lines=[
    [4924,[[10,-4.26,-41],[40,-4.22,-42]]],
    [4925,[[10,-4.28,-43]]],
    [4926,[[24,-4.18,-44],[55.2,-4.21,-45]]],
    [10049,[[9.5,-3.41,51],[40,-3.54,52],[72.5,-3.39,53],[104,-3.53,54]]],
    [10050,[[20,-3.48,55],[51,-3.47,56]]]
  ]
  for(const [id,poles] of lines){
    const s=w.segments[id]
    s.poleChain=poles
    s.vergePoles=new Map(poles.map(([t,,n])=>[t,n]))
  }
}
