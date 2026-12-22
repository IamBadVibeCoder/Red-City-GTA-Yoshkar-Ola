import {courtApron} from './court-aprons.js'

// OSM's two detached cashier buildings are joined by a curved colonnade.
// The local Z axis points out to the roundabout. Its origin is the fork of
// the two mapped paths from the boulevard, on the axis of the grandstand.
function axes(x,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  return {x,z,angle,c,s,at:(u,d)=>({x:x+c*u-s*d,z:z+s*u+c*d})}
}
export const druzhbaArch=axes(-1077.4,-734.7,1.148)
export const gymAxis=axes(-1044.4,-717.6,1.913)
export const gymPosts=[-15.78,-10.49,-5.966,5.966,11.86,16.734]
export const gateAxis=.44,gateDepth=.51,gateSill=5.025
const portal=(u,d)=>druzhbaArch.at(gateAxis+u,gateDepth+d)

function colonnade(side){
  const x=side<0?-16.938:18.915,d=side<0?10.574:9.323
  const p=[]
  for(let i=0;i<7;i++){
    const t=i/6
    p.push(portal(5.861*side*(1-t)+x*t,.161+(d-.161)*t*(.307+.693*t)))
  }
  return p
}
export const galleries=[colonnade(-1),colonnade(1)]
const coords=pts=>pts.flatMap(p=>[p.x,p.z])

function grounds(w,ice){
  const a=ice.at,b=gymAxis.at
  const island=(at,points)=>coords(points.map(([u,d])=>at(u,d)))
  const holes=[
    island(a,[[-21.61,8.5],[-9.32,8.5],[-8.23,9.76],[-8.23,19.254],[-21.61,19.254]]),
    island(a,[[-14.64,23.01],[-3.34,23.01],[-3.34,31.27],[-14.64,31.27]]),
    island(a,[[5.65,8.876],[17.112,8.876],[17.112,15.383],[15.27,17.872],[11.74,18.49],[7.24,17.622],[5.65,15.83]]),
    island(b,[[5.48,7.88],[21.074,7.88],[21.074,15.269],[15.24,15.269],[13.62,16.76],[5.48,16.76]]),
    island(b,[[5.48,19.72],[13.556,19.72],[13.556,29.61],[5.48,29.61]]),
    island(b,[[-16.47,7.72],[-5.173,7.72],[-5.173,14.14],[-7.38,16.17],[-12.75,16.17],[-16.47,12.941]])
  ]
  const p=[-1109.31,-743.96,-1102.34,-762.44,...coords([a(-23.6,22),a(-23.6,-1.2),a(19.52,-1.2),
    a(19.6,-12.1),a(23.4,-12.1),a(23.4,1.21)]),-1032.57,-771.36,-1007,-779.2,-1007,-743,
    ...coords([b(-19.14,-7.277),b(-18,-5.1),b(-7.31,1.11),b(7.23,1.148),b(19.55,-5.4),b(22.5,-5.41),b(22.5,16.1)]),
    -1067.26,-700.19,-1083.9,-706.486,-1087.743,-702.164,-1116.07,-712.59,-1117.35,-720.95,
    -1117.37,-726.62,-1116.79,-731.26,-1115.34,-736.62]
  return courtApron(w,{p,holes,material:'stone',access:false})
}

export function druzhbaIndex(w,box,ice,{post,platform,moveDoor,reserve}){
  const d=w.doors[900]
  if(d?.b.id!==5813||d.tenants[0]?.name!=='Теннисный корт'||!w.sites.venues.ice)return
  const hall=w.sites.venues.gym=d.b
  hall.venue='gymnastics'
  hall.h=11.12
  hall.levels=3
  // The mapped curve follows the canopy corners. At pavement level the
  // two blue stair towers project past that arc. Keep the boulevard wall,
  // rear corners and centre anchor, but do not let players enter the sides.
  const at=gymAxis.at
  hall.p=[...hall.p.slice(0,6),...coords([at(-18.24,-5.5),at(-18.36,-.971),
    at(-9.694,-.971),at(-9.694,0),at(0,0),at(9.76,0),at(9.76,-.971),at(19.52,-.971)])]
  Object.assign(hall,box(hall.p))
  hall.name=d.tenants[0].name='Центр гимнастики'
  d.tenants[0].branchHours='Mo-Fr 08:00-20:00'
  w.doors[899].tenants[0].branchHours='06:30-22:00'
  moveDoor(d.id,gymAxis,0)
  d.exitLabel='На площадь стадиона'
  d.stairs=platform(gymAxis,0,5.116,2.38,3.8,.508,4,d)
  // Follow the crosswalk to the centre of the square, avoiding both
  // planting beds. Leave the old pavement on the boulevard unobstructed.
  d.measuredWalk={depth:1.324,road:w.segments[21242],
    path:[1.324,2.38,3.924,16.51].map(v=>gymAxis.at(0,v)).concat({x:-1077.4,z:-734.7})}
  for(const u of gymPosts)post(gymAxis.at(u,2.112),.226,3.6)
  reserve(gymAxis,-18.3,19.67,-4.41,7.811)

  const [north,south]=[8015,8014].map(i=>w.buildings[i])
  if(north?.p[0]!==-1094||south?.p[0]!==-1067.2)return
  const gate=w.sites.druzhbaGate={north,south,grilles:[],perimeter:[],pad:grounds(w,ice)}
  for(const b of [north,south]){
    b.venue='ticketOffice'
    b.h=5.634
  }
  gate.lamps=[]
  for(const [f,u,d] of [[ice,-11.493,10.168],[ice,12.738,10.133],[gymAxis,-10.97,10.321],[gymAxis,12.834,11.396]]){
    const p=f.at(u,d)
    post(p,.144,3.911)
    gate.lamps.push({...p,angle:f.angle})
    for(const k of [-1,1])w.sites.civicLamps.push({...f.at(u+k*.771,d),y:3.325,druzhba:true})
  }
  function line(a,b,r,top){
    const len=Math.hypot(b.x-a.x,b.z-a.z)
    const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
    w.layers.fixed.insert({s,r,top,druzhba:true},a.x,a.z,b.x,b.z,5+r)
    return s
  }
  function beam(points,base,h){
    const p=coords(points),part={...box(p),p,base,h}
    w.layers.ceilings.insert(part,part.left,part.top,part.right,part.bottom,5)
  }
  beam([portal(-5.96,-1.152),portal(5.96,-1.152),portal(5.96,1.152),portal(-5.96,1.152)],gateSill,5.813)
  for(const [f,l,r] of [[ice,-18.845,19.624],[gymAxis,-18.842,19.402]]){
    beam([f.at(l,-1.05),f.at(r,-1.05),f.at(r,2.476),f.at(l,2.476)],3.49,4.082)
  }
  for(const k of [-1,1]){
    post(portal(k*3.104,0),.511,5.72)
    line(portal(k*4.226,0),portal(k*5.236,0),.976,5.679)
  }
  for(const row of galleries)for(let i=1;i<row.length;i++){
    const s=line(row[i-1],row[i],.069,2.502)
    gate.grilles.push(s)
    if(i<row.length-1)post(row[i],.424,4.632)
    const edge=(u,k)=>({x:s.a.x+s.dx*u-s.dz*k,z:s.a.z+s.dz*u+s.dx*k})
    beam([edge(0,-.728),edge(s.len,-.728),edge(s.len,.728),edge(0,.728)],3.811,4.686)
  }
  // Facing the rink, leave the original gate to the side entrance clear
  // for both pedestrians and the story photograph from the opposite verge.
  for(const [a,b,n] of [
    [ice.at(-23.56,22.304),ice.at(-23.56,-46.58),15],
    [ice.at(-23.56,-53.86),ice.at(-23.56,-99.13),10],
    [gymAxis.at(22.267,16.214),gymAxis.at(22.267,-115.64),29]
  ]){
    const s=line(a,b,.129,2.045)
    gate.perimeter.push({...s,n})
    for(let i=0;i<=n;i++)post({x:a.x+(b.x-a.x)*i/n,z:a.z+(b.z-a.z)*i/n},.297,2.31)
  }
}
