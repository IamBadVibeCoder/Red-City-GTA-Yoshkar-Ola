import {placeNumberedPorch} from './medvedevo-homes41.js'
import {courtApron} from './court-aprons.js'

// The centreline of the gravel lane is at the east gates. Keep both
// short bends at the south end of no. 9 and all their old connections.
export const eastBends=[
  [[6206],-8379.8,270.7,-8376.98,270.7],
  [[6206],-8377.1,265.5,-8376.61,265.5],
  [[6206,6207],-8373.3,207.9,-8372.82,207.9],
  // The lane also passes the exterior fire stairs of the kindergarten.
  [[6207],-8251.5,196,-8251.32,193.63],
  [[6207],-8252.2,194,-8252.04,191.3],
  [[6207],-8256,192.3,-8255.82,189.47],
  [[6207,12633],-8315.2,188,-8315.04,185.48]
]
export function eastYard70(w,vertex){
  const turn=w.segments[39970]
  if(turn?.b.x!==eastBends[0][3]||w.buildings[7399]?.addr!=='Лесная улица, 10'||w.sites.eastAisle70)return
  // The drive beside no. 10 stops short of the school. Don't join it
  // to the south drive beyond the strip of grass.
  const a=turn.b,b=vertex(-8379.61,315.74)
  const r={type:'service',width:4.54,drive:true,unmarked:true,surface:'gravel',p:[a.x,a.z,b.x,b.z]}
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const s={id:w.segments.length,r,a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,freight:0}
  w.roads.push(r)
  w.segments.push(s)
  a.links.push(s)
  b.links.push(s)
  w.sites.eastAisle70=s
  // Stairwells from older versions were numbered using only streets
  // already on the map. Publish the new spur after those IDs are assigned.
  return ()=>w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
}

const point=({a,dx,dz},t,d)=>[a.x+t*dx-d*dz,a.z+t*dz+d*dx]
export function eastBays70(w){
  const spur=w.sites.eastAisle70
  if(!spur||w.sites.eastBays70)return []
  const site=w.sites.eastBays70={first:w.parking.length,count:0,groups:[],pads:[]},out=[]
  function gravel(s,points){
    site.pads.push(courtApron(w,{p:points.flatMap(([t,d])=>point(s,t,d)),material:'grit',access:false}))
  }
  for(const [house,s,t,d,n]of [[7410,w.segments[39972],23.34,6.36,2],
    [7410,w.segments[39972],32.74,6.36,1],[7399,spur,34.12,-6.28,2]]){
    const sign=Math.sign(d),a=t-1.42*n-.84,b=t+1.42*n+.84
    const yaw=Math.atan2(s.dz*sign,s.dx*sign)
    out.push([-house,...point(s,t,d),yaw,n,true,'gravel',.53])
    gravel(s,[[a-.9,2*sign],[a,d+3.16*sign],[b,d+3.16*sign],[b+.9,2*sign]])
    site.groups.push({house,id:s.id,t,d,n})
    site.count+=n
  }
  return out
}

// Lesnaya 8 and 10 had estimated doors on the street instead of the
// courtyard. Associate each old key with the nearest longitudinal bay.
export const lesnayaEntries70=[
  [7406,8,0,[[7.66,5643],[18.7,null],[30.28,5642]]],
  [7410,9,0,[[5.84,5651],[17.44,null],[31.26,5652]]],
  [7399,10,0,[[8.38,5631],[20.52,null],[30.5,5630]]]
]

export function lesnaya70(w){
  if(!w.sites.ruemSchool70||w.sites.lesnaya70)return
  for(const [id,number,,rows]of lesnayaEntries70){
    const b=w.buildings[id]
    if(b?.addr!=='Лесная улица, '+number||b.levels!==2||b.p.length!==8||b.porches.length!==2)return
    for(const [,key]of rows)if(key!==null){
      const d=w.doors[key]
      if(d?.b!==b||!d.porch?.estimated||!d.extra||d.theme!=='residential')return
    }
  }
  const site=w.sites.lesnaya70={first:w.doors.length,entries:[]}
  for(const [id,number,i,rows]of lesnayaEntries70){
    const b=w.buildings[id]
    b.lesnaya70=number
    for(const [j,[u,key]]of rows.entries()){
      placeNumberedPorch(w,b,i,u,j+1,key,2,'lesnaya70')
      site.entries.push(key==null?w.doors.at(-1):w.doors[key])
    }
    b.porches.sort((a,b)=>a.stairNo-b.stairNo)
  }
}
