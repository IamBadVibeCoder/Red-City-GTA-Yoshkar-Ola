import {courtApron} from './court-aprons.js'
import {localFrame,awning,clearanceTools} from './civic-square.js'

// The two shared nodes were on the parked cars' rear bumpers. Keep the
// existing pedestrian links, shifted onto the parallel paved path.
export function arenaSidewalk(data,commonJunction){
  commonJunction(data,[7294,7963],1600.1,-802.7,1598.7,-803.2)
  commonJunction(data,[7294,8829],1631.4,-887.9,1628.8,-888.8)
}

const stalls=[
  [48154,5.646,[[19.75,7],[42.56,7],[64.69,7]]],
  [48155,5.174,[[18.62,9],[41.18,5],[65.27,8],[80.22,2]]]
]
export function arenaParking(w){
  if(w.sites.arenaParking||!w.sites.sportParking||w.buildings[23139]?.addr!=='Воскресенский проспект, 3')return []
  const site=w.sites.arenaParking={first:w.parking.length,count:0,areas:[],parallel:0}
  const out=[]
  for(const [id,depth,rows]of stalls){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    const lane=localFrame(s.a.x,s.a.z,angle)
    function apron(start,end,near,far,material='tar'){
      for(let u=start;u<end;u+=10){
        const t=Math.min(u+10,end)
        const p=[lane.at(u,near),lane.at(t,near),lane.at(t,far),lane.at(u,far)].flatMap(p=>[p.x,p.z])
        site.areas.push(courtApron(w,{p,material,access:false}))
      }
    }
    for(const [u,n] of rows){
      const p=lane.at(u,-depth)
      out.push([-23139,p.x,p.z,angle+Math.PI,n,true,'marked',.559])
      site.count+=n
    }
    if(id===48154){
      apron(6.43,76.32,-9.6,-2.16)
      apron(14.86,71.49,2.16,11.498,'stone')
    }else{
      apron(2.56,88.59,-8.92,-2.16)
      apron(4.24,76.18,2.16,5.598,'stone')
      apron(12.96,38.93,5.598,6.818,'stone')
      // Keep the boarding edge, the through path and the two approaches
      // to the shops at street level. No rear stones across these routes.
      apron(42.08,65.11,-19.58,-12,'stone')
      apron(48.87,53.79,-12,-8.92,'stone')
      const q=lane.at(55.16,-15.733)
      site.shelter=localFrame(q.x,q.z,angle+Math.PI)
    }
  }
  return out
}

export function arenaShelter(w){
  const f=w.sites.arenaParking?.shelter
  if(!f)return
  const {at}=f,{barrier,reserve}=clearanceTools(w)
  barrier(at(-2.772,-.874),at(2.772,-.874),.065,2.432)
  barrier(at(-2.772,-.87),at(-2.772,.892),.061,2.432)
  barrier(at(2.772,-.87),at(2.772,.892),.061,2.432)
  barrier(at(-1.781,-.493),at(1.781,-.493),.254,.488)
  awning(w,f,-3.015,3.015,-1.125,1.228,2.412,2.761)
  reserve(at(-2.981,0),at(2.981,0),2.475)
}
