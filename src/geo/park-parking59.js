import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

// In front of no. 132 the spaces face aisle 24554, not the pre-existing
// row on the opposite side of the second aisle (65992).
const rows=[
  [5354,24554,-5.731,[[17.57,5],[36.42,5],[53.89,4]]],
  [5354,65983,5.587,[[14.374,6],[31.512,5]]],
  [827,20996,-5.54,[[15.208,5]]],
  [827,20997,-5.47,[[10.44,4]]],
  [865,20999,-5.628,[[10.642,4]]]
]

export function parkParking59(w){
  if(!w.sites.redArmyParking||w.buildings[5354]?.addr!=='Комсомольская улица, 132'||w.sites.parkParking59)return []
  const site=w.sites.parkParking59={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [house,id,d,groups]of rows){
    const road=w.segments[id],angle=Math.atan2(road.dz,road.dx)
    const {at}=localFrame(road.a.x,road.a.z,angle),side=Math.sign(d)
    const pad=(l,r,a,b,material)=>{
      const p=[at(l,a),at(l,b),at(r,b),at(r,a)].flatMap(p=>[p.x,p.z])
      site.areas.push(courtApron(w,{p,material}))
    }
    for(const [u,n]of groups){
      const p=at(u,d)
      out.push([-house,p.x,p.z,angle+(side<0?Math.PI:0),n,true,id===24554?'marked':'unmarked',.72])
      site.count+=n
      const half=n*1.42+.137
      pad(u-half,u+half,side*(road.r.width*.5-.07),d+side*2.941,'tar')
    }
    if(id===24554)pad(1.02,56.04,2.184,10.17,'stone')
  }
  return out
}

// Both eastbound lanes clipped the north walls of bath no. 2 and
// neighbouring 147A. Translate the junctions, including the short
// approach to the driveway, so both sides use exactly the same node.
export function bathRoad59(data,commonJunction){
  if(data.buildings?.[865]?.addr!=='Комсомольская улица, 147')return
  commonJunction(data,[3022,18478],268,-298.5,268.59,-300.12)
  // The mapped northern dead end formerly ran through both landings at 145.
  commonJunction(data,[18478],272,-309.3,273.39,-308.78)
  commonJunction(data,[18478],287.2,-350.3,289.13,-349.56)
  commonJunction(data,[13015],288.6,-292.4,289.13,-293.85)
  commonJunction(data,[3022,13015],288.2,-291.3,288.73,-292.75)
  commonJunction(data,[3022],298.4,-279.5,298.99,-280.91)
}
