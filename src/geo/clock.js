// The town clock follows game time, including jumps on sleep or load.
// The one western staircase serves both floors of the banquet wing.
// Local u is measured from the river end of OSM edge 29.
export const ballroom={x:985.6,z:-389.7,angle:Math.atan2(19,14.4),u:15.828}
export const dial={x:1003.6,y:15.6,z:-369.5}
export const clockMinutes=7
export const clockHours=[9,12,15,18,21]
export function clockPhase(minutes){
  if(minutes<540||minutes>=1260+clockMinutes)return -1
  const p=(minutes%180)/clockMinutes
  return p>=0&&p<1?p:-1
}

// Three distinct openings in the four surveyed piers of the gate. The top
// of each opening varies continuously across its width. Local +d points
// east onto the square and local u is transverse to the passage.
const angle=Math.atan2(6.2,16.7)-Math.PI/2
export const gate={x:782.45,z:23.4,angle,c:Math.cos(angle),s:Math.sin(angle)}
export const portals=[
  {u:-11.19,r:1.101,sill:3.58,d:-.18,half:4.91},
  {u:0,r:3.409,sill:6.32,d:0,half:8.914},
  {u:14.19,r:1.066,sill:3.58,d:-.389,half:4.964}
]
export function gatePoint(u,d){
  return {x:gate.x+u*gate.c-d*gate.s,z:gate.z+u*gate.s+d*gate.c}
}
export function gateCeiling(p,x,z,margin){
  const u=Math.abs((x-gate.x)*gate.c+(z-gate.z)*gate.s-p.u)+margin
  return p.sill+Math.sqrt(Math.max(0,p.r*p.r-u*u))
}
export function gateStone(x,y,z){
  const u=(x-gate.x)*gate.c+(z-gate.z)*gate.s
  const d=(z-gate.z)*gate.c-(x-gate.x)*gate.s
  if(y<=15.6&&u>=-8.16&&u<=10.78&&Math.abs(d)<8.91)return y>=gateCeiling(portals[1],x,z,.025)
  if(y<=10.69)for(const p of [portals[0],portals[2]]){
    if(Math.abs(d-p.d)<p.half&&u>=(p.u<0?-13.72:10.76)&&u<=(p.u<0?-8.14:17.68))
      return y>=gateCeiling(p,x,z,.025)
  }
  if(y<=18.86)return Math.max(Math.abs(u-1.24),Math.abs(d))<7.51
  if(y<=25.8)return Math.max(Math.abs(u-1.24),Math.abs(d))<5.89
  const r=y>37?4.7*(53.25-y)/16.25:4.49
  return r>0&&(u-1.24)**2+d*d<r*r
}
export function gateLights(world){
  const pier=world.buildings[23127]
  if(pier?.name!=='Благовещенская башня'||pier.spans?.length!==3)return
  for(const [i,p] of portals.entries())pier.spans[i].portal=p
  const posts=world.sites.towerLamps=[]
  for(const [u,d] of [[-5.73,11.18],[6.02,11.18],[6.02,-11.18],[-5.73,-11.18],[-5.73,26.83],[6.02,26.83]]){
    const {x,z}=gatePoint(u,d)
    const p={x,z,y:4.37,r:.153,angle,tower:true}
    posts.push(p)
    for(let i=0;i<3;i++){
      const a=angle+i*Math.PI*2/3
      world.sites.civicLamps.push({x:x+.917*Math.cos(a),z:z+.917*Math.sin(a),y:4.346,tower:true})
    }
    world.layers.fixed.insert(p,x,z,x,z,5.3)
  }
  world.sites.tower=pier
}

// Balcony coordinates. The exit is cut into a cylinder, so its jambs are
// the endpoints of a chord, not tangents or rectangular protrusions.
export const gallery={x:1012.4,z:-358.75,angle:Math.atan2(16.7,13.6),floor:6.638}
export const turret={u:13.953,d:-1.535,r:3.553}
const R=1.074,angleOut=.776,L=Math.sqrt(turret.r**2-R**2)
export const shutters=[
  {u:-8.226,d:-.31,r:R,angle:0},
  {u:turret.u-Math.sin(angleOut)*L,d:turret.d+Math.cos(angleOut)*L,r:R,angle:angleOut}
]
const [enter,exit]=shutters
const exitRadius=1.135,bend=Math.PI/2-angleOut,d=exit.d+exitRadius*(1-Math.cos(bend))
const enterRadius=d-enter.d,start=enter.u+enterRadius,end=exit.u-Math.sin(bend)*exitRadius
const first=enterRadius*Math.PI/2,last=first+end-start
export const trackLength=last+exitRadius*bend
export const offsets=[0,1.868,2.668,3.396,4.14,4.94,5.691,6.472,7.194,7.97,8.805,9.521,11.337]
export function clockPoint(distance){
  if(distance<0)return {u:enter.u,d:enter.d+distance,yaw:Math.PI/2}
  if(distance<first){
    const yaw=(first-distance)/enterRadius
    return {u:start-enterRadius*Math.sin(yaw),d:enter.d+enterRadius*Math.cos(yaw),yaw}
  }
  if(distance<last)return {u:start+distance-first,d,yaw:0}
  if(distance<trackLength){
    const t=(distance-last)/exitRadius
    return {u:end+exitRadius*Math.sin(t),d:d-exitRadius*(1-Math.cos(t)),yaw:-t}
  }
  return {u:exit.u+Math.sin(angleOut)*(distance-trackLength),d:exit.d-Math.cos(angleOut)*(distance-trackLength),yaw:-bend}
}
export function march(phase){
  if(phase<0||phase>=1)return null
  return (phase-.046)/.908*(trackLength+offsets.at(-1)+3.27)-1.687
}
const ease=v=>v<0?0:v>1?1:v*v*(3-2*v)
export function doorMotion(phase,right){
  if(phase<0)return 0
  return right?ease((phase-.486)/.059)*ease((1-phase)/.065):
    ease(phase/.064)*ease((.517-phase)/.062)
}
