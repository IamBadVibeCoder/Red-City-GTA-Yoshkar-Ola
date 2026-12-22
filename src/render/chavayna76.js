import {Wall} from './masonry.js'
import {course} from './grade-bands52.js'
import {residenceSeed} from './home-lights.js'
import {venueWall,caption,doors,steps,glint,flank} from './venue-parts.js'

const chalk=0xe6e1d6,metal=0x5a5251
// Two broken chevrons, a small centre lozenge and a stepped side knot.
// All the ornament goes in the same static opaque batch as the jambs.
function frieze(s,x,y,d,span,tint){
  const at=(u,v)=>s.point(x+u*span,y+v,d)
  const quad=(a,b,c,e)=>s.batch.quad(tint,at(...a),at(...b),at(...c),at(...e))
  for(let j=0;j<4;j++){
    const u=j*.156-.455,v=u+.156
    const a=j%2?.198:.49,b=.688-a
    quad([u,a-.161],[v,b-.161],[v,b],[u,a])
    quad([u,-a],[v,-b],[v,.161-b],[u,.161-a])
  }
  quad([-.195,0],[-.143,-.135],[-.091,0],[-.143,.135])
  quad([.189,0],[.318,-.333],[.447,0],[.318,.333])
  quad([.241,.316],[.289,.478],[.397,.221],[.338,.106])
  quad([.241,-.316],[.338,-.106],[.397,-.221],[.289,-.478])
}
function gallery(s,w,face,b,i,a,end,key,depth,tint){
  const len=end-a,n=Math.max(1,Math.round(len/3.08)),span=len/n
  const base=.689,rise=(b.h-.197-base)/9
  const mid=(end+a)*.5
  // The return of each balcony bank reaches the recessed stair core.
  for(const u of [a+.044,end-.044])
    s.box(0xc9c8b7,u,(base+b.h)/2,depth*.5,.087,b.h-base,depth)
  s.box(0x80776d,mid,base-.035,depth*.5,len,.143,depth+.092)
  for(let k=0;k<9;k++){
    const lo=base+k*rise
    for(let j=0;j<n;j++){
      const u=a+(j+.5)*span
      const seed=residenceSeed(b.id,i,key+j,k)
      s.rect(s.detail?0xe7e6df:b.id===6313?0xd4c4ae:0xcac9b6,u,lo+.572,depth,span,1.144)
      if(s.detail)frieze(s,u,lo+.572,depth+.019,span,tint)
      face(w,30+seed%10,seed%7?0xc2c3bd:0xb49b7b,u,lo+(rise+1.079)*.5,depth-.037,span,rise-1.144,1,seed)
      if(s.detail&&seed%5!==2){
        for(const r of [-.25,.25])s.rect(seed%7?chalk:0x9b785b,u+span*r,lo+(rise+1.079)*.5,depth+.003,.038,rise-1.075)
      }
    }
    s.rect(0x99978c,mid,lo+rise-.041,depth+.014,len,.092)
    if(s.detail)s.rect(0xa6a7a5,mid,lo+1.143,depth+.033,len,.061)
  }
  s.box(0x807971,mid,b.h-.154,depth*.5,len+.055,.176,depth+.162)
}

function flats(w,s,face,b,i,L){
  const east=b.id===6313,front=east?i===3:i===0,short=L<13
  const cream=east?0xe6c188:0xcac29d,tint=east?0xbd864c:0x6a8453
  const rise=(b.h-.886)/9
  course(face,w,7,0x854d40,L,.288,.025,.804)
  for(let k=0;k<9;k++)course(face,w,2,0xdedacc,L,.689+rise*(k+.5),0,rise)
  s.box(0xa19d90,L/2,b.h-.092,.042,L,.187,.117)
  if(short)return
  const portals=b.porches
  if(front){
    let start=.128
    for(const [j,p]of portals.entries()){
      const x=p.u
      gallery(s,w,face,b,i,start,x-1.622,j*19,.949,tint)
      start=x+1.622
      for(const sign of [-1,1])s.box(chalk,x+sign*1.516,b.h/2,.116,.143,b.h,.241)
      for(let k=1;k<9;k++){
        const lo=.689+rise*k,seed=residenceSeed(b.id,i,500+j,k)
        s.rect(cream,x,lo+rise/2,.026,2.911,rise)
        face(w,20+seed%10,chalk,x,lo+1.097,.051,1.912,1.546,.978,seed)
        if(s.detail)s.box(chalk,x,lo+.298,.099,2.019,.096,.197)
      }
      s.rect(east?0xd19694:0xd79984,x,1.89,.034,3.073,3.82)
      if(s.detail&&east){
        s.bar(metal,[x,3.237,.109],[x,3.94,.109],.032,5)
        for(const y of [3.525,3.711])s.rect(metal,x,y,.132,.426,.052)
        if(p.stairNo===1)s.rect(chalk,x-.117,1.926,.177,.167,.234)
      }
      for(const sign of [-1,1])s.box(0xc38d85,x+1.454*sign,1.574,.408,.144,3.128,.855)
    }
    gallery(s,w,face,b,i,start,L-.128,169,.949,tint)
    return
  }
  // Opposite the entrance side the loggias are interrupted by apartment windows.
  const n=Math.round(L/3.09),span=L/n
  for(let j=0;j<n;j++){
    if(j%8===2&&j+2<n){
      gallery(s,w,face,b,i,j*span,(j+2)*span,j,.729,tint)
      j++
      continue
    }
    const u=(j+.5)*span
    for(let k=0;k<9;k++){
      const y=.689+rise*(k+.488),seed=residenceSeed(b.id,i,j,k)
      face(w,(j%3===0?30:20)+seed%10,chalk,u,y,.056,j%3===0?2.206:1.591,1.571,.964,seed)
      if(s.detail)s.rect(0xbcb2a6,u,y-.829,.071,j%3===0?2.353:1.735,.081)
    }
  }
}

export function chavaynaWall76(g,b,e,i,detail,face){
  const w=new Wall(g.use('district'),e.x,e.z,e.angle)
  const s=venueWall(g,b,detail,e)
  if(b.id===13302)return restaurants(w,s,face,b,i,e.length)
  flats(w,s,face,b,i,e.length)
}

const brown=0x5c4945,slate=0x302d2e,salmon=0xc7917d
function glass(s,x,y,d,width,h,split=2){
  s.rect(slate,x,y,d,width,h)
  glint(s,x,y,d+.016,width-.104,h-.106,0x899aa7)
  if(!s.detail)return
  s.rect(metal,x,y+h*.311,d+.038,width-.069,.043)
  for(let j=1;j<split;j++)s.rect(slate,x+width*(j/split-.5),y,d+.037,.047,h)
}
function restaurants(w,s,face,b,i,L){
  const u=L/2,curved=i>=4&&i<=7,landing=i===3||i===8
  const side=i===2||i===9
  course(face,w,7,slate,L,.36,.032,.83)
  course(face,w,0,brown,L,2.14,.005,2.842)
  course(face,w,1,curved?salmon:0xe2c69a,L,(b.h+3.517)/2,0,b.h-3.517)
  if(landing){
    const d=b.doors.find(d=>d.chavayna76?.i===i),p=d.stairs,x=d.chavayna76.u
    const pizza=i===8
    steps(s,x,p,true,0x736d6b,0x777777)
    doors(s,x,p.height,.073,1.681,2.254,slate,0x999596,pizza?1:2)
    s.box(slate,x,3.456,.509,L-.077,.234,1.046)
    if(s.detail){
      const label=pizza?'УДИВИТЕЛЬНАЯ ПИЦЦЕРИЯ':'БАРАШЕК'
      caption(s,x,3.178,.113,2.5,.251,label,'#433630','#fff3d4')
      caption(s,x+1.198,1.868,.104,.493,.719,pizza?'МЕНЮ':'2 ЭТАЖ','#4d3e35')
    }
    glass(s,u,6.204,.056,L-.752,5.325,4)
    s.rect(slate,u,6.093,.111,L-.738,.192)
    if(!pizza&&s.detail)caption(s,x,3.923,.144,1.79,.366,'ЧАВАЙНА 23А','#244d7c')
  }else if(curved){
    glass(s,u,1.946,.069,L*.576,1.691)
    for(const y of [4.966,7.598])glass(s,u,y,.063,L*.817,2.008,3)
    s.rect(slate,u,3.106,.054,L,.629)
    if(i===5){
      const sign=flank(s,L,.103,-.136)
      caption(sign,0,3.117,.05,5.233,.608,'ДОДО ПИЦЦА','#302d2d','#ff671c')
      caption(sign,0,9.194,.058,4.52,.496,'Б А Р А Ш Е К','#c7917d','#2d2424')
    }
    if(s.detail)for(const y of [3.823,6.334,8.819])s.box(slate,.086,y,.116,.107,.166,.188)
  }else{
    const n=Math.max(1,Math.round(L/3.035))
    for(let j=0;j<n;j++){
      const x=(j+.5)*L/n
      if(side){
        glass(s,x,1.939,.087,1.524,1.701)
        face(w,1,salmon,x,6.318,.023,L/n,5.485)
      }
      for(const y of [5.046,7.842])glass(s,x,y,.066,L/n*.796,1.938,3)
    }
  }
  if(!landing&&s.detail)for(let k=0;k<6;k++)s.rect(0xcbb9a6,u,.927+k*.434,.041,L,.07)
  s.rect(slate,u,b.h-.049,.039,L,.102)
}
