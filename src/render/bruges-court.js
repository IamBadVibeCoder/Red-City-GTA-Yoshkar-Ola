import {edge} from '../geo/blocks.js'
import {quayGates} from '../geo/bruges-passages.js'
import {venueWall,pavement,caption} from './venue-parts.js'
import {sash} from './river-front.js'
import {vault} from './gate.js'
import {residenceSeed} from './home-lights.js'
import {restaurant} from './bruges-cafe.js'

const ivory=0xffecd4,cap=0xd4b898,base=0xa98d72,red=0xb95236,rust=0x8e3724
const alloy=0x4d4643,slate=0x425346,oxide=0x813834
const wallTone=[0xffe6d9,0xf5dad8,0xffeee0,0xf1d3cb]
const rearEdge={23649:3,23650:3,23651:0,23652:0,23719:1,23656:0,23720:3,23655:4}
const gateEdge={23649:2,23650:0,23719:5,23720:0,23655:3}

function panel(v,tint,a,b,h,H,d=0){
  const u=(b-a)/1.92,t=(H-h)/1.81
  v.g.use('brick').quad(tint,v.point(a,h,d),v.point(b,h,d),v.point(b,H,d),v.point(a,H,d),[0,0,u,0,u,t,0,t],.743)
}
function ridged(v,L,H,color,depth=7.779){
  const rise=depth*.372
  const p=(u,d,y)=>v.point(u,H+y,d)
  v.batch.quad(color,p(-.1,.261,.05),p(L+.1,.261,.05),p(L+.1,-depth,rise),p(-.1,-depth,rise))
  for(const u of [-.1,L+.1])v.batch.quad(slate,p(u,.261,.05),p(u,-depth,rise),p(u,-depth,0),p(u,-depth,0))
  v.box(color,L/2,H+rise,-depth,L+.21,.131,.173)
  v.box(slate,L/2,H,.111,L+.22,.107,.319)
  if(!v.detail)return
  const n=Math.ceil(L/.794)
  for(let i=0;i<n;i++){
    const u=L*(i+.5)/n
    v.batch.quad(0x443932,p(u-.019,.263,.077),p(u+.019,.263,.077),p(u+.019,-depth,rise+.016),p(u-.019,-depth,rise+.016))
  }
}
// The rear wing of №3 is visible straight ahead when crossing from
// Voskresensky Prospekt. Recesses follow the split of the OSM wings.
function yard(v,L,H,i,rear){
  const b=v.b,flat=b.quayRow===9,short=b.quayEnd!=null
  const levels=H>12?4:3,low=flat?.648:.817
  v.rect(base,L*.5,low*.5,.014,L,low)
  v.rect(cap,L*.5,low,.029,L,.121)
  v.box(ivory,L*.5,H-.185,.112,L+.194,.226,.312)
  v.rect(rust,L*.5,H-.413,.034,L,.144)
  if(rear&&!flat&&!short){
    ridged(v,L,H,b.quayRow%3===0?oxide:slate)
    v.rect(ivory,L*.5,4.173,.026,L,.257)
    if(v.detail)for(let k=1;k<L;k+=11.21){
      v.box(red,k,H+2.037,-3.711,1.176,2.788,.842)
      v.box(slate,k,H+3.478,-3.711,1.334,.161,1.074)
      v.rect(alloy,k,H+3.211,-3.266,.855,.331)
    }
  }
  if(rear){
    const d=b.id>=23650&&b.id<=23652?.799:1.486
    pavement(v,0,d,L,d,2*d+.101,0xcac1b2,.008)
  }
  const n=Math.max(1,Math.round(L/(flat?3.222:2.759)))
  const gap=L/n,step=(H-low)/levels
  const doors=b.porches?.map(d=>(d.x-v.x)*v.cos+(d.z-v.z)*v.sin)||[]
  for(let j=0;j<n;j++){
    const x=(j+.5)*gap,stairway=rear&&doors.some(q=>Math.abs(q-x)<1.487)
    if(j%4===0){
      const u=j*gap+.133
      v.rect(ivory,u,H*.5,.034,.291,H)
      if(v.detail){
        v.cylinder(0x745144,u,H*.011,.113,.065,H-.356,.065,5)
        for(let j=0;j<4;j++)v.box(0x998173,u,1.226+j*2.39,.116,.17,.048,.161)
      }
    }
    for(let k=0;k<levels;k++){
      if(!k&&stairway)continue
      const y=low+step*k+.443-(stairway?.487:0)
      sash(v,x,y,.058,Math.min(1.379,gap*.512),step*.654,!flat&&k===levels-1&&j%4===2,residenceSeed(b.id,i,j,k))
      if(!v.detail||!k||flat||stairway)continue
      if(k===1&&j%5===1){
        v.box(ivory,x,y-.297,.246,1.944,.138,.526)
        v.box(0xc8beac,x,y-.024,.275,.944,.441,.36)
        v.ring(0x736962,x-.122,y-.035,.462,.171,0,9)
      }
    }
  }
}
export function opening(w,q){
  const {sill,r,back,front,top:H}=q,L=front-back,d=(front+back)*.5
  const g=w.g,n=w.detail?22:9,tall=q.id===49911
  vault(w,0,r,sill,d,L*.5,H,red,0x927c6c,n)
  // Recessed lights and the dark-to-light reveal are shared across
  // visual quality levels. The collision uses the same circular rise.
  for(const k of [-1,1]){
    const p=(z,h)=>w.point((r-.005)*k,h,z)
    for(const [a,b,tint] of [[back,back+.778,0xeccbb7],[back+.778,front-.778,0xa78a81],[front-.778,front,0xf9d1c2]]){
      const u=(b-a)/1.858,v=sill/1.82
      g.use('brick').quad(tint,p(a,0),p(b,0),p(b,sill),p(a,sill),[0,0,u,0,u,v,0,v],.679)
    }
    w.box(0x716056,k*(r-.031),.249,d,.083,.526,L)
    w.box(0xb9a892,k*(r-.044),.527,d,.113,.081,L)
    if(w.detail)for(let j=0;j<5;j++)
      w.box(cap,k*(r-.007),sill-.131-j*.388,d,.049,.112,L)
  }
  const num=tall?4:2
  for(let i=0;i<num;i++){
    const z=back+(i+.5)*L/num
    w.box(alloy,0,r+sill-.085,z,.574,.144,.247)
    w.box(0xffdfaa,0,r+sill-.17,z,.411,.043,.177)
  }
  for(const k of [-1,1]){
    const z=k>0?front:back
    const f=venueWall(g,w.b,w.detail,{...q.frame.at(0,z),angle:q.frame.angle+(k>0?0:Math.PI)})
    const W=r+.39,C=sill+r+.419
    panel(f,0xffeee3,-W,W,C,H,.017)
    for(const sign of [-1,1]){
      const x=sign*(r+.18)
      f.box(red,x,sill*.5,.013,.378,sill,.104)
      f.box(base,x,.367,.061,.469,.763,.201)
      f.box(ivory,x,sill-.067,.076,.546,.236,.234)
      if(f.detail){
        for(let j=.866;j<sill-.186;j+=.443)f.rect(ivory,x,j,.084,.368,.121)
        f.ring(cap,x,sill+.67,.138,.153,0,10)
      }
    }
    f.ring(ivory,0,sill,.073,W,r,n,0,Math.PI)
    f.ring(cap,0,sill,.094,r+.064,r,n,0,Math.PI)
    if(f.detail)for(let j=0;j<n*2;j++){
      const a=(j+.5)*Math.PI/(n*2)
      f.ring(0xaf9983,0,sill,.084,W,r+.062,1,a-.005,a+.005)
    }
    const count=tall?3:H>11?3:2,step=(H-C)/count
    for(let row=0;row<count;row++){
      const height=Math.min(1.917,step*.653)
      sash(f,0,C+row*step+(step-height)*.5,.117,1.391,height,!row,17+row)
    }
    f.box(ivory,0,H-.109,.046,W*2+.37,.221,.242)
    f.box(slate,0,H+.101,-.162,W*2+.433,.194,.784)
  }
  w.box(slate,0,H+.067,d,r*2+.165,.164,L)
  pavement(w,0,back-2.614,0,front+4.146,r*2-.092,0xc8baad,.024)
  if(w.detail)for(const k of [-1,1]){
    const x=k*(r-.13),len=L+2.14
    w.box(0x877b72,x,.038,d,.089,.034,len)
  }
}

export function quayCourt(g,b,detail){
  const H=b.h,L=b.p.length/2,short=b.quayEnd!=null
  g.use('venue').horizontal(slate,b,H)
  for(let i=0;i<L;i++){
    if(i===gateEdge[b.id])continue
    const e=edge(b.p,i)
    if(e.length<.216)continue
    const v=venueWall(g,b,detail,e)
    const rear=i===rearEdge[b.id],side=b.id===23719&&i===0||b.quayRow===9&&(i===1||i===3)
    panel(v,wallTone[b.id%4],0,e.length,0,H)
    if(rear||side||short&&i===1)yard(v,e.length,H,i,rear)
    if(b.id===23720&&i===1){
      v.gable(e.length*.5,H-.161,.211,e.length,2.71,4,red,ivory)
      v.ring(cap,e.length*.5,H+.916,.45,.464,0,9)
    }
  }
  if(b.id===23649)restaurant(g,b,detail)
  if(b.id===23649||short){
    const q=quayGates.find(q=>q.id===(b.quayEnd??49911))
    const f=venueWall(g,b,detail,q.frame)
    opening(f,q)
    if(detail&&q.id!==49908){
      const {x,z}=q.frame.at(-q.r-.805,q.back-.264)
      const r=venueWall(g,b,detail,{x,z,angle:q.frame.angle+Math.PI})
      caption(r,0,2.928,.014,.512,.432,q.id===49911?'2':'3','#204f77','#fff8dc')
    }
  }
}
