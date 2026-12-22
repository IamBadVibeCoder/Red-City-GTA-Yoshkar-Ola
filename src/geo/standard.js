import lamps from './lamp-offsets.json' with {type:'json'}

// Leave swept space for a legal left turn at a sharp fork. At the end
// of one arm a light standard can otherwise sit inside the turn arc of
// the adjoining road, even though its own lane is clear.
function acuteFork(s,n) {
  if(n.links.length<3)return false
  const side=s.a===n?1:-1
  return n.links.some(q=>q!==s&&q.r.drive&&q.r.width>=4&&
    side*(q.a===n?1:-1)*(s.dx*q.dx+s.dz*q.dz)>.704)
}

// Both the destructible streetlights and the trolleybus brackets must
// meet at the same chainage. Never shift a post into the previous one.
export function* basicStations(s){
  for(let t=10;t<s.len-3;t+=31){
    const near=t<18.5&&acuteFork(s,s.a),far=s.len-t<18.5&&acuteFork(s,s.b)
    if((near||far)&&s.len<38)continue
    yield near?18.5:far?s.len-18.5:t
  }
}

// Some curbs double as narrow cycleways. Apply the same measured offset
// to the lamp and its wire, irrespective of how either object is streamed.
export function basicOffset(s,t){
  const verge=s.lampVerge?.[Math.round((t-10)/31)]??.81
  return (s.r.width*.5+verge)*(s.id%2?1:-1)
}

export function lampCorrections(w) {
  if(w.sourceSha256!==lamps.source)return
  for(const id in lamps.plan){
    if(w.segments[id])w.segments[id].poleChain=lamps.plan[id]
  }
  // The return lane of the 103-P uses the whole verge at the entrance
  // to Bolshiye Shapy. Keep the lamp posts clear of the coach mirrors.
  const shapy=w.segments[99530]
  if(shapy?.r.osm===116396551)
    shapy.poleChain=Array.from(basicStations(shapy),t=>[t,5.25])

  // 174-С: the returning bus swings to the outside of this bend. The
  // support and cable share a location. Keep existing damage saves valid.
  const spur174=w.segments[6607]
  if(spur174?.a.x===3001.9&&spur174.a.z===-1248.8&&spur174.b.x===2987.4){
    spur174.poleChain=[[10,3.49]]
    spur174.poleKeys={10:'lamp_29921_-12523'}
  }
  // Two forest approaches to СНТ «Чодра» meet the surfaced road only
  // 15.7 m apart. Set the lamp midway back from both turning paths.
  const spur=w.segments[95535]
  if(spur?.r.osm===1134759328)spur.poleChain=[[spur.len*.5,5.1]]
}

export function* streetlightStations(s){
  if(s.poleChain){
    for(const row of s.poleChain)yield row[0]
  }else yield* basicStations(s)
}
export function streetlightOffset(s,t){
  if(s.poleChain)for(const [at,dist] of s.poleChain)if(t===at)return dist
  return basicOffset(s,t)
}
