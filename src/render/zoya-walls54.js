import {storefronts} from './retail.js'
import {Wall} from './masonry.js'
import {residenceSeed} from './home-lights.js'
import {course} from './grade-bands52.js'
import {venueWall,caption,steps} from './venue-parts.js'

const ivory=0xeee9df,iron=0x545450,gas=0xd4a744
const palette={
  1277:[0xdccfb8,0x904c40],
  1279:[0xd5ccbb,0xb87d49],
  357:[0xd6d2c7,0x76504b],
  353:[0xe2ddd1,0x9d7062],
  352:[0xece9df,0x994842],
  365:[0xdfdaca,0x9b694c],
  587:[0xd9d8cd,0x974933],
  2708:[0xd9d6c6,0x807973],
  2123:[0xe5e1d3,0x766552]
}
function glass(w,s,face,u,y,width,h,seed,d,near){
  face(w,20+seed%10,ivory,u,y,d,width,h,.969,seed)
  if(near)s.box(0xdad7ca,u,y-h*.5-.027,d+.052,width+.135,.074,.144)
}
function loggia(w,s,face,u,y,span,seed,near,tower){
  const width=span-.15,depth=tower?.202:.573
  const shade=tower?ivory:[0xaca59c,0x898581,0xcac6b9,0xc2b7a3,0xe5e2d9][seed%5]
  s.box(shade,u,y-.816,depth/2,width,1.076,depth)
  const n=near?(tower?5:3):2
  for(let j=0;j<n;j++)
    face(w,20+(seed+j)%10,ivory,u+(j+.5-n/2)*width/n,y+.437,depth+.019,width/n-.033,1.433,.96,seed)
  if(!near)return
  for(const a of [-1,1]){
    s.box(ivory,u+a*(width/2-.032),y+.426,depth/2,.065,1.488,depth+.044)
    s.box(0xb7b4ab,u,y+.436+a*.744,depth*.5,width+.059,.063,depth+.098)
  }
  if(!tower&&(seed%3===0))for(let j=0;j<4;j++)s.rect(0x989893,u,y-1.189+j*.21,depth+.013,width,.015)
}
function endWall(w,s,face,b,i,near,L,base){
  // Both ends are visible from the same access road. The front entrance
  // of the shop is on the narrow, south-west end only.
  const shop=b.id===352&&i===2,B=b.id===365&&i===1
  const rise=(b.h-base)/b.levels
  for(let k=0;k<b.levels;k++){
    const y=base+(k+.5)*rise
    course(face,w,shop&&!k?3:2,shop&&!k?0xe19479:palette[b.id][0],L,y,.004,rise)
    const seed=residenceSeed(b.id,i,0,k)
    if(shop&&!k)continue
    if(B)glass(w,s,face,L*.49,y,1.79,1.532,seed,.057,near)
    if(shop){
      glass(w,s,face,L*.343,y,2.13,1.53,seed,.057,near)
      if(k===2||k===4)loggia(w,s,face,L*.699,y,3.54,seed,near,false)
      else glass(w,s,face,L*.699,y,1.892,1.538,seed+1,.057,near)
    }
    if(!near)continue
    for(const f of [.25,.5,.75])s.rect(0xb8b3a5,L*f,y,.018,.038,rise)
    s.rect(0xb9b4ac,L*.5,y+rise*.5-.021,.019,L,.042)
  }
  if(near&&B){
    s.box(0xa6a196,L*.644,b.h*.5,.135,.112,b.h-.31,.109)
    s.box(gas,L*.5,3.53,.125,L,.057,.058)
  }
}
function barredSide(s,u,width,near){
  s.rect(0x665d54,u,2.095,.079,width+.16,2.095)
  s.rect(0x536061,u,2.095,.093,width,1.94)
  s.rect(0xc8beaa,u,2.136,.122,width,.051)
  if(!near)return
  for(let i=-5;i<width/.192;i++){
    const start=i*.192,l=Math.max(0,start),r=Math.min(width,start+.948)
    if(r>l)s.bar(0xd0cbb8,[u-width/2+l,1.126+(l-start)*2.04,.136],
      [u-width/2+r,1.126+(r-start)*2.04,.136],.014)
  }
}
function column(w,s,face,b,i,near,left,right,j,stair,balcony,tower,base,displays){
  const id=b.id,[cream]=palette[id]
  const u=(left+right)*.5,span=right-left,rise=(b.h-base)/b.levels
  for(let k=0;k<b.levels;k++){
    const y=base+(k+.5)*rise,seed=residenceSeed(id,i,j,k)
    const corner=id===352&&!k&&(i===1&&u>66||i===3&&u<7)
    if(corner){
      face(w,3,0xe19479,u,y,.004,span,rise,.946)
      barredSide(s,u,i===3&&u<3?.944:1.885,near)
      if(near){
        s.box(0x7d553e,u,3.567,.114,span,.088,.249)
        s.rect(0x473d35,u-.37,.337,.078,.571,.282)
      }
      continue
    }
    const tone=tower&&!balcony&&!stair?0xc57952:cream
    face(w,tower?0:id===2708?1:2,tone,u,y,.004,span,rise,k?1:.946)
    if(!tower&&id!==2708&&near){
      s.rect(0xada99c,left+.015,y,.015,.031,rise)
      s.rect(0xbcb7ab,u,y+rise*.5-.013,.017,span,.026)
    }
    if(span<1.38||stair&&!k)continue
    if(!k&&id===352&&i===1){
      // Two pre-existing tenants open to the courtyard. Reserve the
      // exact columns at their doors before filling glazed shop bays.
      const distance=Math.min(Math.abs(u-20.92),Math.abs(u-45.45))
      if(distance<span*.5+.608||distance<6.47&&displays?.(s,u,span,base+rise))continue
    }
    if(stair){
      glass(w,s,face,u,y-.91,Math.min(1.37,span-.34),1.724,seed,.069,near)
      if(near)s.rect(0xc9c6bb,u,y-.96,.086,1.32,.081)
    }else if(balcony&&(k||tower))
      loggia(w,s,face,u,y,span,seed,near,tower)
    else glass(w,s,face,u,y,Math.min(span-.319,span>3.64&&j%3===0?2.104:1.55),1.522,seed,.063,near)
  }
}
export function zoyaFacade(g,b,e,i,near,face){
  const id=b.id,L=e.length,tower=id===2123
  if(!palette[id]||L<3.12)return false
  if(id!==352&&b.doors.some(d=>d.theme!=='residential'&&!d.ryzhik54&&d.nx*e.nx+d.nz*e.nz>.98&&
    Math.abs((d.x-e.x)*e.nx+(d.z-e.z)*e.nz)<.12))return false
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=new Wall(g.use(near?'details':'plain'),e.x,e.z,e.angle)
  const stairs=b.porches.filter(p=>p.i===i).map(p=>(p.x-e.x)*e.nz-(p.z-e.z)*e.nx).sort((a,b)=>a-b)
  const base=tower?.706:id===352?.722:.819
  course(face,w,7,palette[id][1],L,base*.5,.014,base)
  if(L<15&&!tower){
    endWall(w,s,face,b,i,near,L,base)
    return true
  }
  const displays=near&&id===352&&i===1?storefronts(g,b,e):null
  let left=0,j=0
  for(let a=0;a<=stairs.length;a++){
    const center=stairs[a],right=center==null?L:center-1.297
    if(right>left+.002){
      const n=Math.max(Math.round((right-left)/(tower?4.65:3.58)),1),step=(right-left)/n
      for(let m=0;m<n;m++){
        const loggia=step>2.69&&(tower?i===6?m<n-1:m%3===0:stairs.length?m===0&&(n>1||id===587):m%4===1)
        column(w,s,face,b,i,near,left+m*step,left+(m+1)*step,j++,false,loggia,tower,base,displays)
      }
    }
    if(center==null)break
    const end=Math.min(L,center+1.297)
    column(w,s,face,b,i,near,Math.max(left,right),end,j++,true,false,tower,base)
    left=end
  }
  if(near&&stairs.length&&!tower){
    s.box(gas,L*.5,3.54,.18,L,.051,.056)
    for(const u of stairs){
      s.box(0xa8a399,u-1.488,b.h*.505,.117,.091,b.h-.387,.088)
      s.bar(0xa8a399,[u-1.488,.287,.113],[u-1.488,.075,.335],.046)
    }
  }
  return true
}

// Concrete flight, opaque steel door, barred display window and the small
// cantilevered light box above the entrance of the corner grocery.
export function ryzhikEntry(g,d){
  const w=venueWall(g,d.b,true,{x:d.x,z:d.z,angle:Math.atan2(-d.nx,d.nz)})
  const oxblood=0x774131
  const p=d.stairs
  if(p){
    steps(w,0,p,false,0xb6aea0)
    for(const sign of [-1,1]){
      const x=sign*p.half
      for(const depth of [.167,p.start,p.depth-.048]){
        const y=depth<=p.start?p.height:.031
        w.bar(oxblood,[x,y,depth],[x,y+.938,depth],.023)
      }
      for(const y of [.48,.907]){
        w.bar(oxblood,[x,y+p.height,.135],[x,y+p.height,p.start],.023)
        w.bar(oxblood,[x,y+p.height,p.start],[x,y+.061,p.depth-.036],.023)
      }
    }
  }
  w.box(0x653c2d,0,1.81,.074,1.197,2.105,.125)
  w.rect(0x422c26,0,1.822,.151,1.101,2.016)
  w.box(0xbab4ac,-.421,1.763,.184,.051,.23,.053)
  w.box(0xc39660,-.864,2.478,.103,.36,.28,.036)
  w.rect(ivory,-.866,2.473,.131,.246,.177)
  w.box(0x56514b,2.483,2.162,.089,2.061,2.146,.143)
  w.rect(0x68706e,2.483,2.162,.171,1.949,2.029)
  w.rect(0x484739,2.483,1.583,.188,1.937,.779)
  for(const x of [1.507,2.483,3.456])w.rect(0xc1baad,x,2.162,.21,.059,2.044)
  w.rect(0xe4d7b8,2.483,2.055,.23,1.931,.047)
  for(let i=-5;i<10;i++){
    const u=i*.196,l=Math.max(0,u),r=Math.min(1.953,u+.954)
    if(r>l)w.bar(0xd0cbb8,[1.507+l,1.144+(l-u)*2.12,.265],[1.507+r,1.144+(r-u)*2.12,.265],.014)
  }
  w.box(oxblood,-.32,3.292,.531,3.539,.66,1.132)
  w.box(0x903f27,-.32,3.292,1.109,3.657,.772,.103)
  caption(w,-.32,3.292,1.173,3.511,.684,'РЫЖИК','#c9653b','#fff5d7')
  w.box(0xffecc8,-.32,2.947,.625,.755,.077,.23)
  for(const u of [-5.159,7.605]){
    w.bar(iron,[u,.443,.21],[u,3.643,.21],.057)
    w.bar(iron,[u,.443,.21],[u,.307,.466],.056)
  }
  w.box(gas,1.18,3.699,.235,13.245,.056,.055)
  w.box(gas,-4.886,2.653,.251,.051,2.108,.057)
  w.box(0x7d553e,1.18,3.567,.114,13.311,.088,.249)
  w.rect(iron,3.574,.336,.097,.56,.27)
  for(const x of [-.97,-.67]){
    w.rect(0xe4ddc9,x,2.633,.13,.253,.148)
    w.rect(0xbc5933,x,2.666,.134,.195,.04)
  }
  w.bar(iron,[-.29,3.674,.319],[-.29,3.892,1.438],.021)
  w.box(0x615a4d,-.29,3.884,1.405,.225,.093,.145)
  w.rect(0xffdfae,-.29,3.867,1.485,.191,.063)
}
