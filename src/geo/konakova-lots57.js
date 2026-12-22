import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

// There is just over four metres between the street edge and the
// podium. Keep a parallel row here and perpendicular bays opposite.
export function konakovaLots57(w){
  if(w.sites.konakovaLots57||!w.sites.konakovaParking||w.buildings[30341]?.p[0]!==244.5)return []
  const site=w.sites.konakovaLots57={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [id,bays,rows] of [
    [12385,[],[[21.95,-5.56,4]]],
    [12386,[12.61],[[11.5,5.51,4]]],
    [12387,[11.13,22.58],[[12.85,5.489,5]]],
    [12388,[10.76,21.59,32.54],[[11.87,5.51,5],[29.21,5.49,4]]]
  ]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    const lane=localFrame(s.a.x,s.a.z,angle),at=lane.at
    function apron(start,end,near,far,material='tar',kerbs){
      const p=[at(start,near),at(end,near),at(end,far),at(start,far)].flatMap(p=>[p.x,p.z])
      site.areas.push(courtApron(w,{p,kerbs,material,access:false}))
    }
    for(const t of bays){
      const {x,z}=at(t,-4.075),bay={x,z,yaw:angle-Math.PI*.5,parallel:true,occupancy:.753}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.count++
    }
    for(const [u,d,n] of rows){
      const c=at(u,d)
      out.push([-30341,c.x,c.z,angle+(d<0?Math.PI:0),n,true,'unmarked',.715])
      site.count+=n
      apron(u-n*1.42-.26,u+n*1.42+.26,2.105*Math.sign(d),d+2.931*Math.sign(d),'tar',[1,3])
    }
    if(id===12385){
      apron(4.41,26.61,-19.94,-16.73,'stone',[[2,0,5.11],[2,7.71,20.66]])
      apron(4.41,5.95,-16.73,-2.14,'stone',[1,3])
      apron(18.9,21.5,-16.73,-8.491,'stone',[1,3])
      apron(12.54,16.35,-15.31,-12.13,'tar',[0,1,2,3])
      apron(26.61,29.72,-19.94,-16.73,'stone',[0,2])
    }else{
      const a=id===12386?4.1:0,b=id===12388?34.64:s.len
      if(id===12387){
        // A single linden on the narrow verge between the parked cars.
        apron(5.72,b,-2.1,-5.39,'tar',[2,3])
        apron(0,5.72,-5.748,-6.8,'stone',[0])
        apron(5.72,b,-5.39,-6.8,'stone')
      }else{
        apron(a,b,-2.1,-5.39,'tar',[2])
        apron(a,b,-5.39,-6.8,'stone')
      }
    }
  }
  return out
}
