import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// The former footway runs approximately through the middle of today's
// parking along two shopfronts. Keep every previously numbered segment.
// Only the two short eastern sections change use. The western walk is
// shortened at the boundary of the new development once OSM is indexed.
export function semStreets(w){
  const foot=w.roads[17001],cross=w.roads[16987]
  if(foot?.type!=='footway'||foot.p.length!==10||foot.p[6]!==4378.1||foot.p[7]!==-1750.5||
    cross?.p[2]!==foot.p[6]||cross.p[3]!==foot.p[7]||w.buildings[30193]?.p[2]!==4472.5)return
  const p=foot.p=foot.p.slice()
  cross.p=cross.p.slice()
  p[4]=4481.7
  p[5]=-1690.5
  cross.p[2]=p[6]=4376.46
  cross.p[3]=p[7]=-1747.06
  const street={width:5.86,type:'service',drive:true,unmarked:true,p:p.slice(2,8)}
  w.sites.semLots={foot,street}
}
export function shopAisle(w,s){
  const lots=w.sites.semLots
  if(!lots||s.r!==lots.foot)return false
  if(s.id===87467||s.id===87468)s.r=lots.street
  if(s.id===87469){
    lots.walk=s
    return true
  }
  return false
}

export function linkSemLots(w,vertex){
  const lots=w.sites.semLots
  if(!lots?.walk)return
  const {foot,street,walk}=lots
  const add=(a,b,r,s)=>{
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    if(!s){
      s={id:w.segments.length,freight:0}
      w.segments.push(s)
      w.roads.push(r)
    }
    Object.assign(s,{r,a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len})
    a.links.push(s)
    b.links.push(s)
    w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    return s
  }
  function drive(a,b,width=5.86){
    return add(a,b,{type:'service',width,drive:true,unmarked:true,p:[a.x,a.z,b.x,b.z]})
  }
  // The compact map has no slots for extra roads. Rejoin its old walk
  // and do not assign any of the expansion's identifiers to this lot.
  if(!w.sites.frontier42){
    add(walk.a,walk.b,foot,walk)
    return
  }
  const corner=walk.a
  const e=edge(w.buildings[30192].p,1)
  const tip=e.point(95.6,15.41),end=vertex(tip.x,tip.z)
  const remnant={...foot,p:[tip.x,tip.z,walk.b.x,walk.b.z]}
  foot.p=foot.p.slice(0,4)
  w.roads.push(street,remnant)
  add(end,walk.b,remnant,walk)
  lots.west=drive(corner,end)
  // Opposite the shops, a parallel bank of marked bays and the access
  // between the two eight-storey blocks. Keep the lawns at both ends.
  const quay=edge(w.buildings[30191].p,3)
  const a=quay.point(27.5,9.12),b=quay.point(-65,8.48)
  const east=vertex(a.x,a.z),west=vertex(b.x,b.z)
  lots.flats=drive(west,east)
  drive(east,w.segments[52351].b,5.45)
  const back=w.segments[27238].b
  drive(back,east,4.82)

  // A worn route curves around the play equipment and out between
  // birches to the two access drives at Molodyozhnaya 5.
  const path=[w.segments[4998].a,vertex(4999.3,-1815.78),vertex(5003.86,-1815.84),
    vertex(5004.48,-1819.6),vertex(5012.73,-1822.28),vertex(5013.69,-1827.85),w.segments[41432].b]
  lots.trail=[]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],b=path[i]
    lots.trail.push(add(a,b,{type:'footway',width:1.28,surface:'earth',drive:false,p:[a.x,a.z,b.x,b.z]}))
  }
}

// The visible gaps in the parking rows leave routes from stairwells
// and glazed doors. Counts are inferred from clear lengths on the map.
export function semParking(w){
  const lots=w.sites.semLots
  if(!lots?.west)return []
  const rows=[]
  function bays(house,s,side,intervals,marked=true,offset=s.r.width*.5+3.685){
    for(const [t,n] of intervals){
      const x=s.a.x+t*s.dx-side*offset*s.dz,z=s.a.z+t*s.dz+side*offset*s.dx
      rows.push([-house,x,z,Math.atan2(side*s.dz,side*s.dx),n,true,marked?'concrete':'unmarked'])
    }
  }
  const shop=w.segments[87468]
  bays(30193,shop,-1,[[11.9,2],[20.7,2],[29.4,2],[39.1,2],[48.6,2],[56.6,2],[67.7,3],[86,6],[105,6]],true,6.22)
  bays(30193,shop,1,[[16,7],[34,5],[58,7],[80,6],[103,8]],true,6.22)
  bays(30192,lots.west,1,[[16,7],[37,6],[57,6],[77,6],[94,3]])
  bays(30192,lots.west,-1,[[9.4,3],[22.5,2],[44,3],[65.5,3],[84,6]])
  bays(29887,lots.flats,1,[[16,8],[42,8]])
  bays(30191,lots.flats,1,[[70,9]])
  bays(30191,lots.flats,-1,[[51.2,6]])
  bays(29745,w.segments[87358],-1,[[12.5,6],[32.6,6],[52.1,5]])
  bays(30442,w.segments[64235],-1,[[18.5,6],[39,7],[59,6],[78,5]])
  bays(29675,w.segments[87515],-1,[[21.4,5],[41.1,5],[63,6]])
  bays(4290,w.segments[41435],1,[[11.7,5],[45.5,5]],false)
  return rows
}

export function semGround(w){
  const lots=w.sites.semLots
  if(!lots?.west)return
  function strip(s,left,right,from=0,to=s.len,material='tar',kerbs){
    const point=(u,d)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
    courtApron(w,{p:[...point(from,left),...point(to,left),...point(to,right),...point(from,right)],material,kerbs})
  }
  // Access to the sand pitch and benches at 14V.
  courtApron(w,{p:[4652.51,-1984.4,4652.27,-1985.33,4656.92,-1986.56,4656.33,-1988.67,
    4651.724,-1987.453,4640.26,-2031.96,4637.94,-2031.3,4649.325,-1986.819,4639.49,-1984.22,
    4640.08,-1982.11,4649.868,-1984.696,4650.11,-1983.75],material:'stone'})
  const retail=w.segments[87468]
  strip(retail,-9.17,9.17,2,retail.len-3.1)
  strip(retail,-11.99,-9.23,3.8,112.52,'stone')
  strip(lots.west,-9.56,9.56,3.04,lots.west.len,'tar',[[1,0,6.42],[1,12.69,19.12]])
  strip(lots.west,-11.69,-9.62,6.1,97.3,'stone')
  strip(lots.flats,-3.32,9.56,0,85.8,'tar',[[3,0,6.43]])
  strip(lots.flats,-9.56,-3.32,40,62,'tar',[1,3])
  strip(w.segments[87358],-9.08,-1.92,2.4,61.78,'tar',[[1,0,6.68],[3,.47,7.16]])
  strip(w.segments[64235],-9.08,-2,9.81,87,'tar',[[1,0,6.68],[3,.42,7.08]])
  strip(w.segments[41435],1.81,8.93,2.65,20.86,'tar',[[1,.61,7.12],[3,0,6.54]])
  strip(w.segments[41435],1.81,8.93,36.16,54.41,'tar',[[1,.61,7.12],[3,0,6.54]])
}
