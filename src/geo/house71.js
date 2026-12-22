import {edge} from './blocks.js'
import {awning,clearanceTools,localFrame} from './civic-square.js'
import {courtApron} from './court-aprons.js'

// Lesnaya 6 faces east. The carport is on the north side of the front
// elevation. There is no public entrance or commercial address here.
export function house71(w){
  const b=w.buildings[16930]
  if(!w.sites.mosolova71||b?.addr!=='Лесная улица, 6'||b.doors.length||b.lesnayaSix)return
  const e=edge(b.p,0),frame=localFrame(e.x,e.z,e.angle),at=frame.at
  const site=b.lesnayaSix=w.sites.house71={frame,walls:[],posts:[],pads:[]}
  b.h=7.39
  b.levels=2
  b.material='brick'
  b.roofShape='hipped'
  b.roof='#644c40'
  b.color='#a34533'
  const {post}=clearanceTools(w)
  function fence(u,d,U,D){
    const a=at(u,d),c=at(U,D)
    const len=Math.hypot(U-u,D-d),n=Math.ceil(len/2.278)
    for(let i=0;i<n;i++){
      const p=at(u+(U-u)*(i+.5)/n,d+(D-d)*(i+.5)/n)
      Object.assign(p,{angle:Math.atan2(c.z-a.z,c.x-a.x),width:len/n,h:1.739,
        kind:'picket',finish:1,color:0x85352e,house:b.id})
      w.layers.plotFence.insert(p,p.x,p.z,p.x,p.z,2.6)
      site.walls.push(p)
    }
  }
  // Meet the older return at the rear corner. Leave the strip facing
  // both the front stair and the carport clear all the way to the road.
  fence(-11.637,1.976,-11.637,6.553)
  fence(-11.637,6.553,5.715,6.553)
  fence(8.42,6.553,9.42,6.553)
  fence(13.946,6.553,14.861,6.553)
  fence(14.861,6.553,14.861,-9.736)
  const pad=(u,v,U,V,material='stone')=>{
    site.pads.push(courtApron(w,{
      p:[at(u,v),at(U,v),at(U,V),at(u,V)].flatMap(p=>[p.x,p.z]),
      material,access:V>10
    }))
  }
  pad(5.899,0,8.262,13.305)
  pad(9.565,0,13.805,13.395,'grit')
  for(const u of [9.702,13.681])for(const d of [.29,5.75]){
    const p=at(u,d)
    site.posts.push(p)
    post(p,.075,2.531)
  }
  for(let j=0;j<6;j++){
    const u=9.539+j*.716
    const lift=k=>Math.sin(Math.PI*k/6)*.546
    awning(w,frame,u,u+.716,.03,6.127,2.419+Math.min(lift(j),lift(j+1)),2.612+Math.max(lift(j),lift(j+1)))
  }
  site.porch={...at(7.08,0),nx:e.nx,nz:e.nz}
}
