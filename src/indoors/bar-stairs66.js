import {board} from './food-supermarket-front.js'
import {display} from './retail-fixtures.js'
import {text} from './press.js'

const iron=0x362624,ochre=0xcb8b3a,cream=0xf5ebca,red=0x762a22,ink=0x241e1e
const blue=0x244689,sides=[-1,1]

// One continuous walkable surface. The indoor origin is the kitchen and
// dining floor. The outdoor door is 2.8 m higher, at the end of the landing.
// Both ends of the stair use their own headroom, including the camera ray.
export function sangritaEntry66(r){
  const k=r.kit,w=r.width,d=r.depth,h=r.height
  const lip=d*.5,top=lip-2.95,rise=2.8,n=16,step=.302,run=step*n
  const base=top-run,half=1.27,mid=(top+base)/2,soffit=3.47,edge=base-1.08
  const depth=lip-base,tread=rise/n
  const floor=(x,z)=>Math.min(1,Math.max(0,(z-base)/run))*rise
  r.streetLanding={
    top,base,rise,half,edge,steps:n,soffit,
    floor,headroom:(x,z)=>z<edge+.31?soffit-.336:h-.293
  }
  // The false ceiling stops before the first riser. No slab, lamps or
  // coloured garlands span the sloping area.
  k.box(0xebdfcc,0,soffit+.102,(edge-lip)/2,w,.202,lip+edge)
  k.box(0xdfc79c,0,(h+soffit)/2,edge-.092,w,h-soffit,.174)
  k.box(0x86513b,0,soffit+.095,edge,w,.19,.102)
  for(const s of sides){
    const width=w*.5-half
    k.box(0xf4debc,s*(half+width/2),h*.5,(base+lip)/2,width,h,depth)
    // Only the centre passage is walkable. Include the inward projection
    // of the rails down to the last post, to protect shoulders and camera.
    r.block(s*(half+width/2-.078),(base+lip)/2,width+.156,depth)
    k.box(0xc66135,s*(half+width*.5),.44,base-.027,width,.88,.054)
    k.box(0xeaac50,s*(half+width*.5),.914,base-.034,width,.068,.066)
    const f=display(r,s*half,(base+lip)/2,-s*Math.PI/2)
    for(let i=0;i<11;i++){
      const u=s*(i-5)*.694
      f.box(i%2?blue:0xd2913b,u,h-.524,.011,.425,.196,.021)
    }
    const a=half-.105,angle=-Math.atan2(rise,run)
    k.box(ochre,s*a,rise/2+.969,mid,.059,.074,Math.hypot(run,rise)+.04,0,0,angle)
    k.box(iron,s*a,rise/2+.553,mid,.041,.035,Math.hypot(run,rise)+.04,0,0,angle)
    for(let j=0;j<=n;j+=2){
      const z=base+step*j
      k.box(iron,s*a,floor(0,z)+.48,z,.041,.98,.038)
    }
    for(let j=0;j<3;j++){
      const z=base+1.32+j*2.39,y=floor(0,z)+1.804
      k.box(iron,s*(half-.039),y,z,.076,.238,.139)
      k.lamp(0xffdb94,s*(half-.081),y,z,.045,.176,.092)
    }
  }
  for(let i=0;i<n;i++){
    const z=base+(i+.5)*step,y=(i+1)*tread
    k.box(i%2?0xa76648:0xa25d40,0,y/2,z,half*2,y,step+.003)
    k.box(0x694331,0,y-.024,z-step*.474,2*half,.045,.022)
    k.box(cream,0,y+.004,z-step*.362,half*2-.106,.008,.036)
    if(i%4===0)k.lamp(0xf7d071,0,y-.112,z-step*.524,1.215,.036,.012)
  }
  k.box(0x97674e,0,rise/2,(lip+top)*.5,2*half,rise,lip-top)
  k.box(ink,0,rise+.011,lip-.848,1.837,.022,1.223)
  const door=display(r,0,lip,Math.PI)
  door.box(ink,0,rise+1.16,.061,1.673,2.32,.121)
  door.box(red,0,rise+1.112,.132,1.517,2.217,.043)
  for(const y of [.355,.967,1.725])door.box(0x983f2e,0,rise+y,.166,1.316,y>1?.776:.514,.033)
  door.box(ochre,-.576,rise+1.113,.212,.049,.424,.064)
  board(r,'ВЫХОД',0,rise+2.519,lip-.145,1.137,.308,0x235340,Math.PI,'#fff',true)
  door.label('upstairs66',242,84,(c,W,H)=>{
    c.fillStyle='#be532a';c.fillRect(0,0,W,H)
    text(c,'БУЛЬВАР',W*.5,H*.33,W*.91,'bold 38px sans-serif')
    text(c,'ЧАВАЙНА, 36',W*.5,H*.765,W*.94,'bold 32px sans-serif')
  },0,rise+1.711,.19,1.048,.347)
  board(r,'ВЫХОД   ↑',0,soffit+.343,edge-.191,1.304,.364,0x225342,Math.PI,'#fff',true)
  return base
}
