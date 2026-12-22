import access from './access41.json' with {type:'json'}

// Internal aisles, station halls and two stair ends inside solid buildings.
// Several OSM ways continue outdoors, so mask links, never whole ways.
// The ranges are verified against the actual footprints and collision map
// by tools/city41/access-paths.mjs. Keep all original segment and node IDs.
const rows=[
  [11824,[[21243,21243]]], // OSM 150588974, through the stadium changing rooms
  [8527,[[89532,89532]]], // OSM 1482052869, employee access at Suvorova 15k17
  [1291,[[82897,82897]]],
  [322,[[28106,28107]]], // OSM 206091910, indoor=yes
  [29651,[[63748,63751]]], // OSM 1003762982, indoor=yes
  [29736,[[77862,77863],[77866,77866]]], // OSM 1359212527, 1359212529
  [29975,[[69737,69737]]],
  [603,[[70770,70770]]],
  [29040,[[61651,61672],[61681,61681],[61694,61694],[61700,61728],
          [61730,61735],[61737,61793],[61796,61798]]],
  [12656,[[73387,73391]]],
]

export function indoorWalk(w,s,i,contains){
  if(s.id<21243||s.id>89532||s.r.drive||w.sourceSha256!==access.source)return false
  for(const [id,ranges] of rows){
    if(!ranges.some(([a,b])=>s.id>=a&&s.id<=b))continue
    const b=w.buildings[id]
    if(!b||s.r.passage||s.r.bridge)return false
    for(const fraction of [.1,.5,.9]){
      if(!contains(s.a.x+s.dx*s.len*fraction,s.a.z+s.dz*s.len*fraction,b))return false
    }
    const masks=w.indoorLinks??=new Map()
    if(!masks.has(s.r))masks.set(s.r,new Set())
    masks.get(s.r).add(i)
    s.indoor=id
    return true
  }
  return false
}
