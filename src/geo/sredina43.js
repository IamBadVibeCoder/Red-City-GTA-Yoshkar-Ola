import {edge} from './blocks.js'
import {clearanceTools,localFrame} from './civic-square.js'
import {courtApron} from './court-aprons.js'

// The local OSM road and the parking aisle opposite stop at the edge of
// the older imagery. July 2026 panoramas show their westward continuations
// and the construction fence beyond the last banks of perpendicular bays.
export function sredinaRoad(w,vertex) {
  const prior=w.segments[78805],aisle=w.segments[83609],house=w.buildings[30345]
  if(prior?.r.name!=='улица Дмитрия Средина'||prior.b.x!==-5811.8||prior.b.z!==-625.4||
      house?.addr!=='улица Дмитрия Средина, 1'||house.p[0]!==-5980.5||!w.sites.frontier42||
      aisle?.r.type!=='service'||aisle.b.links.length!==1)return
  function extend(link,x,z){
    const a=link.b,b=vertex(x,z)
    const r={...link.r,unmarked:true,p:[a.x,a.z,b.x,b.z]}
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={id:w.segments.length,r,a,b,len,freight:0,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.roads.push(r)
    w.segments.push(s)
    a.links.push(s)
    b.links.push(s)
    w.layers.segments.insert(s,a.x,a.z,b.x,b.z,r.width*.5)
    return s
  }
  const s=w.sites.sredina43=extend(prior,-5954,-616.2)
  prior.r={...prior.r,unmarked:true}
  // The cameras east of block 3 show a continuous pale gravel link
  // across the vacant lots. It ends where the marked bays begin.
  const east=w.segments[78803],mid=w.segments[78804]
  if(east.r===mid.r&&mid.b===prior.a&&east.b===mid.a){
    east.r=mid.r={...mid.r,surface:'gravel'}
  }
  s.poleChain=[[10,-4.7],[39,-4.85],[73,-4.9],[95,-4.7],[133,-4.95]]
  w.sites.sredinaAisle=extend(aisle,-5947.9,-591.6)
}

// Counts are estimates in the space available after fitting the OSM
// footprint. Keep both approaches to the block and the lamppost gaps.
export function sredinaParking(w){
  const s=w.sites.sredina43
  if(!s)return []
  const rows=[]
  function bank(s,offset,positions){
    for(const [t,side,count] of positions){
      const x=s.a.x+t*s.dx-side*offset*s.dz,z=s.a.z+t*s.dz+side*offset*s.dx
      rows.push([-30345,x,z,Math.atan2(side*s.dz,side*s.dx),count,true,'concrete'])
    }
  }
  bank(s,6.53,[[25,1,12],[80,1,9],[112,1,10],[135,1,4],[22,-1,7],[56,-1,8],[113,-1,9]])
  bank(w.segments[83609],5.935,[[22,1,10]])
  bank(w.sites.sredinaAisle,5.935,[[17,1,10],[51,1,10],[83,1,8]])
  return rows
}

export function sredinaDoors(w){
  const b=w.buildings[30345],d=w.doors[2433],home=w.doors[7377]
  if(b?.addr!=='улица Дмитрия Средина, 1'||b.p[0]!==-5980.5||b.p.length!==176)return
  const {move}=clearanceTools(w)
  // Adding a new street changes the automatically selected porch. Restore
  // its old OSM wall and ID until actual numbered entrances are surveyed.
  if(w.sites.sredina43&&home?.b===b&&home.porch?.estimated){
    const wall=edge(b.p,24),u=wall.length*.5
    Object.assign(home.porch,wall.point(u),{i:24,u,nx:wall.nx,nz:wall.nz})
    const q=wall.point(u,.956)
    move(home,{...q,s:-wall.nx,c:wall.nz})
  }
  // The shop sign is in the recess left of the south-east bay window.
  if(d?.b!==b||d.tenants.length!==1||d.tenants[0].name!=='Ozon')return
  const wall=edge(b.p,26),u=wall.length*.688,q=wall.point(u)
  move(d,localFrame(q.x,q.z,wall.angle))
  const t=d.tenants[0],grid=w.layers.pois,bin=grid.at(t.x,t.z),i=bin.indexOf(t)
  if(i>=0)bin.splice(i,1)
  // Keep the register tied to the original branch, including looted tills.
  Object.assign(t,wall.point(u,-2.25),{savedTill:[t.x,t.z,t.name].join('|')})
  grid.insert(t,t.x,t.z)
}

export function sredinaGround(w){
  const road=w.sites.sredina43
  if(!road)return
  // Local coordinates along the new street and towards the shops. The
  // walkway bends behind the stop line around two projecting windows.
  function path(local,kerbs){
    const p=[]
    for(let i=0;i<local.length;i+=2){
      const u=local[i],d=local[i+1]
      p.push(road.a.x+u*road.dx-d*road.dz,road.a.z+u*road.dz+d*road.dx)
    }
    courtApron(w,{p,material:'stone',kerbs})
  }
  path([2.15,3.8, 4.12,3.8, 4.12,9.57, 42,9.57, 43.1,8.6,
    43.1,4.52, 66.27,4.52, 66.27,8.56, 67.23,9.57, 142,9.57, 149,7.58, 166,7.58,
    166,8.95, 155,8.95, 150,10.94, 57,10.94, 57,11.29,
    49.7,11.29, 49.7,9.32, 44.8,9.32, 44.8,10.70, 2.15,10.70],
    [1,3,4,6,7,9,10])
  path([-144,10.06, -4.11,10.06, -4.11,4.55, -2.14,4.55, -2.14,11.47,
    -144,11.47],[1,4])
  path([4.3,-4.69, 7.83,-4.69, 7.83,-22.92, 4.3,-22.92],[1,3])
}
