import forms from './railway-data.json' with {type:'json'}
import {throughRoute} from '../life/railway-line.js'
import {centreline} from './rail-platforms.js'
import {clearanceTools} from './civic-square.js'
import {yard,footBridge} from './rail-heights.js'
import {nearest,stationRoute} from '../life/railway.js'
import {railPanels} from './rail-crossings.js'

// Distances along the mapped platform, measured from its first OSM point.
// Rail-side offsets keep furniture outside the swept envelope of either
// coach and leave every crossing, queue and approach path open.
const layouts=[
  {out:2.56,boards:[8.2,45.68],sun:[4.37,36.16],shelter:23.72},
  {out:2.81,boards:[23.94,166.42],light:[17.7,51.58,91,130.3,172.5,204.7],
    seats:[38,114.4,184],rail:[[.638,46.6],[68.2,110],[121,152.4],[164.6,209.7]]},
  {out:.95,boards:[]},
  {out:1.961,boards:[9.494,35.04],light:[6.85,30.77],seats:[19.41]},
  {out:1.966,boards:[17.981,99.86],light:[5.44,42,82.64,105.52],seats:[62.31]},
  {out:1.911,boards:[24.871,159.9],light:[6.86,45.49,88.62,128.52,180.13],seats:[122.61,166.25]},
  {out:1.991,boards:[7.95,39.66],sun:[4,48.33],seats:[34.17]}
]

export function platformFixtures(w){
  if(!w.sites.railWalks)return
  const rr=throughRoute(w),{post,barrier,reserve}=clearanceTools(w)
  crossingFurniture(w,rr,post)
  const lights=w.sites.railLamps=[],places=w.sites.railFixtures=[]
  for(const k of [-1,1])for(const d of [-17,-10,-3,4,11,18])
    lights.push({...yard.at(k*6.86,d),y:yard.top-1.144,small:true})
  function append(type,p,dir,i,more){
    places.push({...p,type,index:i,angle:dir,...more})
  }
  for(const station of rr.stations){
    const i=station.index,{out,boards,light=[],sun=[],seats=[],rail=[],shelter}=layouts[i]
    const [x,z,u,v]=centreline(forms.platforms.find(q=>q.way===station.way))
    const len=Math.hypot(u-x,v-z),dx=(u-x)/len,dz=(v-z)/len
    const sign=Math.sign(station.platforms[1].dz*dx-station.platforms[1].dx*dz)
    const angle=Math.atan2(dz,dx)+(sign>0?Math.PI:0)
    const at=(t,d=out)=>({x:x+t*dx-sign*d*dz,z:z+t*dz+sign*d*dx})
    if(i===2){
      // A narrow island; use the existing light-free gaps and suspend
      // the sign clear of the entire queue. Keep the two road links free.
      for(const t of [58.413,135.771,223.18,275.282]){
        const p=at(t,.921)
        post(p,.059,3.8)
        append('island',p,angle,i,{name:station.name})
        lights.push({...p,y:3.562})
      }
      continue
    }
    reserve(at(0,1.56),at(len,1.56),4.271)
    for(const t of boards){
      const p=at(t)
      for(const d of [-1,1])post(at(t+d*.84),.044,2.52)
      append('name',p,angle,i,{name:station.name})
    }
    for(const t of light.concat(sun)){
      const p=at(t)
      post(p,.083,5.51)
      lights.push({...at(t,out-1.771),y:4.578})
      append(sun.includes(t)?'solar':'light',p,angle,i)
    }
    for(const t of shelter?[shelter]:seats){
      const p=at(t,shelter?out+.02:out-.126)
      const bench={...p,angle:angle+Math.PI}
      w.layers.benches.insert(bench,p.x,p.z)
      w.sites.railBenches.push(bench)
      if(!shelter)continue
      reserve(at(t-2.013),at(t+2.013),3.727)
      barrier(at(t-1.835,out+.573),at(t+1.835,out+.573),.071,2.52)
      for(const d of [-1.835,1.835])
        barrier(at(t+d,out+.573),at(t+d,out-1.017),.062,2.52)
      append('shelter',p,angle,i)
    }
    for(const [a,b] of rail){
      const start=at(a,out+.471),end=at(b,out+.471)
      barrier(start,end,.045,.969)
      append('fence',at((a+b)*.5,out+.471),angle,i,{length:b-a})
    }
  }
}

// Two island approaches span both railway lines. The gangway at the
// eastern abutment crosses a single track. Their decks are skew to the
// tracks, so position each light by its perpendicular clearance.
function crossingFurniture(w,route,post){
  const shunt=stationRoute(w)
  const markers=w.sites.footCrossings=[]
  const f=footBridge.find(s=>s.row===3&&!s.count)
  const a=f.point(0),b=f.point(f.len)
  const gangway={a,b,len:f.len,dx:(b.x-a.x)/f.len,dz:(b.z-a.z)/f.len,ground:f.h,
    r:{width:f.half*2}}
  for(const s of [...w.sites.stationCrossings,gangway]){
    const {a,b,dx,dz,len}=s,ground=s.ground||0
    const gate={x:a.x,z:a.z,dx,dz,len,width:s.r.width,ground,posts:[],axes:[]}
    gate.panels=railPanels(w,gate)
    for(const dir of [1,-1]){
      const start=dir===1?a:b,axis={}
      const path=dir===1||ground?route:shunt
      const at=nearest(path,start,axis)
      const across=axis.ux*dz-axis.uz*dx,along=axis.ux*dx+axis.uz*dz
      if(dir===1||!ground)gate.axes.push({through:!!path.through,at:at-along*axis.side/across})
      for(const k of [-1,1]){
        const v=k*(s.r.width*.5+.115)
        const t=(Math.sign(axis.side)*2.389-axis.side-v*along)/across
        const p={x:start.x+dx*t-dz*v,z:start.z+dz*t+dx*v,dir}
        gate.posts.push(p)
        if(!ground)post(p,.045,1.688)
      }
    }
    markers.push(gate)
  }
}
