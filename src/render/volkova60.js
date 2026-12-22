import {Wall} from './masonry.js'
import {course,bays} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'

const ivory=0xefe9dc,stucco=0xe6cf9e,red=0xa84436,sand=0xc6ab7e
const plaster={tint:0xe9d8c8,stone:0x924e43,glass:ivory,door:0x594743,flatCap:0x71605c}
const arch={tint:0xe4c49e,stone:0x874539,glass:ivory,door:0x723e31,flatCap:0x89584e}
export const volkovaFronts={
  66:{address:'Красноармейская улица, 17',tint:0xb95b49,stone:0x894637,glass:ivory,door:0x633f3a,flatCap:0x734741},
  839:{address:'Красноармейская улица, 12',tint:0xc2b3a5,stone:0x875142,glass:0xe5ddd7,door:0x765e49,flatCap:0x7d695d},
  8023:{address:'улица Волкова, 125',tint:0xd9bf82,stone:0x604e46,glass:ivory,door:0x664c3d,flatCap:0x695b54,gable:true},
  10489:{address:'улица Волкова, 131',tint:sand,stone:0x817462,glass:0xbfb8aa,door:0x524835,flatCap:0x675e56},
  10488:{address:'улица Волкова, 131',tint:sand,stone:0x817462,glass:0xbfb8aa,door:0x524835,flatCap:0x675e56},
  10492:{address:'улица Пушкина, 18',...plaster},
  10484:{address:'улица Волкова, 133',...plaster},
  6224:{address:'улица Пушкина, 15',...arch},
  705:{address:'улица Волкова, 139',...arch}
}

function pane(face,w,b,i,j,k,u,y,width,h,d){
  face(w,20+Math.abs(j*17+k*13+b.id)%9,0xf5f2e7,u,y,d,width,h,.96,residenceSeed(b.id,i,j,k))
}

function housing(b,e,i,w,s,detail,face){
  const front=b.id===66,L=e.length,H=b.h,n=front?11:10,step=L/n,base=front?3.776:3.64,rise=(H-base-.29)/(b.levels-1)
  course(face,w,0,front?red:0xb7aa9e,L,H*.5,0,H)
  course(face,w,3,front?0xe5e1d6:0xf0d298,L,base*.5,.014,base)
  course(face,w,7,front?0x975e52:0x874a38,L,.376,.039,.752)
  bays(L,(u,l)=>{
    s.box(ivory,u,base-.12,.071,l,.215,.126)
    s.box(front?0x683e38:0x826b63,u,H-.124,.049,l,.241,.168)
  })
  for(let j=0;j<n;j++){
    const u=(j+.5)*step,project=front?[1,5,8,10].includes(j):j===1||j===2||j===7||j===8
    if(!front||Math.abs(u-19.147)>2.342&&Math.abs(u-6.827)>2){
      pane(face,w,b,i,j,0,u,2.214,1.803,1.663,.067)
      s.box(ivory,u,1.37,.094,1.981,.079,.153)
    }
    for(let k=1;k<b.levels;k++){
      const lo=base+(k-1)*rise
      if(project){
        const width=step-.067,d=.315
        s.box(ivory,u,lo+rise*.5,.154,width,rise,.313)
        pane(face,w,b,i,j,k,u,lo+rise-.933,width-.131,1.751,d+.015)
        s.rect(front?0xd4cfc5:0xbfa7a1,u,lo+.657,d+.008,width-.171,1.049)
        s.box(ivory,u,lo+.098,d+.018,width,.173,.176)
        if(detail)for(const l of [-1,0,1])s.rect(ivory,u+l*width*.25,lo+rise-.93,d+.033,.064,1.744)
      }else{
        const pale=front&&(j===6||j===7||j===9)
        if(pale)s.rect(ivory,u,lo+rise*.5,.039,step-.181,rise)
        pane(face,w,b,i,j,k,u,lo+rise-.996,1.698,1.638,.069)
        if(detail)s.box(ivory,u,lo+rise-1.837,.077,1.857,.093,.162)
      }
    }
  }
  if(front)for(const u of [2.979,10.312,21.798,32.429])s.cylinder(0x93786b,u,H*.5,.095,.073,H-.388,.074,6)
}

// Both wings of the corner at Pushkina, 18 share a continuous cornice.
// Keep shop portals and their own signs in the commercial renderer.
function pushkin(b,e,i,w,s,detail,face){
  const rounded=b.id===6224||b.id===705,L=e.length,H=b.h,base=3.625,rise=(H-base-.47)/(b.levels-1)
  const n=Math.round(L/(rounded?3.715:3.156)),step=L/n
  course(face,w,1,rounded?stucco:plaster.tint,L,H*.5,0,H)
  course(face,w,rounded?0:3,rounded?0xb55140:0xd9c899,L,base*.5,.015,base)
  course(face,w,7,rounded?0x793f38:0x894e3a,L,.396,.043,.792)
  bays(L,(u,l)=>{
    for(const [y,h]of [[.817,.123],[base-.29,.162],[base,.235],[H-.367,.177],[H-.094,.155]])
      s.box(y<1?0x9e5d48:ivory,u,y,.072,l,h,.198)
    if(rounded&&detail)for(let k=0;k<6;k++)s.rect(0xe5a491,u,1.12+k*.358,.027,l,.021)
  })
  const commercial=b.doors.filter(d=>d.tenants.length)
  for(let j=0;j<n;j++){
    const u=(j+.5)*step,{x,z}=e.point(u)
    if(!commercial.some(d=>Math.hypot(d.x-x,d.z-z)<2.042)){
      if(rounded){
        s.arch(ivory,u,1.03,.071,2.207,2.164,.624)
        s.arch(0x586673,u,1.147,.086,1.964,1.912,.537)
        s.rect(ivory,u,2.545,.108,1.967,.094)
        s.rect(ivory,u,1.84,.105,.068,1.396)
      }else pane(face,w,b,i,j,0,u,1.984,1.601,1.723,.084)
      s.box(ivory,u,1.046,.102,2.114,.119,.162)
    }
    for(let k=1;k<b.levels;k++){
      const lo=base+(k-1)*rise
      pane(face,w,b,i,j,k,u,lo+1.664,1.551,1.793,.068)
      s.box(ivory,u,lo+.716,.113,1.821,.135,.194)
      if(!rounded&&j%5===1){
        s.box(0xe7d6bc,u,lo+.114,.328,2.797,.18,.667)
        s.box(0xe3e1dc,u,lo+.622,.608,2.758,.901,.092)
        if(detail)for(const v of [-1.226,0,1.226])s.box(ivory,u+v,lo+rise*.5,.6,.069,rise,.083)
      }
    }
  }
}

function twoStorey(b,e,i,w,s,detail,face){
  const L=e.length,H=b.h,n=13,step=L/n
  course(face,w,3,0xe4c883,L,H*.5,0,H)
  course(face,w,7,0x635043,L,.258,.041,.516)
  bays(L,(u,l)=>{
    for(const [color,y,h]of [[0xf1dfb1,.56,.11],[0xe2c177,3.535,.17],[0xf0dda7,H-.296,.21],[0x856453,H-.119,.108]])
      s.box(color,u,y,.063,l,h,.163)
  })
  for(let j=0;j<n;j++){
    const u=(j+.5)*step
    for(const k of [0,1]){
      const y=2.081+3.038*k
      pane(face,w,b,i,j,k,u,y,1.58,1.674,.058)
      s.box(ivory,u,y-.87,.069,1.711,.083,.194)
      if(detail)s.rect(ivory,u,y+.879,.071,1.736,.116)
    }
  }
}

export function volkovaElevation60(g,b,e,i,detail,face){
  const housingFront=b.id===66&&i===1||b.id===839&&i===3
  const corner=b.id===6224&&i===1||b.id===705&&i===4||b.id===10484&&i===2||b.id===10492&&i===0
  const low=b.id===8023&&i===2
  if(!housingFront&&!corner&&!low)return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(detail?'details':'plain'),e.x,e.z,e.angle)
  if(low)twoStorey(b,e,i,w,s,detail,face)
  else if(housingFront)housing(b,e,i,w,s,detail,face)
  else pushkin(b,e,i,w,s,detail,face)
  return true
}
