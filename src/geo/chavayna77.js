import {courtApron} from './court-aprons.js'

// The through sidewalk and the end of the service spur run side by side.
// Move both arms of the fork together. The original turn cut the corner
// of the two glazed bays on the west side of no. 27.
export const boulevardLanes77=[
  [[9143,18623],1201.7,217.2,1197.657,214.416],
  [[18623],1164.2,270.4,1162.713,269.344]
]

function point(s,u,v){
  return [s.a.x+s.dx*u-s.dz*v,s.a.z+s.dz*u+s.dx*v]
}

export function chavayna77(w){
  if(!w.sites.chavayna76||w.sites.chavayna77||w.buildings[528]?.addr!=='бульвар Чавайна, 27'||
    w.buildings[530]?.addr!=='улица Эшкинина, 18')return
  const site=w.sites.chavayna77={walls:[]}
  for(const [id,h,levels]of [[528,13.418,3],[530,12.832,2],[6459,3.713,1],[22186,3.84,1]]){
    const b=w.buildings[id]
    Object.assign(b,{chavayna77:true,h,levels,roofShape:'flat',structure:'brick'})
  }

  function fence([x,z],[a,b]){
    const len=Math.hypot(a-x,b-z),n=Math.ceil(len/2.283),angle=Math.atan2(b-z,a-x)
    for(let i=0;i<n;i++){
      const t=(i+.5)/n
      const part={x:x+(a-x)*t,z:z+(b-z)*t,angle,width:len/n,h:2.021,kind:'picket',finish:1,
        color:i%7?0x236148:0x285947,house:528}
      w.layers.plotFence.insert(part,part.x,part.z,part.x,part.z,2.6)
      site.walls.push(part)
    }
  }
  const north=w.segments[53721],west=w.segments[92773]
  const corner=point(north,3.119,3.899)
  fence(corner,point(north,north.len-17.287,3.899))
  fence(point(north,north.len-11.828,3.899),point(north,north.len-4.431,3.899))
  fence(corner,point(west,west.len-3.137,-3.891))
}

export function chavaynaBays77(w){
  if(!w.sites.chavaynaBays76||w.sites.chavaynaBays77||w.buildings[13301]?.addr!=='бульвар Чавайна, 25')return []
  const site=w.sites.chavaynaBays77={first:w.parking.length,count:0,areas:[]},out=[]
  // Leave the connection to both restaurant landings between the rows.
  for(const [id,u,v,n]of [[19956,16.943,5.348,6],[19956,37.57,5.361,6],
    [47260,22.435,-5.616,7],[50072,29.881,5.935,6]]){
    const s=w.segments[id],angle=Math.atan2(s.dz,s.dx)+(v<0?Math.PI:0)
    const [x,z]=point(s,u,v)
    out.push([id===50072?-13302:-13301,x,z,angle,n,true,'unmarked',.82])
    const r=1.42*n+.132,start=Math.sign(v)*(s.r.width*.5-.135),end=v+Math.sign(v)*2.982
    const a=Math.min(start,end),b=Math.max(start,end)
    const p=[point(s,u-r,a),point(s,u+r,a),point(s,u+r,b),point(s,u-r,b)].flat()
    site.count+=n
    site.areas.push(courtApron(w,{p,material:'tar',kerbs:[1,3],access:false}))
  }
  return out
}

// Angled satellite image and panoramas show two different groups,
// along the eastern gable and against the outer kerb of the front lot.
export function begemotBays77(w){
  if(!w.sites.chavaynaBays77||w.sites.begemotBays77||w.buildings[30242]?.addr!=='улица Эшкинина, 14')return []
  const site=w.sites.begemotBays77={first:w.parking.length,count:0,areas:[]},out=[]
  for(const [id,u,v,n]of [[88972,22.764,5.417,6],[88972,47.891,5.417,5],[1322,17.386,5.872,4]]){
    const s=w.segments[id],[x,z]=point(s,u,v),angle=Math.atan2(s.dz,s.dx)
    out.push([-30242,x,z,angle,n,true,'unmarked',.72])
    const r=1.42*n+.132,start=s.r.width*.5-.135,end=v+2.982
    const p=[point(s,u-r,start),point(s,u+r,start),point(s,u+r,end),point(s,u-r,end)].flat()
    site.count+=n
    site.areas.push(courtApron(w,{p,material:'tar',kerbs:[1,3],access:false}))
  }
  return out
}
