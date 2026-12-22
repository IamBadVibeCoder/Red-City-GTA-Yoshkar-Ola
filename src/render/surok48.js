import {panel} from './retail-base.js'
import {Wall} from './masonry.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'

const trim=0xe7ded2,iron=0x343b43
const signs={
  ozon:['OZON','#243780'],build:['СТРОЙМАТЕРИАЛЫ','#645543'],pharmacy:['МАРИЙФАРМАЦИЯ','#207755'],
  hazar:['ХАЗАР','#554580'],five:['Пятёрочка','#ad3529'],meat:['ЗВЕНИГОВСКИЙ','#9e382f'],
  wb:['WILDBERRIES','#92287b'],zven:['ЗВЕНИГОВСКИЙ','#9e382f'],dent:['СТОМАТОЛОГИЯ','#407d91'],
  sber:['СБЕР','#266849'],mail:['ПОЧТА РОССИИ','#194886'],yola:['ЙОЛА МАРКЕТ','#8f3025'],
  bristol:['Бристоль','#af1224']
}

// Novaya 2 is rendered as one continuous old plaster wall with high
// windows. The low roof on Druzhby 7 spans the two neighbouring shops.
export function surokWall(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e)
  const plaster=b.surokShell==='ozon',brick=b.surokShell==='bristol'
  const color=plaster?0xd4d0c9:brick?0xe7c888:0xd5c39e
  const H=b.h,L=e.length,n=Math.ceil(L/4.2),span=L/n
  for(let j=0;j<n;j++)
    face(w,plaster?1:0,color,(j+.5)*span,H*.5,.014,span+.007,H,.934)
  s.box(plaster?0x655e58:trim,L*.5,H-.23,.059,L+.068,.23,.112)
  s.box(0x655f59,L*.5,H-.045,.098,L+.078,.095,.193)
  s.rect(plaster?0x81796f:0x867969,L*.5,.198,.02,L,.396)
  if(!detail)return
  if(plaster){
    for(let j=0;j<L-.2;j+=1.124){
      const size=Math.min(1.134,L-j)
      s.rect(j%3<1?0x918679:0x898273,j+size*.5,.36,.025,size,.11+Math.abs(Math.sin(j*23))*.163)
    }
    const coords=i===1?[2.1,8.85,10.72,17.245,25.39,32.59]:i===3?[4.3,9.5,23,28]:[]
    for(const u of coords){
      s.rect(0x392f2a,u,2.351,.061,1.08,.674)
      for(const a of [-1,1])s.rect(0x585453,u+a*.243,2.351,.072,.428,.52)
      s.box(0x696363,u,2.011,.095,1.163,.057,.154)
      if(u===8.85||i===3)for(let k=-3;k<=3;k++)s.rect(0x252327,u+k*.122,2.351,.094,.022,.613)
    }
  }else if(brick){
    for(const u of [.071,L-.071])s.box(trim,u,H*.5,.072,.087,H,.105)
    if(i===3)for(const u of [2.431,15.37]){
      s.rect(trim,u,1.776,.073,1.442,1.578)
      for(const a of [-1,1])s.rect(0x60615a,u+a*.343,1.761,.096,.61,1.413)
      s.box(trim,u,.953,.135,1.51,.062,.293)
    }
    if(i===3)for(const u of [9.47,11.02]){
      s.rect(trim,u,1.799,.076,1.57,1.772)
      panel(s,17,u,1.786,.083,1.456,1.61,0xc0ad9a)
    }
  }else if(b.surokShell==='five'&&i===3){
    s.rect(0x782725,L/2,3.349,.054,L,.371)
    for(const a of [-1,1])for(let j=0;j<3;j++){
      const u=L/2+a*(3.548+j*2.345)
      s.rect(0x463d3a,u,1.637,.064,2.369,2.273)
      panel(s,16+(j===2?8:0),u,1.643,.08,2.216,2.17,0xc6beb1)
      s.rect(0x655b55,u,2.294,.096,2.234,.091)
      s.rect(0x655b55,u,1.391,.095,.044,1.763)
    }
  }else if(b.surokShell==='meat'&&i===1){
    for(const u of [2.865,L-2.865]){
      s.rect(0x6a2626,u,1.78,.054,3.185,1.996)
      panel(s,17,u,1.78,.079,2.968,1.868,0xc0b2a1)
    }
  }
}

function hood(w,h){
  const curve=(u,v)=>w.point(u*.975,h+2.409+.442*Math.sqrt(Math.max(0,1-u*u)),v)
  for(let j=-6;j<6;j++){
    const a=j/6,b=(j+1)/6
    w.batch.quad(0x344653,curve(a,1.104),curve(b,1.104),curve(b,.015),curve(a,.015))
    w.batch.quad(iron,curve(a,.015),curve(b,.015),curve(b,1.104),curve(a,1.104))
    w.bar(iron,[a*.975,h+2.41+.442*Math.sqrt(1-a*a),1.103],[b*.975,h+2.41+.442*Math.sqrt(1-b*b),1.103],.035,4)
  }
  for(const a of [-1,1])w.bar(iron,[a*.963,h+1.995,.076],[a*.963,h+2.406,1.091],.049,4)
}

export function surokEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const key=d.surok,[title,bg]=signs[key],h=d.stairs.height
  const old=key==='ozon',red=key==='bristol',width=old?1.128:red?1.348:1.742
  steps(w,0,d.stairs,false,0x928982)
  w.box(old?0x312922:0x726966,0,h+1.125,.09,width+.192,2.25,.182)
  doors(w,0,h,.195,width,2.163,old?0x544d4b:trim,0xa9ada7,old||red?1:2)
  if(old){
    hood(w,h)
    caption(w,-1.963,h+2.841,.134,2.099,.58,title,'#343442','#fff6fd')
    caption(w,-1.09,h+1.611,.145,.49,.385,title,'#234987','#f7f8ff')
    return
  }
  if(red){
    w.box(trim,0,h+2.364,.603,2.795,.104,1.163)
    w.box(0x9b1920,2.189,h+2.647,.189,5.814,.623,.308)
    caption(w,2.189,h+2.647,.354,5.801,.609,title,bg,'#fff8ed')
    w.box(trim,1.83,h+1.422,.117,1.492,1.719,.103)
    for(let j=0;j<4;j++){
      const u=1.485+(j%2)*.692,y=h+1.038+(j>>1)*.774
      w.rect(0xad3638,u,y,.177,.65,.735)
      w.rect(0xebd2a4,u,y,.185,.568,.661)
      w.rect(j%2?0xa3302a:0xc16727,u,y,.193,.151,.426)
    }
    caption(w,4.259,h+1.614,.089,1.002,.744,'Б','#ac2635','#eee7db')
    return
  }
  const span=key==='five'?4.764:3.328
  w.box(0x4f4a45,0,h+2.281,.59,span,.114,1.171)
  w.box(0x434044,0,h+2.548,1.155,span,.556,.112)
  caption(w,0,h+2.548,1.217,span-.021,.538,title,bg,'#fff8ee')
  if(key==='mail')caption(w,1.371,h+1.616,.128,.809,.366,'WB','#8a2179','#fff1f7')
}
