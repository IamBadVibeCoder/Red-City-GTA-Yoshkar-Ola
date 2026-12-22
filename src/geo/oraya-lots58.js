import {courtApron} from './court-aprons.js'
import {localFrame} from './civic-square.js'

export function orayaLots58(w){
  if(w.sites.orayaLots58||!w.sites.konakovaLots57||w.buildings[23225]?.addr!=='улица Орая, 64')return []
  const site=w.sites.orayaLots58={first:w.parking.length,count:0,areas:[]}
  const out=[]
  for(const [id,bays,rows] of [
    [83174,[14.63,32.19,53.35,63.79],[]],
    [24996,[],[[17.64,-5.58,6],[43.64,-5.49,8],[66.32,-5.54,5]]],
    [41385,[],[[20.05,-5.54,6],[42.08,-5.51,6],[66.87,-5.52,7]]]
  ]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)
    const lane=localFrame(s.a.x,s.a.z,angle),at=lane.at
    function apron(start,end,near,far,material='tar',kerbs){
      const p=[at(start,near),at(end,near),at(end,far),at(start,far)].flatMap(p=>[p.x,p.z])
      site.areas.push(courtApron(w,{p,kerbs,material,access:false}))
    }
    for(const t of bays){
      const {x,z}=at(t,4.137),bay={x,z,yaw:angle+Math.PI*.5,parallel:true,occupancy:.819}
      w.parking.push(bay)
      w.layers.parking.insert(bay,x,z)
      site.count++
    }
    for(const [u,d,n] of rows){
      const c=at(u,d)
      out.push([-23225,c.x,c.z,angle+Math.PI,n,true,'unmarked',.634])
      site.count+=n
      apron(u-n*1.42-.26,u+n*1.42+.26,-2.116,d-2.931,'tar',[1,3])
    }
    if(id===83174){
      apron(9.13,72.04,2.1,5.51,'tar',[1,[2,0,26.99],[2,29.03,46.84],[2,49.19,62.91],3])
      apron(6.83,73.43,5.51,7.51,'stone')
      apron(12.8,73.43,-2.1,-3.68,'stone',[2])
      apron(5.18,6.83,4.5,23.4,'stone',[[1,3.01,18.9],3])
    }
    if(id===41385){
      apron(8.44,78.1,2.1,4.67,'stone',[2])
      apron(8.54,78.38,-8.51,-10.28,'stone',[2])
    }
  }
  return out
}
