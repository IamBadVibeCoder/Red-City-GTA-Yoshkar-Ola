import {railing} from './quay.js'

// OSM 596656470, 1395647448, 1395647444, at Брюгге 5. u follows the
// embankment, d points out into the river. Keep the existing street nodes
// and their IDs. Heights and section widths are fitted to the game bank.
const a=railing[14],b=railing[15],angle=Math.atan2(b.z-a.z,b.x-a.x)
const c=Math.cos(angle),s=Math.sin(angle)
export const dockAt=(u,d)=>({x:a.x+c*u-s*d,z:a.z+s*u+c*d})
const local=(x,z)=>({u:(x-a.x)*c+(z-a.z)*s,d:(z-a.z)*c-(x-a.x)*s})
export const nearDock=(x,z)=>x>1113&&x<1157&&z>105&&z<145
const top=1.48,foot=6.67,level=-2.79,steps=16
const left=19.45,right=21.83,edge=2.53,north=-1.16
const front=6.67,back=28.3,start=1.65,end=25.77,width=2.38
const ribs=[
  [start,end,front,front+width],[start,end,back-width,back],
  [start,start+width,front+width,back-width],[end-width,end,front+width,back-width]
]
const bars=[
  [north,0,north,edge],[north,edge,left,edge],[right,0,right,top],
  [left,1.96,left,foot],[right,top,right,foot]
]
const boats=[6,8.35,10.7,13.05,15.4,17.75]
export const dock={angle,a,top,foot,steps,level,left,right,north,edge,ribs,bars,boats,front,back,start,end,width}
const floating=(u,d,r=0)=>u>=start-r&&u<=end+r&&d>=front-r&&d<=back+r&&
  (u<=start+width+r||u>=end-width-r||d<=front+width+r||d>=back-width-r)
const flight=(u,d,r=0)=>u>=left-r&&u<=right+r&&d>=top-r&&d<=foot+r
function height(u,d){
  if(d<0)return d>-.5&&u>=north&&u<1.48?0:null
  if(u>=north&&u<=right&&d<=(u<left?edge:top))return 0
  if(flight(u,d))return level*(d-top)/(foot-top)
  return floating(u,d)?level:null
}
export function dockLevel(x,z){
  const {u,d}=local(x,z)
  return height(u,d)
}
export function dockInWater(x,z,r){
  const {u,d}=local(x,z)
  return floating(u,d,r)||flight(u,d,r)||
    d>=front+width-r&&d<=front+width+3.46+r&&boats.some(v=>Math.abs(u-v)<r+.93)
}
export function dockLimit(x,z,r,car=false,y=0){
  const {u,d}=local(x,z)
  if(car)return u>=north-r&&u<=right+r&&d>=-r&&d<=edge+r||flight(u,d,r)||floating(u,d,r)
  for(const [a,b,h,k] of bars){
    const t=Math.max(0,Math.min(1,h===a?(d-b)/(k-b):(u-a)/(h-a)))
    const v=a+(h-a)*t,w=b+(k-b)*t
    if((u-v)**2+(d-w)**2<(r+.046)**2&&(!y||y<(height(v,w)??0)+1.08))return true
  }
  if(y||height(u,d)==null)return false
  // Erode only the exposed perimeter. Corners and the gangway junction
  // remain traversable in both directions. The promenade is always open.
  for(let i=0;i<8;i++){
    const v=u+Math.cos(i*Math.PI/4)*r,w=d+Math.sin(i*Math.PI/4)*r
    if(w>=0&&height(v,w)==null)return true
  }
  return false
}
export function prepareBrugesDock(w){
  if(!w.sites.square||w.roads[7807]?.p[0]!==1155.7||w.roads[14717]?.p[2]!==1118.7)return
  w.sites.brugesDock=true
  for(const i of [7807,14716,14717,14719,14720]){
    const r=w.roads[i]
    r.landingStage=true
    // Automatic short-span inference raised two pieces of the pontoon
    // to street level and kept adjacent water incorrectly dry.
    if(r.inferredBridge)r.inferredBridge=r.bridge=false
  }
}
