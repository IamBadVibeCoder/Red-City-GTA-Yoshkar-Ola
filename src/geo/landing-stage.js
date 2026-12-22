// Axis of OSM stair 7808, then the two gangways and the floating walk.
const x0=979.7,z0=-283.8
const high=Math.hypot(14.3,10.5)
const c=10.5/high,s=14.3/high
const left=-22.47,right=24.52,foot=4.706,back=-3.93
const bottom=-2.117,floating=-2.819
const spans=[-5.86,6.11]
export const rentalSlot=12
export const stage={x:x0,z:z0,c,s,angle:Math.atan2(s,c),high,left,right,foot,back,bottom,floating,spans,steps:16,half:8.31}
export const stageAt=(u,d)=>({x:x0+c*u+s*d,z:z0+s*u-c*d})
export const stageLocal=(x,z)=>({u:(x-x0)*c+(z-z0)*s,d:(x-x0)*s-(z-z0)*c})
export function byLanding(x,z){
  return x>954&&x<1010&&z> -316&&z< -255
}
export function landingLevel(x,z){
  const {u,d}=stageLocal(x,z)
  if(d< -9.69||d>high)return null
  if(d<=-7.56)return u>=-21.4&&u<=22.1?floating:null
  if(d<back){
    if(spans.every(v=>Math.abs(u-v)>1.05))return null
    return floating+(bottom-floating)*(d+7.56)/(back+7.56)
  }
  if(u<left||u>right)return null
  return d<=foot?bottom:bottom*(high-d)/(high-foot)
}
export function pierLimit(x,z,r,car){
  const {u,d}=stageLocal(x,z)
  if(u<left-r||u>right+r||d< -10||d>high+r)return false
  if(car)return true
  if(Math.abs(u-20.5)<1.77+r&&Math.abs(d-1.52)<1.385+r)return true
  if(Math.abs(d-3.24)<.285+r&&(Math.abs(u+16.3)<1.385+r||Math.abs(u+12.3)<1.385+r))return true
  if(d< -9.69+r||d< -7.56&&Math.abs(u-.35)>21.75-r)return true
  if(d<back+r&&d> -7.56-r)return spans.every(v=>Math.abs(u-v)>1.05-r)
  return d>=back&&d<foot&&d<high&&Math.min(right-u,u-left)<r
}
export function preparePier(world){
  const names=[7808,14099,14100,14111,14112,14119,14120]
  const steps=world.roads[names[0]]
  if(steps?.p[0]!==994||steps.p[1]!==-294.3)return
  world.sites.pier=true
  for(const id of names)world.roads[id].landingStage=true
}
export function atPierObject(x,y,z){
  const {u,d}=stageLocal(x,z)
  if(Math.abs(u-20.5)<1.795&&Math.abs(d-1.52)<1.41&&y<bottom+2.29)return true
  if(Math.abs(d-3.24)<.31&&(Math.abs(u+16.3)<1.41||Math.abs(u+12.3)<1.41)&&y<bottom+1.062)return true
  if(d>=back&&d<=foot&&Math.min(Math.abs(u-left),Math.abs(u-right))<.09&&y<bottom+1)return true
  if(Math.abs(d-back)<.071&&u>left&&u<right&&spans.every(t=>Math.abs(u-t)>1.12)&&y<bottom+.946)return true
  if(d>=foot&&d<=high&&Math.abs(Math.abs(u)-stage.half)<.068&&y<bottom*(high-d)/(high-foot)+.99)return true
  return false
}
export function quayPosts(result){
  const line=(u,d,v,e,top,r=.064,pierRail=false)=>{
    const a=stageAt(u,d),b=stageAt(v,e)
    const len=Math.hypot(a.x-b.x,a.z-b.z)
    result.obstacles.push({...a,s:{a,b,dx:(b.x-a.x)/len,dz:(b.z-a.z)/len,len},r,top,pierRail})
  }
  for(const side of [-1,1]){
    const edge=side<0?left:right
    line(side*stage.half,foot,side*stage.half,high,1,.126,true)
    line(edge,foot,edge,high,1,.126)
    line(edge,foot,side*stage.half,foot,bottom+.31,.12)
  }
  // The kiosk and the two benches leave the middle aisle free.
  for(const [u,d,w,h] of [[20.5,1.52,3.54,2.77],[-16.3,3.24,2.77,.57],[-12.3,3.24,2.77,.57]]){
    const t=w*.5,hf=h*.5
    const top=bottom+(w>3?2.29:1.062)
    line(u-t,d-hf,u+t,d-hf,top)
    line(u-t,d+hf,u+t,d+hf,top)
    line(u-t,d-hf,u-t,d+hf,top)
    line(u+t,d-hf,u+t,d+hf,top)
  }
}
