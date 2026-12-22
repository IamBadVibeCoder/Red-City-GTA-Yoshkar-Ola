import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

const bays=[
  // Shop, segment, axis station, side offset, number of places.
  [359,5032,8.29,-6.88,1],[359,5032,12.603,-6.88,1],
  [13276,79782,12.582,-5.976,2],[13276,79782,11.755,5.979,3]
]
function forecourt(w,site,id,i,coords,finish='stone'){
  const e=edge(w.buildings[id].p,i)
  const p=[]
  for(const [u,d]of coords){
    const {x,z}=e.point(u,d)
    p.push(x,z)
  }
  site.pads.push(courtApron(w,{p,material:finish,access:false}))
}
export function remLots65(w){
  if(!w.sites.cherryBays||w.sites.remLots65)return []
  const site=w.sites.remLots65={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  const p=(...args)=>forecourt(w,site,...args)
  p(359,0,[[0,0],[71.2,0],[74.83,5.68],[-3.29,5.06]],'tar')
  p(359,1,[[-5.72,3.588],[15.68,3.61],[13.2,0],[0,0]],'tar')
  p(359,3,[[-2.25,3.41],[18.32,3.28],[13.2,0],[0,0]],'tar')
  p(360,0,[[.16,0],[73.89,0],[73.89,2.911],[.16,2.911]])
  p(360,2,[[11.89,0],[17.165,0],[17.165,3.258],[11.89,3.258]])
  p(13276,2,[[1.087,0],[22.33,0],[22.33,3.034],[11.013,3.169],[8.614,9.698],[1.087,9.693]],'tar')
  p(11014,10,[[0,0],[5.59,0],[6.119,2.6],[-.008,2.6]])
  // An unmarked lay-by interrupts the tree strip outside the bakery.
  // Leave this area available to the player. Simulated parking manoeuvres
  // are restricted to residential streets and service roads.
  const e=edge(w.buildings[359].p,0),pocket=[]
  for(const [u,d]of [[35.131,16.445],[36.614,9.463],[53.033,9.463],[54.739,16.417]]){
    const {x,z}=e.point(u,d)
    pocket.push(x,z)
  }
  site.pads.push(courtApron(w,{p:pocket,kerbs:[0,1,2]}))
  for(const [house,id,t,d,n]of bays){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+(d<0?Math.PI:0)
    const xy=(u,r)=>[s.a.x+u*s.dx-r*s.dz,s.a.z+u*s.dz+r*s.dx]
    out.push([-house,...xy(t,d),angle,n,true,'unmarked',.72])
    const side=Math.sign(d),half=n*1.42+.18,a=s.r.width*.5*side,b=d+side*2.965
    if(s.r.type!=='residential'){
      const poly=[...xy(t-half-.52,a),...xy(t+half+.52,a),...xy(t+half,b),...xy(t-half,b)]
      site.pads.push(courtApron(w,{p:poly,kerbs:[2]}))
    }
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  return out
}
