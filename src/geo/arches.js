// Three marked OSM driveways cross a single residential courtyard. The
// passages on the west and east also have separate pedestrian bays visible
// beside the gates. Preserve the existing road graph and building IDs.
export const archways = [
  {name:'Восток',a:{x:2705.4,z:-578.1},b:{x:2688.8,z:-583.9},side:-1,vertices:[0,1]},
  {name:'Север',a:{x:2697.4,z:-672.3},b:{x:2692.3,z:-657.5},side:0},
  {name:'Запад',a:{x:2532,z:-634.6},b:{x:2549.2,z:-628.8},side:1,vertices:[5,4]}
].map(g=>{
  const {a,b}=g, length=Math.hypot(b.x-a.x,b.z-a.z)
  const nx=(a.x-b.x)/length,nz=(a.z-b.z)/length,angle=Math.atan2(-nx,nz)
  const point=(u,d)=>({x:a.x+u*nz+d*nx,z:a.z-u*nx+d*nz})
  return {...g,length,nx,nz,angle,point}
})
export function prepareArches(data) {
  const b=data.buildings.find(o=>o.addr==='бульвар Ураева, 4' && o.p[0]===2704.6 && o.spans?.length===3)
  if(!b)return
  b.mirny=true
  for(const g of archways) {
    if(!g.side)continue
    const [i,j]=g.vertices
    const x=b.p[i*2],z=b.p[i*2+1],u=b.p[j*2],v=b.p[j*2+1]
    const dx=g.side*g.nz*2.88,dz=-g.side*g.nx*2.88
    b.p[2*i]+=dx; b.p[2*i+1]+=dz
    b.p[2*j]+=dx; b.p[2*j+1]+=dz
    b.spans.push({p:[x,z,x+dx,z+dz,u+dx,v+dz,u,v],base:3.8,h:b.h,foot:true})
  }
}

function barrier(world,a,b,r=.086) {
  const len=Math.hypot(b.x-a.x,b.z-a.z)
  const s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
  world.layers.fixed.insert({s,r},a.x,a.z,b.x,b.z,5.88)
}

// Short pitch, two entrances and a small setback behind each goal.
export const pitch={x:2579.37,z:-488.8,angle:.331,ends:17.2,touch:9.12}
export const pitchFence=[
  [-17.2,-9.12,-17.2,9.12],[17.2,-9.12,17.2,9.12],
  [-17.2,9.12,-12.1,9.12],[-9.65,9.12,17.2,9.12],
  [-17.2,-9.12,9.65,-9.12],[12.1,-9.12,17.2,-9.12]
]
export function pitchPoint(u,d) {
  const {x,z,angle}=pitch
  return {x:x+u*Math.cos(angle)-d*Math.sin(angle), z:z+u*Math.sin(angle)+d*Math.cos(angle)}
}

export function indexingMirny(world){
  const b=world.sites.boulevard.find(b=>b.mirny)
  if(!b)return
  for(const g of archways) {
    if(!g.side)continue
    const u=2.719*g.side
    barrier(world,g.point(u,-.28),g.point(u,-g.length+.28),.351)
  }
  for(const [x,z,u,v] of pitchFence)barrier(world,pitchPoint(x,z),pitchPoint(u,v))
  for(const sign of [-1,1]) {
    const a=15.74*sign
    for(const z of [-1.6,1.6])barrier(world,pitchPoint(a,z),pitchPoint(a+sign,z))
  }
  // Verified business fronts on the east wall, independent of OSM tenants.
  const gate=archways[0],{nx,nz}=gate
  for(const [u,label,theme] of [[-7.11,'ГорГаз12','hardware'],[6.39,'Skinlav','cosmetics']]){
    const p=gate.point(u,2.4)
    if(world.blocked(p.x,p.z,.51))continue
    const building=u<0?b:world.sites.boulevard.find(q=>q.p[0]===2733.5)
    if(!building)continue
    const d={...p,nx,nz,id:world.doors.length,b:building,label,theme,extra:true,tenants:[],sign:true}
    world.doors.push(d)
    building.doors.push(d)
    world.layers.doors.insert(d,p.x,p.z)
  }
}
