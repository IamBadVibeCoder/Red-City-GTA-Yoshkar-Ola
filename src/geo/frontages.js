import survey from './clearance.json' with {type:'json'}

// Generated offline against the final building geometry. Neither game frames
// nor map loading need to intersect thousands of polygons with road strips.
const estimates=new Map(survey.widths)
export function fitStreets(data,commonJunction){
  if(data.sourceSha256!==survey.source)return
  for(const [ids,x,z,u,v] of survey.nodes)commonJunction(data,ids,x,z,u,v)
  return estimates
}

// The facade on the east end of Shkolnaya 54 was 1.60 m from the
// mapped centreline of a two-way 6.50 m lane. Set the middle 38.3 m
// parallel to that wall. Include the two intersecting roads in the
// correction so the junctions keep their node identities and turns.
export function trudovoy(data,commonJunction){
  if(data.buildings[1041]?.addr!=='Школьная улица, 54')return
  commonJunction(data,[1052,13587],-1998.6,-2747,-1997,-2748.1)
  commonJunction(data,[1052,3333],-1976.4,-2715.8,-1974.8,-2716.9)
}

// Keep the footprint of OSM 452230375 and the entrance side of No. 5.
// The unnamed structure at the corner is separate from the apartment block.
// Move each shared vertex on every attached path before building the graph.
export function pavlenko(data,commonJunction){
  if(data.roads?.[274]?.name!=='улица Павленко'||data.buildings[448]?.addr!=='улица Павленко, 5')return
  const b=data.buildings[22155]
  if(b?.p[0]===3355.2&&b.p[1]===350.5&&!b.addr&&!b.doors?.length&&b.type==='yes'){
    b.type='service'
    b.roofShape='flat'
    b.cornerUtility=true
    commonJunction(data,[274,337,3581],3362.4,340.5,3363.6,337.9)
    commonJunction(data,[274,18278],3353.6,336.9,3354.6,334.3)
  }
  if(data.buildings[6344]?.addr==='улица Павленко, 7А'){
    commonJunction(data,[274,16000],3311.1,296.5,3311.9,294.6)
    commonJunction(data,[274,1273,16002],3267.8,276.7,3268.5,274.9)
  }
  // The mapped centreline plus the default 4.5 m road width covered
  // the bottom two treads at 9 and 11. Leave a strip of grass between
  // the road edge and the foot of the stairs, as in the courtyard.
  if(data.buildings[466]?.addr==='улица Павленко, 9'&&data.buildings[465]?.addr==='улица Павленко, 11'){
    commonJunction(data,[1273,2788],3278.8,307.6,3279,305.8)
    commonJunction(data,[2788,2789],3173.4,294.2,3174,292.4)
    commonJunction(data,[1272,1273],3270.4,386.4,3270.6,384.3)
    commonJunction(data,[1272,3583],3165.5,375,3165.7,372.9)
    commonJunction(data,[3583,17341,17342],3147.4,372.6,3147.6,370.5)
  }
}

// The road classes have nominal widths in the export. Keep the tagged
// centrelines, junction IDs, original way records, doors and shop fronts.
// Only the in-game segment receives the local clearance estimate.
export function frontageWidth(s,fit){
  const {a,b,r}=s
  const decimetres=fit?.get(s.id)
  if(decimetres&&r.drive&&!r.oneway&&!r.lanes&&r.width>decimetres/10){
    s.r={...r,width:decimetres/10,fitted:true}
    return
  }
  if(r.width!==13.4||r.oneway||r.lanes!==4)return
  let width,lanes
  // The kiosk at 20 Tereshkovoy reaches 5.49 m from the centreline.
  // Leave the trolley mirrors and outer traffic lane inside that limit.
  if(r.name==='улица Терешковой'&&r.p[0]===-4804.1&&r.p[1]===636.8&&
    r.p.at(-2)===-4672.6&&r.p.at(-1)===677){
    width=11.2
    lanes=4
  }
  // OSM 951540169 and 1582366911 give four lanes, but the corners
  // of 56A and 56B are only 3.50 m and 5.89 m from the surveyed axis.
  // Use one clear lane each way near 56A and taper via three-lane
  // sections. Do not extrapolate this to the rest of the long way.
  if(r.name==='Водопроводная улица'){
    if(a.x===1742.7&&a.z===-1042.8&&b.x===1779.5){
      width=6.4
      lanes=2
    }else if(a.x===1709.4&&a.z===-1053.5&&b.x===1742.7||
             a.x===1779.5&&a.z===-1030.9&&b.x===1801.4){
      width=10.05
      lanes=3
    }
  }
  if(width)s.r={...r,width,lanes,frontage:true,sourceLanes:r.lanes}
}
