import {localFrame,clearanceTools} from './civic-square.js'

// A marked grip point faces down -normal. Positive normal is the side the
// player approaches from. The beam height is absolute in the city scene.
export const firstBar=localFrame(5180.744,-2283.781,-.217)
export const pullUpHeight=2.251
export const barPost=.966

function equipmentClear(w,f,front,back,half){
  for(const u of [-half,0,half])for(let t=-back;t<front+.201;t+=.333){
    const p=f.at(u,t)
    if(w.structural(p.x,p.z,.257)||w.floor(p.x,p.z)>.002)return false
  }
  return true
}
function pose(f,id,kind,width,front,back,side){
  return {x:f.x,z:f.z,yaw:f.angle,id,kind,height:pullUpHeight,ground:0,width,clearance:{front,back,side}}
}
export function indexPullUps(w){
  const list=w.sites.pullUps=[]
  if(w.sites.waterTower){
    const {post}=clearanceTools(w)
    for(const k of [-1,1])post(firstBar.at(k*barPost,0),.059,2.4)
    list.push(pose(firstBar,0,'park',1.814,2.45,1.4,.613))
  }
  // Existing climbing frames have two beams and cross rungs. Register
  // only the clear side. Keep IDs stable, even if an adjacent prop moves.
  for(const p of w.sites.recreation||[]){
    if(p.kind!=='climb')continue
    for(const k of [1,-1]){
      const f=localFrame(p.x-k*.478*p.s,p.z+k*.478*p.c,p.ang+(k<0?Math.PI:0))
      if(!equipmentClear(w,f,2,.56,.683))continue
      list.push(pose(f,p.id+1,'ladder',3.009,2,.56,.683))
      break
    }
  }
  return list
}
