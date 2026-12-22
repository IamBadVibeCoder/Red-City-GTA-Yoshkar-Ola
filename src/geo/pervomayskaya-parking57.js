import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

// The shop apron turns the corner of Pervomayskaya 77 into Tolstogo.
// The gaps leave room for the street-light poles, the pedestrian
// connection from the corner and the waiting area at the stop.
const parking=[
  [9039,5.959,[[19.38,7],[42.93,7],[58.41,3]],12.71],
  [5556,9.832,[[25.51,8],[48.28,3]],15.994]
]

export function firstMayParking(w){
  if(w.sites.firstMayParking||!w.sites.konakovaParking||w.buildings[29880]?.addr!=='Первомайская улица, 77')return []
  const site=w.sites.firstMayParking={first:w.parking.length,count:0,areas:[],sideStreet:0}
  const out=[]
  for(const [id,d,groups,walk]of parking){
    const road=w.segments[id],angle=Math.atan2(road.dz,road.dx)
    const {at}=localFrame(road.a.x,road.a.z,angle)
    const area=(l,r,a,b,material)=>{
      for(let t=l;t<r;t+=9.96){
        const u=Math.min(r,t+9.96)
        const p=[at(t,-a),at(t,-b),at(u,-b),at(u,-a)].flatMap(p=>[p.x,p.z])
        site.areas.push(courtApron(w,{p,material}))
      }
    }
    for(const [u,n]of groups){
      const p=at(u,-d)
      out.push([-29880,p.x,p.z,angle+Math.PI,n,true,'unmarked',.627])
      site.count+=n
      if(id===9039)site.sideStreet+=n
      else area(u-n*1.42-.26,u+n*1.42+.26,6.52,d+2.982,'tar')
    }
    if(id===9039)area(6,64.12,d+2.975,walk,'stone')
    else area(3.21,55.07,d+2.975,walk,'stone')
  }
  return out
}

// The sidewalk runs behind parked vehicles, between their bumpers
// and the row of stores. Keep both crossings and their shared nodes.
export function firstMayWalk(data,commonJunction){
  if(data.buildings?.[29880]?.addr!=='Первомайская улица, 77')return
  commonJunction(data,[11640,11641,11643,16504],229.9,-1558.3,230.45,-1559.81)
  commonJunction(data,[15133,16504],300.2,-1533,300.61,-1534.13)
}
