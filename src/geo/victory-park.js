// The front steps, and not the outer kerb of the OSM polygon, extend
// forward from the lobby. OSM node 2353400444 supplies the front door.
export const club={x:-1265.2,z:-679.1,nx:.935075,nz:.354451}
club.angle=Math.atan2(-club.nx,club.nz)
export const clubAt=(u,v)=>({x:club.x+club.nz*u+club.nx*v,z:club.z-club.nx*u+club.nz*v})
export const fountains=[
  // OSM 106199694 and 106199704. Fix the axis on the exterior long edge.
  [-1254.3,-665,-1260.8,-647,-1250.7,-643.4,-1244.2,-661.4],
  [-1240.8,-702.1,-1249.3,-679.1,-1238.8,-675.3,-1230.3,-698.2]
].map(p=>{
  const x=(p[0]+p[2]+p[4]+p[6])/4,z=(p[1]+p[3]+p[5]+p[7])/4
  const length=Math.hypot(p[0]-p[2],p[1]-p[3]),width=Math.hypot(p[4]-p[2],p[5]-p[3])
  const angle=Math.atan2(p[1]-p[3],p[0]-p[2]),c=Math.cos(angle),s=Math.sin(angle)
  return {x,z,length,width,angle,p,at:(u,d)=>({x:x+c*u-s*d,z:z+s*u+c*d})}
})
export function prepareVictory(data){
  const b=data.buildings[29738]
  if(b?.p[24]!==-1266.7||b.parts?.[8]?.h!==.3||b.doors?.[1]?.x!==-1263.958)return
  const {x,z,nx,nz}=club
  Object.assign(b.doors[1],{x,z,nx,nz,osm:2353400444})
  const corners=[[-12.21,-.055],[10.78,-.055]].flatMap(([u,d])=>Object.values(clubAt(u,d)))
  b.p.splice(24,4,-1270.9,-668.4,...corners,-1262.4,-689.6)
  b.palace=true
  b.h=11.9
  const p=[]
  for(const a of [[-12.3,-.08],[-12.3,1.43],[10.87,1.43],[10.87,-.08]])p.push(...Object.values(clubAt(...a)))
  const north=b.parts[1]?.p
  if(north?.[16]===-1262.4&&north[18]===-1287.2){
    const dx=north[18]-north[16],dz=north[19]-north[17]
    const len=Math.hypot(dx,dz),nx=-dz/len,nz=dx/len
    const points=[[north[16],north[17]],[north[18],north[19]]]
    const edge=points.flat().concat(points.reverse().flatMap(([x,z])=>[x+nx*1.14,z+nz*1.14]))
    b.spans=[{p,base:3.58,h:4.34},{p:edge,base:3.514,h:4.32}]
  }else b.spans=[{p,base:3.58,h:4.34}]
}
export function courtyard(world){
  const d=world.doors[2096]
  if(!d?.b?.palace)return
  const stairs=d.stairs={...club,at:clubAt,half:10.768,start:3.254,depth:4.768,count:4,height:.602,porch:true}
  const slope=stairs.ramp={...stairs,count:0,depth:9.363,start:2.839,edge:-9.137,elevated:true}
  for(const u of [-stairs.half,slope.edge]){
    const a=clubAt(u,slope.start),b=clubAt(u,slope.depth)
    const s={a,b,dx:club.nx,dz:club.nz,len:slope.depth-slope.start}
    world.layers.fixed.insert({s,r:.044,thinRail:slope},a.x,a.z,b.x,b.z,5.08)
  }
  world.sites.courtyardSteps.push(stairs)
  for(const u of [-9.46,7.99]){
    const {x,z}=clubAt(u,.955)
    world.layers.fixed.insert({x,z,r:.403,top:3.599},x,z,x,z,5.55)
  }
  for(const f of fountains){
    const len=f.length-f.width
    for(const delta of [-.5,.5]){
      const a=f.at(-f.length/2+f.width*.25,f.width*.25*delta*2),b=f.at(f.length/2-f.width*.25,f.width*.25*delta*2)
      const length=len+f.width*.5
      const s={a,b,len:length,dx:(b.x-a.x)/length,dz:(b.z-a.z)/length}
      world.layers.fixed.insert({s,r:f.width*.25,top:.396},a.x,a.z,b.x,b.z,8.5)
    }
    for(let i=0;i<4;i++){
      const a={x:f.p[i*2],z:f.p[i*2+1]},b={x:f.p[(i*2+2)%8],z:f.p[(i*2+3)%8]}
      const len=Math.hypot(b.x-a.x,b.z-a.z),s={a,b,len,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len}
      world.layers.fixed.insert({s,r:.161,top:.422},a.x,a.z,b.x,b.z,5.5)
    }
  }
  world.sites.victoryClub=true
}
export function clubForecourt(x,z,r){
  if(x< -1290||x> -1200||z< -724||z> -618)return false
  const u=(x-club.x)*club.nz-(z-club.z)*club.nx,d=(x-club.x)*club.nx+(z-club.z)*club.nz
  return u>=-40-r&&u<34+r&&d> -3-r&&d<39+r
}
