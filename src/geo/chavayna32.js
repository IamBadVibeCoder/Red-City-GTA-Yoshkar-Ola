import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {listedBranches,movePoint} from './branches.js'

// The small extension on the west wall has a street entrance and a ramp
// into the courtyard. Keep the centre line of the mapped drive unobstructed.
export const ch32={
  end:12.45,depth:1.9,wall:3.85,
  poles:[2.105,6.767],centre:4.436,axis:11.91,half:.34,
  radius:2.139,sill:3.03,rise:1.115,cap:5.09
}
export const earlierChavayna=[
  [7482,[527.176,-104.285,'Оптика для всей семьи','optician']],
  [7658,[537.783,-100.268,'Шкаф','cafe']]
]
function passage(w,b,box){
  const west=edge(b.p,2),q=ch32,at=west.point
  function wall(u,v,t,d,r,h){
    const a=at(u,v),b=at(t,d),len=Math.hypot(a.x-b.x,a.z-b.z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r,top:h},a.x,a.z,b.x,b.z,5.08)
  }
  wall(1.47,0,1.47,q.depth-.083,.083,q.wall)
  wall(1.47,q.depth-.083,q.end,q.depth-.083,.083,q.wall)
  wall(q.end,0,q.end,q.depth-.083,.083,q.wall)
  for(const d of q.poles)wall(q.axis-.149,d,q.axis+.149,d,.193,q.cap)
  const {x,z}=at(q.axis,q.centre)
  const frame={x,z,c:west.nx,s:west.nz}
  const gateway={frame,u:0,r:q.radius,sill:q.sill,rise:q.rise,top:q.cap}
  const slab=(u,d,r,v,base,h,gateway)=>{
    const p=[at(u,d),at(u,v),at(r,v),at(r,d)].flatMap(a=>[a.x,a.z])
    const span={p,base,h,gateway,...box(p)}
    w.layers.ceilings.insert(span,span.left,span.top,span.right,span.bottom,5)
  }
  slab(q.axis-q.half,q.centre-q.radius,q.axis+q.half,q.centre+q.radius,q.sill,q.cap,gateway)
  b.chavayna32=true
}
export function chavaynaShops(world,contains,box){
  if(!world.sites.addresses47||world.sites.chavaynaShops)return
  const b=world.buildings[857],optic=world.doors[7482],coffee=world.doors[7658]
  if(b?.suburbHome!=='address47'||!b.doors.includes(optic)||!b.doors.includes(coffee)||
     optic.tenants[0]?.type!=='optician'||coffee.tenants[0]?.name!=='Шкаф')return
  const front=edge(b.p,3),end=edge(b.p,2)
  const places=world.sites.chavaynaShops=[]
  // Both of these OSM thresholds had a residential marker until the
  // numbered vestibules moved to the north side of the block.
  for(const [d,u,k]of [[optic,23.62,'optic'],[coffee,12.91,'coffee']]){
    const t=d.tenants[0]
    movePoint(world.layers.doors,d,front.point(u))
    const {x,z}=front.point(u,-2.83)
    movePoint(world.layers.pois,t,{x:+x.toFixed(3),z:+z.toFixed(3),savedTill:[t.x,t.z,t.name].join('|')})
    if(k==='optic')t.branchHours='Mo-Fr 09:00-19:00; Sa-Su 10:00-17:00'
    d.ch32=k
    places.push(d)
  }
  const first=world.doors.length
  for(const [name,type,i,u,k,hours]of [
    ['Марпромхолод','company',3,33.8,'cold','Mo-Fr 08:00-17:00'],
    ['Матур','travel_agency',2,2.86,'travel','Mo-Fr 09:00-19:00; Sa 10:00-14:00'],
    ['Шаурма Хаус','fast_food',3,6.18,'food','10:00-23:00']
  ]){
    const [t]=listedBranches(world,contains,[[name,type,'chavayna47',[[b.id,b.addr,i,u]]]])
    if(!t)continue
    t.branchHours=hours
    const d=world.doors.at(-1)
    if(k==='travel')movePoint(world.layers.doors,d,end.point(u,ch32.depth))
    d.ch32=k
    places.push(d)
  }
  if(world.doors.length-first===3){
    passage(world,b,box)
    // The optician has a broad tiled landing. The narrower paved strip at
    // Marpromkholod runs between the flower borders, clear of the street.
    for(const [u,half,start,end]of [[23.62,1.403,2.448,5.62],[33.8,1.065,2.975,5.776],[6.18,1.052,2.785,5.39]]){
      const p=[front.point(u-half,start),front.point(u+half,start),
        front.point(u+half,end),front.point(u-half,end)].flatMap(q=>[q.x,q.z])
      courtApron(world,{p,material:'stone'})
    }
  }
}

export function chavaynaSteps(w,steps){
  for(const d of w.sites.chavaynaShops||[]){
    if(d.ch32==='optic')steps(d,1.01,2.45,1.365,1.026,7,d,true)
    if(d.ch32==='food')steps(d,1.157,2.786,1.041,.891,6,d)
    if(d.ch32==='cold')steps(d,1.06,2.978,1.07,1.092,8,d)
  }
}

// Both ends of the courtyard connector are also nodes of other drives.
// Keep every link and ID while allowing for the extension at no. 32.
export function chavaynaJunction(w,frontier){
  const west=w.roads[3019],north=w.roads[3654],walk=w.roads[18704]
  if(!frontier||walk?.p[2]!==553.2||walk.p[3]!==-113.6||w.buildings[857]?.addr!=='бульвар Чавайна, 32'||west?.p[4]!==523.3||
    west.p[5]!==-125.1||north?.p[6]!==553.2||north.p[8]!==523.3||north.p[9]!==-125.1)return
  west.p=west.p.slice()
  north.p=north.p.slice()
  walk.p=walk.p.slice()
  walk.p[2]=north.p[6]=553.38
  walk.p[3]=north.p[7]=-114.07
  west.p[4]=north.p[8]=522.23
  west.p[5]=north.p[9]=-125.98
}
