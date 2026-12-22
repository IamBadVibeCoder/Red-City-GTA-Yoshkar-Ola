import {clamp,sin,cos,yawTo} from './math.js'

// Two articulated cab cars on the track next to the station building.
// All lengths, including the couplings and the spacing between bogie
// pivots, are in metres. The +Z end of each car faces the other car.
export const trainExits=[-7.118,8.541]
export const trainSize={width:3.102,length:22.42,pivot:7.43,spacing:22.84,height:4.47}
const halfSpan=trainSize.spacing*.5
const shapeCache=new WeakMap()

export function nearest(route,p,pose,lo=0,hi=route.links.length-1){
  let best=Infinity,at=0
  for(let i=lo;i<=hi;i++){
    const s=route.links[i]
    const x=p.x-s.x,z=p.z-s.z
    const t=clamp(x*s.dx+z*s.dz,0,s.len)
    const d=(x-t*s.dx)**2+(z-t*s.dz)**2
    if(d<best){
      best=d;at=s.start+t
      if(pose){
        pose.ux=s.dx
        pose.uz=s.dz
        pose.side=z*s.dx-x*s.dz
      }
    }
  }
  return at
}

export function linkAt(route,d){
  let low=0,high=route.links.length-1
  while(low<high){
    const mid=(low+high)>>>1,s=route.links[mid]
    if(s.start+s.len<d)low=mid+1
    else high=mid
  }
  return low
}

export function railPoint(route,d,p={}){
  const low=linkAt(route,d)
  const seg=route.links[low]
  const t=clamp(d-seg.start,0,seg.len)
  p.x=seg.x+t*seg.dx
  p.z=seg.z+t*seg.dz
  return p
}

export function stationRoute(world){
  if(!world.sites?.station||!world.rails?.length)return null
  if(shapeCache.has(world))return shapeCache.get(world)
  // Match by position at platform one, independent of the order of OSM
  // ways in the regional extract. Reject a changed or truncated way.
  const path=world.rails.find(p=>p.some((x,i)=>!(i%2)&&x===-621.2&&p[i+1]===1369.5))
  if(!path)return null
  const forward=path[0]>path.at(-2)?1:-1
  const links=[]
  let length=0
  for(let i=forward===1?0:path.length-2;;i+=2*forward){
    const j=i+2*forward
    if(j<0||j>=path.length)break
    const x=path[i],z=path[i+1]
    const len=Math.hypot(path[j]-x,path[j+1]-z)
    if(len<.01)continue
    links.push({x,z,len,dx:(path[j]-x)/len,dz:(path[j+1]-z)/len,start:length})
    length+=len
  }
  const route={links,length,height:world.trackHeight?(x,z)=>world.trackHeight(x,z):null}
  const station=nearest(route,{x:-610,z:1364})
  // Карла Маркса crosses the railway near metre 48. The eastern
  // shunting limit keeps even the nose of the train over 45 m away.
  // Limit the western end before the turnout merges into the through track.
  const east=126,west=length-88
  if(station<east+192||station>west-200)return null
  const platforms=[]
  for(const sign of [1,-1]){
    const coach={}
    cabPose(route,coach,station+sign*halfSpan,sign)
    for(const z of trainExits){
      const dx=-coach.uz*sign,dz=coach.ux*sign
      const x=coach.x-coach.ux*z+dx*1.94
      const p=coach.z-coach.uz*z+dz*1.94
      platforms.push({x,z:p,dx,dz,coach:sign===1?0:1,side:sign,exit:z,ground:0})
    }
  }
  const {x,z,dx,dz}=platforms[1]
  const stations=[{index:0,id:'terminal',name:'Йошкар-Ола',...railPoint(route,station),
    at:station,side:1,ground:0,length:90,platforms,approach:{x:x+dx,z:z+dz,ground:0}}]
  Object.assign(route,{station,east,west,platforms,stations,stops:[station,west,station,east]})
  shapeCache.set(world,route)
  return route
}

export function cabPose(route,coach,d,sign){
  const a=railPoint(route,d-trainSize.pivot*sign,coach.a??={})
  const b=railPoint(route,d+trainSize.pivot*sign,coach.b??={})
  coach.x=(a.x+b.x)*.5
  coach.z=(a.z+b.z)*.5
  const low=route.height?.(a.x,a.z)||0,high=route.height?.(b.x,b.z)||0
  coach.ground=(low+high)*.5
  coach.pitch=Math.atan2(high-low,trainSize.pivot*2)
  coach.yaw=yawTo(a,b)
  coach.ux=sin(coach.yaw)
  coach.uz=-cos(coach.yaw)
}
