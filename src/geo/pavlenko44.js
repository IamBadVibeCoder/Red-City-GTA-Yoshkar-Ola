import {courtApron} from './court-aprons.js'

// The shop apron is south of the access lane. Leave breaks between the
// parking groups at the main steps and just before the junctions.
const bays=[
  [354,79808,1,14.51,6],[354,79808,1,35.86,4],[354,79809,1,8.67,5],
  [347,9330,-1,18.55,4],[347,9330,-1,53.42,4],[347,9330,-1,72.15,5],
  [347,9324,1,24.7,3],[347,9324,1,55.55,3],
  [440,23143,-1,19.65,7]
]
const active=w=>w.sites.nurseryAisle&&w.buildings[13189]?.addr==='улица Павленко, 51'
function point({a,dx,dz},u,d){return [a.x+u*dx-d*dz,a.z+u*dz+d*dx]}

export function pavlenkoParking(w){
  if(!active(w))return []
  return bays.map(([house,id,sign,u,n])=>{
    const s=w.segments[id],angle=Math.atan2(sign*s.dz,sign*s.dx)
    return [-house,...point(s,u,sign*5.953),angle,n,true,'unmarked']
  })
}

export function streetSpaces(w){
  if(!active(w))return
  const pad=(s,coords,material='tar',kerbs)=>{
    const p=[]
    for(let i=0;i<coords.length;i+=2)p.push(...point(s,coords[i],coords[i+1]))
    courtApron(w,{p,material,kerbs,access:false})
  }
  for(const [,id,side,t,count] of bays){
    const s=w.segments[id],half=count*1.42+.21,a=t-half,b=t+half
    pad(s,[a-.52,2.1*side,b+.52,2.1*side,b,8.99*side,a,8.99*side],'tar',[1,3])
  }
  const shop=w.segments[79808]
  pad(shop,[2.28,-8.25,45.965,-9.54,45.965,-2.16,2.28,-2.16],'stone')
  pad(w.segments[79809],[-1.077,-9.48,24.49,-13.12,26.01,-2.16,-.244,-2.16],'stone')
  const s=w.segments[35756]
  // At Pavlenko 51 a continuous sidewalk runs directly past the four
  // porches. Each facade cut extends to the pavement and the service door.
  pad(s,[-1.39,3.39,70.2,3.85,70.2,6.32,61.51,6.28,61.51,9.21,
    56.06,9.14,56.06,6.23,43.39,6.1,43.39,8.98,38.17,8.91,38.17,6.04,
    24.81,5.91,24.81,8.75,19.67,8.68,19.67,5.86,7.77,5.74,7.77,8.53,
    2.64,8.44,2.64,5.67,-1.39,5.63],'stone')
  const parallel=(seg,sign,times)=>{
    for(const t of times){
      const [x,z]=point(seg,t,sign*4.016)
      const place={x,z,yaw:Math.atan2(sign*seg.dx,-sign*seg.dz),parallel:true}
      w.layers.parking.insert(place,x,z)
      w.parking.push(place)
    }
  }
  pad(s,[2.77,-2.17,63.41,-2.17,61.8,-5.62,4.41,-5.62],'tar',[1,2,3])
  parallel(s,-1,[8.41,16.45,24.49,32.53,40.57,48.61,56.65])
  const lane=w.segments[9477]
  for(const start of [14.4,44.1]){
    pad(lane,[start-4.62,2.16,start+12.65,2.16,start+11.89,5.57,start-3.86,5.57],'tar',[1,3])
    parallel(lane,1,[start,start+8.04])
  }
}
