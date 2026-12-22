import {courtApron} from './court-aprons.js'
import {edge} from './blocks.js'
import {awning,localFrame,clearanceTools} from './civic-square.js'

export const rodCanopy=(height,width,x)=>height+2.318+.316*(1-(x/width)**2)

export function rodnichok70(w,steps){
  const door=w.doors[1239],b=w.buildings[8941]
  if(!w.sites.eastAisle70||door?.b!==b||door.tenants[0]?.name!=='Родничок'||b.rodnichok70)return
  const side=edge(b.p,1),frame=localFrame(side.x,side.z,side.angle)
  const {barrier,reserve}=clearanceTools(w)
  const site=b.rodnichok70={u:26.7,low:[],high:[]}
  const wall=(u,d)=>frame.at(u,d)
  const hood=(u,h,half,reach)=>{
    const count=12
    for(let i=0;i<count;i++){
      const left=(2*i/count-1)*half,right=(2*(i+1)/count-1)*half
      const a=rodCanopy(h,half,left),c=rodCanopy(h,half,right)
      awning(w,frame,u+left,u+right,0,reach,Math.min(a,c)-.058,Math.max(a,c)+.036)
    }
    return {u,h,half,reach}
  }
  // The left entrance remains d1239. The right doors lead to a separate
  // group in the same establishment. Only one public destination is listed.
  for(const u of [site.u,site.u+3.46]){
    const p=u===site.u?door:{...wall(u,0),nx:side.nx,nz:side.nz}
    steps(p,1.311,2.184,1.171,.434,3,p)
    site.low.push({...hood(u,.434,1.657,1.89),steps:p.stairs})
  }
  // External stairs run parallel to the façade. Their upper landings
  // share the same heights and rail locations as the visible steps.
  for(const sign of [-1,1]){
    const u=site.u+1.73+sign*5.84
    const a=wall(u-sign*.777,.85)
    const p={...a,nx:sign*frame.c,nz:sign*frame.s}
    steps(p,1.548,7.143,.686,3.586,21,p)
    const s=p.stairs
    barrier(s.at(-s.half,0),s.at(s.half,0),.044,s.height+.97)
    site.high.push({...hood(u,s.height,1.42,1.734),steps:s,sign})
  }
  const p=[wall(14.08,0),wall(42.89,0),wall(42.89,3.319),wall(14.08,3.173)]
  site.pad=courtApron(w,{p:p.flatMap(({x,z})=>[x,z]),material:'tar',access:false})
  reserve(wall(14.86,1),wall(41.47,1),3.49)
}

// Both play shelters and the pair of emergency stairs fit in this yard.
export function nearRodnichok70(w,x,z){
  return x< -8245&&x> -8316&&z>144&&z<202&&w.buildings[8941]?.rodnichok70
}
