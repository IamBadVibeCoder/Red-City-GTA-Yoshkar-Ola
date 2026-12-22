import {clamp,vehicleLength,vehicleWidth} from '../life/math.js'
import {passTime} from './wash.js'

// For each longitudinal slice take the upper envelope of triangle edges
// rather than the vertices only. This includes the taxi roof light and
// rack bars and works on the long, flat bonnet triangles as well.
const dz=.035
const limits=new WeakMap()
export function washProfile(model,car){
  const {detailed}=model.userData.vehicle
  if(limits.has(detailed))return limits.get(detailed)
  const half=vehicleLength(car)/2+.83,count=Math.ceil(2*half/dz)+1
  const side=vehicleWidth(car)*.5
  const height=new Float32Array(count)
  const right=new Float32Array(count).fill(side-.05)
  const left=new Float32Array(count).fill(side-.05)
  let skyline=0
  for(const geo of [detailed,detailed.glass].filter(Boolean)){
    const pos=geo.attributes.position.array,index=geo.index?.array
    const n=index?.length??pos.length/3
    function edge(i,j){
      const p=3*(index?index[i]:i),q=3*(index?index[j]:j)
      const a=pos[p+2],b=pos[q+2]
      const start=Math.max(0,Math.floor((Math.min(a,b)+half)/dz))
      const stop=Math.min(count-1,Math.ceil((Math.max(a,b)+half)/dz))
      for(let k=start;k<=stop;k++){
        const t=a===b?0:clamp((k*dz-half-a)/(b-a),0,1)
        const x=pos[p]+t*(pos[q]-pos[p])
        const y=pos[p+1]+t*(pos[q+1]-pos[p+1])+.015
        height[k]=Math.max(height[k],y)
        right[k]=Math.max(right[k],x)
        left[k]=Math.max(left[k],-x)
        skyline=Math.max(skyline,y)
      }
    }
    for(let i=0;i<n;i+=3){edge(i,i+1);edge(i+1,i+2);edge(i+2,i)}
  }
  const profile={height,left,right,skyline,half}
  limits.set(detailed,profile)
  return profile
}
export function reach(profile,z){
  const {height,left,right,half}=profile
  const k0=(z+half)/dz
  let y=1.264,a=0,b=0
  for(let k=Math.max(0,Math.floor(k0)-12);k<=Math.min(height.length-1,Math.ceil(k0)+12);k++){
    const d=(k-k0)*dz
    const radius=.412
    if(Math.abs(d)>radius)continue
    const h=Math.sqrt(radius*radius-d*d)
    y=Math.max(y,height[k]+h)
    a=Math.max(a,left[k]+h-.047)
    b=Math.max(b,right[k]+h-.047)
  }
  return {y,left:a,right:b}
}

const smooth=x=>x*x*(3-2*x)
export function carriage(w,profile){
  const c=w.car,b=w.bay
  const dx=c.x-b.x,dz=c.z-b.z
  const si=Math.sin(b.yaw),co=Math.cos(b.yaw)
  const u=c.yaw-b.yaw,cs=Math.cos(u),sn=Math.sin(u)
  const t=w.time
  const {z:jet,wet}=passTime(w)
  // Jets reach over both bumpers. Keep the hubs themselves above the
  // wheel track, including on short bays with an angled entrance.
  const extent=vehicleLength(c)*.5
  const z=jet*extent/(extent+.55)
  const point=reach(profile,z)
  const lower=smooth(clamp(Math.min(t/.76,(8.4-t)/.97),0,1))
  const centre=dx*co+dz*si-sn*z
  const track=dz*co-dx*si+cs*z
  // The head hangs from two swivelling arms. It follows the axis of the
  // car, while the top beam stays perpendicular to the guide rails.
  const length=vehicleWidth(c)+.32
  const half=length*.5
  const shift=clamp(centre,-b.width*.5+half+.16,b.width*.5-half-.16)
  const sweep=side=>{
    const distance=side<0?point.left:point.right
    const sign=side*(cs<0?-1:1)
    const limit=b.width*.5-.423
    const x=clamp(centre+cs*distance*side,-limit,limit)
    return {x,z:sn*distance*side,side:sign}
  }
  const glide=smooth(clamp(Math.min(t/.57,(8.4-t)/.79),0,1))
  return {z:track*glide,x:shift*glide,y:3.166+(point.y-3.166)*lower,angle:Math.atan2(sn*Math.sign(cs),Math.abs(cs))*glide,
    arms:[sweep(-1),sweep(1)].sort((a,b)=>a.x-b.x),lower,glide,wet,length:2.11+(length-2.11)*glide,tip:z}
}
