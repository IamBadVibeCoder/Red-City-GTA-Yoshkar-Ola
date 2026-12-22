import gates from './lift-gates.json' with {type:'json'}

// Three public seats were inside the nominal paved width of the associated
// street. Keep the point in the same row and leave the crossing clear.
export function pavementSeat(q){
  // The mapped bench at the park piano is on a junction of two footways.
  if(q.x===143.8&&q.z===-243.9)return {...q,x:144.97,z:-242.96,angle:-.484}
  if(q.x===969.4&&q.z===-730.5)return {...q,x:971.55,z:-729.78,angle:1.89255}
  if(q.x===972.1&&q.z===-737.1)return {...q,x:973.424,z:-735.367,angle:1.89255}
  if(q.x===65.9&&q.z===-124.4)return {...q,x:66.33,z:-126.07,angle:.252195}
  return q
}
const pad=.177

// A gate belongs to a node, not to the longer of two adjacent edges.
// In a bend use the tangent of both pieces, so the support stands on
// the verge rather than in the turn itself.
function tangent(s,hits,x,z){
  if(hits.length!==2)return s
  const b=hits[0]===s?hits[1]:hits[0]
  const atStart=q=>q.a.x===x&&q.a.z===z
  const sign=atStart(b)===atStart(s)?-1:1
  const dx=s.dx+sign*b.dx,dz=s.dz+sign*b.dz,len=Math.hypot(dx,dz)
  return len>.5&&len<1.9975?{dx:dx/len,dz:dz/len}:s
}

// Align a cabinet with the edge of the road. Prefer a side which does
// not meet an intersecting driveway, an existing wall or a shop door.
function clearance(w,x,z,side,s){
  const px=x-s.dz*side,pz=z+s.dx*side
  let score=w.structural(px,pz,.218)?-9:0
  for(const d of w.layers.doors.at(px,pz)){
    if(Math.hypot(d.x-px,d.z-pz)<1.9)score-=7
  }
  for(const road of w.layers.segments.at(px,pz)){
    if(road===s)continue
    const a=px-road.a.x,b=pz-road.a.z
    const t=Math.max(0,Math.min(road.len,a*road.dx+b*road.dz))
    const gap=Math.hypot(a-road.dx*t,b-road.dz*t)
    if(gap<road.r.width*.5-.02)score-=road.r.drive?5:1
  }
  return score
}

export function liftIndex(w,Layer){
  if(w.sourceSha256!==gates.source)return
  const grid=w.layers.liftGates=new Layer(),list=w.sites.liftGates=[]
  for(const [osm,ox,oz] of gates.nodes){
    let x=ox,z=oz
    const hits=w.layers.segments.at(x,z).filter(s=>s.r.drive&&(
      s.a.x===x&&s.a.z===z||s.b.x===x&&s.b.z===z))
    if(!hits.length)continue
    const special=osm===11327555949?w.sites.baton:osm===1838161263?w.sites.kokshayGate:null
    const longer=hits.reduce((a,b)=>a.len>b.len?a:b)
    const s=special?longer:tangent(longer,hits,x,z)
    // The survey point for this yard lies just 3.44 m from the centre
    // of Суворова, inside the four-lane road. Keep the arm on the same
    // OSM driveway, clear of buses and the two through lanes at the kerb.
    if(osm===12982913543){
      const offset=5
      x+=longer.dx*offset
      z+=longer.dz*offset
    }
    let width=special?3.85:Math.max(4.368,Math.min(6.867,longer.r.width+.352))
    // A few gates are fixed inside rather narrow archways. Match the
    // width to the actual piers, and select folding arms below soffits.
    if(!special)for(const d of [-1,1]){
      const blocked=r=>w.structural(x-s.dz*r*d,z+s.dx*r*d,.175)
      if(!blocked(width*.5-pad))continue
      let r=width*.5-pad
      for(;r>1.3&&blocked(r);r-=.06){}
      width=Math.max(2.995,2*(r+pad))
    }
    const folding=!special&&w.clearance(x,z,width*.5)<1.2+width
    // At Петрова, 28 the crown clears the van but the elbow would rise
    // into the sloped part of the arch. Recheck both the half-arm length
    // and its local headroom as the two posts move towards the centre.
    if(folding)while(width>3&&w.clearance(x,z,width*.5)<1.17+width*.5)
      width=Math.max(2.995,width-.06)
    const lever=width*.5-pad
    const right=clearance(w,x,z,lever,s),left=clearance(w,x,z,-lever,s)
    const angle=special?.angle??(Math.atan2(s.dx,-s.dz)+(left<right?Math.PI:0))
    const gate={x,z,osm,angle,width,folding,baton:!!special?.baton,liftGate:true}
    if(x!==ox||z!==oz)gate.survey={x:ox,z:oz}
    for(const segment of gate.survey?[longer]:hits)(segment.liftGates??=[]).push(gate)
    grid.insert(gate,x,z,x,z,10)
    list.push(gate)
  }
}
