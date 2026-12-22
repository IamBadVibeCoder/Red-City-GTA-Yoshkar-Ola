import {clearanceTools,localFrame} from './civic-square.js'
import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'

// On the OSM centreline, the northbound van grazed the western door.
// The aerial view shows the car entrance on the opposite side, with a
// parking court behind the shop. Retain the three junctions and the
// existing end at the church, including the path to the small chapel.
export const yolaBends74=[
  [[3543,12153],-8084.4,477.1,-8060.36,478.69],
  [[3543],-8082.2,444.2,-8056.793,423.81],
  [[3543],-8077.4,439,-8074.38,420.32]
]

const homes=[8945,8944,10456,13268,13265,13266,13267]
const pt=(s,t,d)=>[s.a.x+s.dx*t-s.dz*d,s.a.z+s.dz*t+s.dx*d]
const wall=(e,u,v)=>[e.x+u*e.nz+v*e.nx,e.z-u*e.nx+v*e.nz]

// The western court is served from the kindergarten side of the pipes.
// The paved turn by №27 only has a walking link to the row at №30.
export function forestTale74(w){
  if(!w.sites.forestTale74||w.sites.forestTale74.pads.length||homes.some((id,i)=>
      w.buildings[id]?.addr!=='улица Шумелёва, '+(i+26)))return
  const site=w.sites.forestTale74
  for(const id of homes)w.buildings[id].forestTale74=true
  // The roof is visible below the four residential floors in both
  // views of the grocery arcade at the corner. Keep all four doors.
  const arcade=w.buildings[20425]
  if(arcade?.doors.length===4&&w.doors[1596]?.b===arcade){
    arcade.h=3.754
    arcade.roofShape='flat'
    arcade.roofHeight=0
    arcade.levels=1
    arcade.arcade74=true
  }
  ground(w,site)
  footways(w,site)
  frontage(w,site)
}

const groups=[
  [10395,23732,36.132,6.679,7],
  [8944,42410,29.571,5.92,4],
  [8944,42410,49.34,5.92,6],
  [8944,42410,67.26,5.92,4],
  [8944,42410,89.07,5.92,4],
  [10456,36986,23.53,6.176,7],
  [10456,84383,17.716,6.136,7],
  [13268,84383,69.34,6.136,7],
  [13268,84385,18.994,6.069,3],
  [13265,36988,58.74,6.229,6],
  [13265,36988,77.13,6.229,6],
  [13265,36988,90.01,6.229,3],
  [13266,36994,15.8,-5.935,3],
  [13266,36994,87.31,-5.935,5],
  [13267,42405,16.325,5.935,4],
  [13267,42405,71.34,5.935,4],
  [8945,68926,45.21,6.474,3,true],
  [8945,68926,74.613,6.474,2,true],
  [20425,42439,30.23,-7.544,5,true],
  [20425,42439,58.993,-7.544,3,true]
]

export function forestTaleBays74(w){
  if(!w.sites.shumelyova73||w.sites.forestTale74)return []
  const site=w.sites.forestTale74={groups:[],pads:[]}
  // The door remains on the west wall, reached from the pavement
  // along Shumelyova, not from the car entrance beyond the shop.
  const d=w.doors[1291],road=w.segments[68931]
  if(d?.b.id===10395&&road.b.x===-8060.36){
    const path=[{x:d.x+d.nx*.941,z:d.z+d.nz*.941},{x:-8085.891,z:472.891}]
    d.measuredWalk={path,road,depth:.941}
  }
  site.first=w.parking.length
  site.count=0
  const out=[]
  for(const [house,id,t,d,n,main]of groups){
    const s=w.segments[id],side=Math.sign(d),yaw=Math.atan2(side*s.dz,side*s.dx)
    const [x,z]=pt(s,t,d)
    const interval=main?{id,from:t-1.42*n,to:t+1.42*n,d}:undefined
    out.push([-house,x,z,yaw,n,true,'unmarked',.72,interval])
    site.groups.push({house,id,t,d,n})
    site.count+=n
  }
  return out
}

function ground(w,site){
  const pad=(points,kerbs,material='tar',access=false)=>{
    site.pads.push(courtApron(w,{p:points.flat(),kerbs,material,access}))
  }
  const verge=(s,a,b,d,kerbs,main)=>{
    const dir=Math.sign(d),lip=dir*(s.r.width*.5-.093),k=lip+dir*1.117
    pad([pt(s,a-.998,lip),pt(s,a,k),pt(s,a,d-dir*.536),pt(s,a+.512,d),
      pt(s,b-.512,d),pt(s,b,d-dir*.536),pt(s,b,k),pt(s,b+.998,lip)],kerbs,'tar',main)
  }
  for(const [,id,t,d,n,main]of groups){
    if(id===36988||id===36994||id===42405)continue
    const width=n*1.42+.752
    verge(w.segments[id],t-width,t+width,d+Math.sign(d)*3.021,[1,5],!!main)
  }
  verge(w.segments[36988],45.18,95.24,9.256,[1,5])
  verge(w.segments[36994],10.613,38.82,-8.969,[1,5])
  verge(w.segments[36994],79.528,95.173,-8.969,[1,5])
  verge(w.segments[42405],9.694,22.764,8.969,[1,5])
  verge(w.segments[42405],45.162,78.722,8.969,[1,5])
}

// Face-to-face paving runs have a joint at the corners. The paths down
// to the aisle stop at the edge of its asphalt, not across the whole road.
function footways(w,site){
  const pad=(points,material='tar',kerbs)=>{
    site.pads.push(courtApron(w,{p:points.flat(),material,kerbs,access:false}))
  }
  const link=(e,a,b,start,end,material,kerbs)=>{
    pad([wall(e,a,start),wall(e,b,start),wall(e,b,end),wall(e,a,end)],material,kerbs)
  }
  function walk(id,i,lo,hi,lane,from=.16,till=.16){
    const b=w.buildings[id],e=edge(b.p,i)
    if(id===13265){
      // Two small spruces separate the shop path from the dwelling.
      // The pavement runs on the street side of the trees, then skirts
      // the blue handrail in front of entrance 2.
      const bend=(a,z,lower,outer)=>pad([wall(e,a,lower),wall(e,z,lo),wall(e,z,hi),wall(e,a,outer)])
      link(e,3.673,7.47,lo,hi)
      link(e,7.47,14.124,5.156,5.742)
      bend(14.124,15.46,5.156,5.742)
      link(e,15.46,24.844,lo,hi)
      bend(27.231,24.844,3.594,5.433)
      link(e,27.231,40.046,3.594,5.433)
      bend(40.046,41.885,3.594,5.433)
      link(e,41.885,e.length-till,lo,hi)
    }else link(e,from,e.length-till,lo,hi)
    for(const door of b.doors){
      const p=door.porch||door.ruem66
      if(p?.i!==i)continue
      const u=p.u,half=door.porch?1.196:1.75
      link(e,u-half,u+half,.055,lo)
      if(!lane)continue
      const s=w.segments[lane],dot=-e.nx*s.dz+e.nz*s.dx
      const foot=x=>{
        const [X,Z]=wall(e,x,0)
        const d=((X-s.a.x)*s.dz-(Z-s.a.z)*s.dx)/dot-(s.r.width*.5-.043)/Math.abs(dot)
        return wall(e,x,d)
      }
      pad([wall(e,u-half,hi),wall(e,u+half,hi),foot(u+half),foot(u-half)])
    }
    return e
  }
  // Nos. 26 and 27 are separated by a tree belt. At 26 the main
  // pedestrian route is between the raised pipe and the parked cars.
  const west=walk(8945,1,2.284,4.114)
  link(west,-1.522,west.length+6.024,6.818,8.562)
  for(const p of w.buildings[8945].porches)link(west,p.u-1.11,p.u+1.11,4.114,6.818)
  walk(8944,2,2.344,4.192,42410)
  const turn=w.segments[42410]
  const hook=(t,d)=>pt(turn,t,-d)
  pad([hook(100.681,2.161),hook(102.352,6.28),hook(102.68,25.342),hook(104.717,28.767),
    hook(110.262,28.767),hook(111.445,25.721),hook(112.411,7.867),hook(115.49,2.161)],'tar',[1,2,4,5])
  pad([hook(104.717,28.767),hook(106.859,40.233),pt(w.segments[36988],64.586,9.256),
    pt(w.segments[36988],68.285,9.256),hook(109.09,39.184),hook(107.107,28.767)])
  // Three approaches from the lawn to the south wall of the first new
  // brick block. The shop arcade extends round the opposite corner.
  walk(10456,3,2.729,4.581,84383)
  const front=edge(w.buildings[10456].p,1)
  link(front,-5.431,front.length+5.73,5.325,7.431)
  link(edge(w.buildings[10456].p,0),-4.382,18.691,3.519,5.431)
  const ninety=walk(13268,0,2.453,4.362,0,4.362)
  const leg=walk(13268,5,2.453,4.362,84383,.16,4.362)
  pad([wall(leg,leg.length-4.362,2.453),wall(leg,leg.length-2.453,2.453),
    wall(ninety,4.362,2.453),wall(ninety,4.362,4.362),wall(leg,leg.length-4.362,4.362)])
  const market=w.buildings[20425]
  for(const side of [4,5,6]){
    const e=edge(market.p,side)
    link(e,.012,e.length-.012,.041,2.928,'stone')
    if(side<6){
      const j=edge(market.p,side+1)
      pad([wall(e,e.length-.012,.041),wall(e,e.length-.012,2.928),wall(j,.012,2.928),wall(j,.012,.041)],'stone')
    }
  }
  walk(13265,2,2.458,4.533,36988)
  walk(13266,2,2.324,3.553,36994)
  walk(13267,2,2.664,4.565,42405)
  const east=edge(w.buildings[13267].p,0)
  link(east,-6.812,east.length+4.9,5.744,7.752)
  for(const id of [13265,13266,13267]){
    const bottom=edge(w.buildings[id].p,3)
    link(bottom,-4.165,bottom.length+4.814,5.94,7.818)
  }
  // On the shop side of the main street the original pedestrian trace is
  // still visible between the tree line and the shuttered service wall.
  const shop=edge(w.buildings[10395].p,2)
  link(shop,-27.081,shop.length+6.64,.075,3.552,'stone')
  const s=w.segments[23732]
  pad([pt(s,17.119,2.112),pt(s,20.795,8.277),pt(s,22.512,9.341),
    pt(s,23.338,9.341),pt(s,23.338,2.112)])
}

// Service door on the street block and the residential wings have
// different depths. The first loggia over the shops starts above their roof.
function frontage(w,site){
  const {post,barrier,reserve}=clearanceTools(w)
  const frame=site.trainer=localFrame(-8115.264,580.68,-1.4921)
  for(const sign of [-1,1]){
    const x=sign*1.127
    post(frame.at(x,0),.074,2.126)
    barrier(frame.at(x,-.533),frame.at(x,.533),.17,1.411)
  }
  reserve(frame.at(-1.51,0),frame.at(1.51,0),1.81)
  for(const id of [10456,13268,13265,13266,13267]){
    const b=w.buildings[id]
    for(const p of b.porches){
      const e=edge(b.p,p.i)
      for(const sign of [-1,1]){
        const u=p.u+sign*1.319
        barrier(e.point(u,.162),e.point(u,.955),.167,2.571)
      }
    }
  }
}
