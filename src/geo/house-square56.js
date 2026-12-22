import {courtApron} from './court-aprons.js'

// Two streets, two different setbacks. Keep the longitudinal car spaces
// off traffic lanes, shop doors, shelter 20 and the footway at 51192.
export function houseSquare(w){
  if(w.sites.houseSquare||w.buildings[29900]?.retailCentre!=='services'||!w.sites.konakovaParking)return
  const site=w.sites.houseSquare={first:w.parking.length,count:0,areas:[]}
  for(const id of [8205,8206,11763]){
    const s=w.segments[id],side=s.r.width*.5
    const point=(u,d)=>[s.a.x+s.dx*u-s.dz*d,s.a.z+s.dz*u+s.dx*d]
    function apron(start,end,near,far,material='stone',kerbs){
      site.areas.push(courtApron(w,{material,kerbs,access:material==='tar',p:[
        ...point(start,near),...point(end,near),...point(end,far),...point(start,far)]}))
    }
    function row(start,end,places){
      apron(start,end,side-.46,side+3.067,'tar',[1,3])
      for(const u of places){
        const [x,z]=point(u,side+1.694)
        const bay={x,z,yaw:Math.atan2(s.dx,-s.dz),parallel:true,occupancy:.78}
        w.parking.push(bay)
        w.layers.parking.insert(bay,x,z)
        site.count++
      }
    }
    if(id===8205){
      apron(-8.76,23.965,5.115,10.196)
    }else if(id===8206){
      apron(2.281,38.839,8.172,18.19)
      apron(2.394,4.024,5.098,8.172)
      apron(16.79,22.948,5.098,8.172)
      apron(37.305,38.682,5.098,8.172)
      row(4.024,16.79,[7.376,13.512])
      row(22.948,37.305,[26.421,33.18])
      apron(38.839,111.186,8.172,11.925)
      apron(38.839,45.297,11.925,24.38)
      row(44.121,97.86,[48.417,54.811,61.459,68.62,76.21,83.67,92.708])
    }else{
      row(12.761,43.134,[16.209,22.64,36.611])
      apron(23.298,37.682,24.274,27.788)
      apron(26.798,38.03,16.98,24.274)
      apron(26.87,33.87,6.645,16.98)
    }
  }
}
