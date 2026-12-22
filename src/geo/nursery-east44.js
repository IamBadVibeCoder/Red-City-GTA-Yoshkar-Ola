import east from './nursery-east44.json' with {type:'json'}
import {edge} from './blocks.js'
import {localFrame,awning} from './civic-square.js'

// Each stepped outline is two adjoining, offset bays at Kirova, 13A.
// These pairs select the open long edge and the short edge across the end.
const wings=[
  [28862,3,2,5,6],[28863,3,2,5,6],
  [28864,0,7,2,3],[28865,0,7,2,3],[28866,0,7,2,3],
  [28867,4,3,6,7],[28868,4,3,6,7]
]

export function eastNurseryIndex(w,register){
  const list=w.sites.nurseryEast=[]
  const panels=w.sites.nurseryEastFence=[]
  for(const id of [68,1434,1427,1432,564,446,447,471,20104,20105,11041,11049,2552,11025,11028,11029,11037,2293]){
    const b=w.buildings[id]
    if(b)b.eastSite=true
  }
  if(w.buildings[1434]?.eastSite)fireStair(w,w.buildings[1434])
  if(w.buildings[447]?.eastSite){
    const e=edge(w.buildings[447].p,2)
    awning(w,localFrame(e.x,e.z,e.angle),13.58,16.62,0,1.56,2.38,2.63)
  }
  for(const [id,i,j,k,l] of wings){
    const b=w.buildings[id]
    if(b?.type!=='yes'||b.levels!==1||b.p.length!==16||b.doors.length)continue
    function bay(side,end){
      const f=edge(b.p,side),width=f.length,depth=edge(b.p,end).length
      const {x,z}=f.point(width/2,-depth/2)
      const ang=f.angle+Math.PI
      return {building:id,kind:'gableShelter',ang,x,z,width,depth,c:Math.cos(ang),s:Math.sin(ang)}
    }
    const a=bay(i,j),z=bay(k,l)
    z.id=-id*2-1
    a.id=-id*2
    b.openShelter=true
    b.eastBays=[a,z]
    for(const p of b.eastBays){
      const q=p===a?z:a
      p.end=(q.x-p.x)*p.c+(q.z-p.z)*p.s>0?-1:1
      register(w,p)
      list.push(p)
      w.layers.playPads.insert({...p,pitch:true,style:0},p.x,p.z,p.x,p.z,Math.hypot(p.width,p.depth)*.5+1.6)
    }
  }
  for(const [id,a,b,c,d] of east.fences){
    const L=Math.hypot(c-a,d-b),n=Math.ceil(L/2.42)
    const angle=Math.atan2(d-b,c-a)
    const color=id===1434?0x736047:id===68?0x356981:id===447?0xa9b8b8:0x326443
    for(let i=0;i<n;i++){
      const t=(i+.5)/n,x=a+t*(c-a),z=b+t*(d-b)
      const p={x,z,angle,width:L/n,h:1.524,kind:'picket',finish:3,color}
      w.layers.plotFence.insert(p,x,z,x,z,2.6)
      panels.push(p)
    }
  }
}

export function archedHeight(p,d){
  const a=d/(p.depth*.5+.123)
  return 3.08-.694*a*a
}

export function eastRoof(w,p,line,post){
  const X=p.width/2,Z=p.depth/2,frame=localFrame(p.x,p.z,p.ang)
  if(p.kind==='archedShelter'){
    line(-X,Z-.096,X,Z-.096,.102,2.336)
    line(-X+.23,Z-.47,X-.23,Z-.47,.196,.48)
    for(const k of [-1,1]){
      const x=k*(X-.09)
      line(x,-Z+.101,x,Z-.09,.094,1.396)
      for(const d of [-Z+.102,0,Z-.111])post(x,d,.06,archedHeight(p,d))
      post(k*X*.4,-Z+.102,.061,2.489)
    }
    for(let j=0;j<12;j++){
      const a=(Z+.123)*(j/6-1),b=(Z+.123)*((j+1)/6-1)
      const h=archedHeight(p,a),H=archedHeight(p,b)
      awning(w,frame,-X-.124,X+.124,a,b,Math.min(h,H)-.085,Math.max(h,H))
    }
    return
  }
  // The Kirova shelters have an inclined metal apron down the outer end.
  // Stop the walker at the inner partition, but let rays follow the slope.
  const k=p.end,near=k*(X-1.383),far=-k*X
  line(k*(X-.106),-Z+.127,k*(X-.106),Z-.112,.103,.587)
  line(near,-Z+.125,near,Z-.11,.103,2.467)
  line(-k*(X-.098),-Z+.125,-k*(X-.098),Z-.112,.098,2.467)
  post(-k*.664,-Z+.107,.071,2.48)
  const l=Math.min(near,far),r=Math.max(near,far)
  line(-X,Z-.098,X,Z-.098,.096,.454)
  line(l,Z-.098,r,Z-.098,.092,1.847)
  for(let i=0;i<5;i++){
    const x=l+(i+.5)*(r-l)/5,side=(r-l)*.0317
    line(x-side,Z-.098,x+side,Z-.098,.092,2.435)
  }
  line(l+.25,Z-.49,r-.25,Z-.49,.187,.47)
  awning(w,frame,l,r,-Z-.113,Z+.116,2.416,2.563)
  for(let i=0;i<10;i++){
    const a=near+k*1.443*i/10,b=near+k*1.443*(i+1)/10
    for(const z of [-Z+.026,Z-.026])line(a,z,b,z,.046,2.491-(i+.5)*.187)
    awning(w,frame,Math.min(a,b),Math.max(a,b),-Z-.113,Z+.116,
      2.441-(i+1)*.187,2.563-i*.187)
  }
}

// The open stair in front of the south end wall at 3-ya Tselinnaya, 29.
// Measure the flight parallel to the façade, not straight out from a door.
function fireStair(w,b){
  const e=edge(b.p,15),u=21.81,d=.943
  const {x,z}=e.point(u,d),nx=e.nz,nz=-e.nx
  const at=(u,v)=>({x:x+nz*u+nx*v,z:z-nx*u+nz*v})
  const step={x,z,nx,nz,u,d,at,half:.802,height:3.47,start:1.518,depth:6.44,count:19,porch:{b},elevated:true}
  function rail(a,b){
    const X=b.x-a.x,Z=b.z-a.z,len=Math.hypot(X,Z)
    const s={a,b,dx:X/len,dz:Z/len,len}
    w.layers.fixed.insert({s,r:.044,thinRail:step},a.x,a.z,b.x,b.z,5.08)
  }
  rail(at(-step.half,0),at(step.half,0))
  rail(at(-step.half,0),at(-step.half,step.depth))
  b.fireStair=step
  w.sites.courtyardSteps.push(step)
}
