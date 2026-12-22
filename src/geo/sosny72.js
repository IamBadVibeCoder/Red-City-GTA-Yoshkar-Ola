// The south lane of the service road was against the corner of Lesnaya 17.
// Both ends remain at their original junctions, including the rink footway.
export const sosnyBends=[
  [[7610],-8532.4,509.5,-8531.94,506.124],
  [[7610,15934,16427],-8500.9,511.6,-8500.22,508.184]
]

const point=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]

export function sosnyBays(w){
  if(!w.sites.lesnayaBays71||w.sites.sosny72||w.segments[47111].a.z!==506.124)return []
  const site=w.sites.sosny72={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const id of [21043,23205,23206])w.buildings[id].sosny72={cap:id===23206?0x386685:0x446958}

  // Narrow grass islands separate the parking shoulders on either side
  // of the utility building from the front steps and from the two courts.
  for(const [house,id,d,centres]of [
    [21043,47103,4.114,[17.36,33.23]],
    [23205,47106,4.154,[13.15,32.2,46.84]],
    [23206,85606,-4.145,[11.13,22.94]],
    [23206,85607,-4.179,[9.03,34.02,47.78]]
  ]){
    const s=w.segments[id],dir=Math.sign(d),yaw=Math.atan2(dir*s.dx,-dir*s.dz)
    for(const t of centres){
      const [x,z]=point(s,t,d),bay={x,z,yaw,parallel:true,occupancy:.62}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.groups.push({house,id,t,d,n:1,parallel:true})
      site.count++
    }
  }

  // The earlier roadside rows keep both their coordinates and their
  // identifiers. These are the visible gaps towards the row ends.
  for(const [house,id,t,d,n]of [
    [21043,47105,32.56,6.182,9],
    [21043,1056,56.361,-5.935,3],
    [21043,1056,85.47,-7.065,3],
    [23205,1055,12.054,-5.935,3],
    [23205,1055,32.52,-5.935,1],
    [23205,1055,39.9,-5.935,1],
    [23205,1055,59.88,-5.935,4]
  ]){
    const s=w.segments[id],side=Math.sign(d),yaw=Math.atan2(side*s.dz,side*s.dx)
    out.push([-house,...point(s,t,d),yaw,n,true,house===23205?'concrete':'unmarked',.68])
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  return out
}

// Last five perpendicular spaces between the transformer and Lesnaya 18.
// The two older rows must keep their original origins and save keys.
export function sosnyTurnBays(w){
  const site=w.sites.sosny72
  if(!site||site.turn)return []
  const s=w.segments[76031]
  site.turn={first:w.parking.length,count:5,road:s}
  return [[-23208,...point(s,20.96,5.935),Math.atan2(s.dz,s.dx),5,true,'concrete',.63]]
}
