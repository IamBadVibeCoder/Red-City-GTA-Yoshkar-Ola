import {courtApron} from './court-aprons.js'

// Upper bridge and lower station approach use different sides of the
// north stair house. Open the flank on the axis of footpath 28108 and
// leave an independent aperture for the landing above the platform.
export function stationStair(w,b){
  const [,,ax,az,bx,bz]=b.p
  const x=(ax+bx)/2,z=(az+bz)/2,angle=Math.atan2(az-bz,ax-bx)
  const dx=Math.cos(angle),dz=Math.sin(angle)
  const at=(u,v)=>({x:x+u*dx-v*dz,z:z+u*dz+v*dx})
  const width=6.112,length=28.619,top=11.378
  const sides=[
    [-width,0,width,0],[-width,0,-width,length],
    [width,0,width,22.87],[width,26.796,width,length],
    [-width,length,.143,length],[4.198,length,width,length]
  ]
  for(const [u,v,U,V] of sides){
    const a=at(u,v),b=at(U,V),len=Math.hypot(U-u,V-v)
    const s={a,b,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,len}
    w.layers.fixed.insert({s,r:.091,top,stationWall:true},a.x,a.z,b.x,b.z,5.17)
  }
  // The actual ceiling starts above the corridor below the top flight.
  const ceiling={p:b.p,base:top,h:top+1.382}
  w.layers.ceilings.insert(ceiling,b.left,b.top,b.right,b.bottom,5)
  w.sites.stationStair={x,z,angle,at,width,length,top,sides}
}

const railAngle=.89,c=Math.cos(railAngle),s=Math.sin(railAngle)
const rail=(u,v)=>[-595.8+c*u-s*v,1351.7+s*u+c*v]
function surface(w,point,ring,material='tar',kerbs,holes){
  const polygon=p=>p.flatMap(([u,v])=>point(u,v))
  return courtApron(w,{p:polygon(ring),material,kerbs,holes:holes?.map(polygon)})
}
function forecourt(w){
  // The station square has a single, generous paved apron rather than a
  // separate verge and kerbs between the ends of the five OSM approaches.
  const yard=[[ -23,-53],[-19.3,-44],[-20.8,-37],[-32,-17.5],[-42,-17.5],[-42,-12.89],
    [-7,-12.89],[9,-12.89],[21,-16.46],[36.2,-19.05],[36.2,-25.52],
    [32,-25.766],[30,-28],[29,-49.7],[32.6,-51.8],[36.9,-51.98],[36.9,-58.8],
    [21.3,-59.6],[18.4,-61.1],[16.628,-68.95],[-4.7,-69.54],
    [-8.7,-64.62],[-15,-61.2],[-29,-60.45],[-29,-54.4]]
  const circle=Array.from({length:36},(_,j)=>{
    const a=2*Math.PI*j/36
    return [3.53+15.37*Math.cos(a),-39.92+15.58*Math.sin(a)]
  })
  surface(w,rail,yard,'tar',[1,2,6,10,11,12,13,16,17,18,20,21,24],[circle])
  surface(w,rail,[[-40.84,-12.96],[-7,-12.96],[9,-12.96],[21,-16.53],[40.73,-19.75],
    [40.73,2.4],[-40.84,2.4]],'stone',[0,1,[3,0,13]])
  surface(w,rail,[[-56.61,-12.81],[-40.75,-12.81],[-40.75,22.85],[-56.61,22.85]],'stone')
  w.sites.stationRing=circle.map(([u,v])=>rail(u,v))
}

// Measured perpendicular rows around the steam memorial and adjoining
// gardens. Gaps reserved for pedestrian crossings, kiosks and bus bays.
const banks=[
  [72609,20,11,-6.32,.48],[72609,54.12,10,-6.32,.42],
  [1184,14.4,8,-5.43,.63],[1185,7.44,4,-5.43,.75],
  [18888,25.41,10,-6.22,.71],[18894,29.88,12,-6.22,.47],
  [18889,10.06,5,-6.24,.76],[18889,30.23,5,-6.24,.74],
  [18892,21.95,4,-6.22,.63],[18892,35.22,4,-6.22,.67],[18893,8.49,4,-6.22,.72]
]
export function stationParking(w){
  if(w.sites.station?.id!==322||!w.sites.stationStair)return []
  forecourt(w)
  const rows=[]
  for(const [id,t,count,d,occupancy] of banks){
    const s=w.segments[id],x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
    rows.push([-322,x,z,Math.atan2(s.dz,s.dx)+Math.PI,count,true,'marked',occupancy])
  }
  w.sites.stationBanks={first:w.parking.length,count:rows.reduce((n,r)=>n+r[4],0),banks}
  return rows
}

const busBanks=[
  [36526,16.22,7,6.349,.82],
  [36527,25.39,5,6.348,.87],
  [36528,29.24,6,5.587,.73],
  [61136,16.29,8,5.358,.71],
  [61138,14.38,7,5.358,.75]
]

export function coachParking(w){
  if(w.sites.coach?.id!==29651||w.buildings[28932]?.addr!=='Ленинский проспект, 6')return []
  const a=.339,co=Math.cos(a),si=Math.sin(a)
  const point=(u,v)=>[2523+u*co-v*si,995+u*si+v*co]
  const pad=(p,mat,kerbs)=>surface(w,point,p,mat,kerbs)
  // Passenger access from Leninsky and the marked exit lane. Leave the
  // zebra, the drop-off platform and both bends unobstructed.
  pad([[-22.4,18.3],[13.2,18.3],[11.3,36.8],[5.3,41.3],[-5,45.6],[-20.9,45.6]],'tar')
  pad([[-14.3,18.1],[12.87,18.1],[12.87,26.83],[8.95,29.83],[4.56,27.29],[-14.3,27.29]],'stone',[5])
  pad([[-22.34,43.6],[-4.7,43.6],[-4.7,61.86],[-22.34,61.86]])
  pad([[-139.8,40.86],[-32.05,40.86],[-32.05,56.15],[-139.8,56.15]])
  pad([[-132,18.13],[-42.3,18.13],[-42.3,30.23],[-132,30.23]],'stone')
  for(const [u,r] of [[-108.57,5.19],[-70.36,5.247]]){
    pad([[u-r,30.23],[u+r,30.23],[u+r,40.91],[u-r,40.91]],'stone')
  }
  const rows=[]
  for(const [id,t,count,d,occupancy] of busBanks){
    const s=w.segments[id],x=s.a.x+t*s.dx-d*s.dz,z=s.a.z+t*s.dz+d*s.dx
    rows.push([-28932,x,z,Math.atan2(s.dz,s.dx),count,true,'marked',occupancy])
    if(id<60000){
      const half=count*1.42+.128
      const p=(u,v)=>[x+u*s.dx-v*s.dz,z+u*s.dz+v*s.dx]
      courtApron(w,{p:[...p(-half,-3.11),...p(half,-3.11),...p(half,2.966),...p(-half,2.966)]})
    }
  }
  // The drop-off approach has only 2–5 m segments. The last four bays
  // are player accessible but reserved from automatic parking manoeuvres.
  rows.push([-29651,...point(-6.745,30.555),a+Math.PI,4,true,'marked',.88])
  w.sites.coachBanks={first:w.parking.length,count:rows.reduce((n,r)=>n+r[4],0),banks:busBanks}
  return rows
}
