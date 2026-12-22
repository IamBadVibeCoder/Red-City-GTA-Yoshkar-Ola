import {courtApron} from './court-aprons.js'

const bays=[
  // Building, road, centre line station, signed offset and number of cars.
  [30099,60470,14.2,5.96,4],[30099,60470,45.21,5.96,6],[30099,60470,63.38,5.96,5],
  [12772,30721,12.76,-5.84,3],[12772,30721,31,-5.84,5],[12772,30721,48.91,-5.84,5],
  [12772,30719,15.2,-5.97,4],
  [12772,30729,32.6,5.95,6],
  [12775,41795,19.5,-5.94,5],[12775,41795,39.6,-5.94,6],[12775,41795,66.1,-5.94,7],
  [12774,41796,19.35,-5.91,8],
  [12775,41798,29.52,5.91,5],[12775,41798,51.25,5.91,7],
  [12776,30767,23,-5.91,6],[12776,30767,48.74,-5.91,7],
  [23162,47025,14.55,-5.81,3]
]
const roadside=[
  [1077,37036,13.23,3.892,8],
  [29704,30761,14.3,-3.89,7],
  [29704,30744,24.5,-3.89,9],
  [22,23557,12.78,3.88,5],
  [12772,30717,12.3,3.89,5]
]
function xy(s,t,d){
  return [s.a.x+t*s.dx-d*s.dz,s.a.z+t*s.dz+d*s.dx]
}
function pad(w,site,s,t,d,half,deep){
  const inner=Math.sign(d)*(s.r.width*.5-.07),outer=d+Math.sign(d)*deep
  const p=[...xy(s,t-half,inner),...xy(s,t+half,inner),...xy(s,t+half,outer),...xy(s,t-half,outer)]
  site.pads.push(courtApron(w,{p,material:'tar',kerbs:[1,2,3],access:false}))
}
export function cherryBays(w){
  if(!w.sites.libknekhtaBays||w.sites.cherryBays)return []
  const site=w.sites.cherryBays={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  for(const [house,id,t,d,n]of bays){
    const s=w.segments[id],[x,z]=xy(s,t,d)
    const angle=Math.atan2(s.dz,s.dx)+(d<0?Math.PI:0)
    out.push([-house,x,z,angle,n,true,'unmarked',.72])
    pad(w,site,s,t,d,n*1.42+.2,2.973)
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  return out
}
export function cherryParallel(w){
  const site=w.sites.cherryBays
  if(!site||site.parallel)return
  site.parallel=w.parking.length
  for(const [house,id,t,d,n]of roadside){
    const s=w.segments[id],side=Math.sign(d)
    const yaw=Math.atan2(side*s.dx,-side*s.dz)
    for(let i=0;i<n;i++){
      const [x,z]=xy(s,t+8.21*i,d),spot={x,z,yaw,parallel:true,occupancy:.66}
      w.parking.push(spot)
      w.layers.parking.insert(spot,x,z)
    }
    pad(w,site,s,t+(n-1)*4.105,d,(n-1)*4.105+4.03,1.66)
    site.groups.push({house,id,t,d,n,parallel:true})
    site.count+=n
  }
}
