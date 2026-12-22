import {Wall} from './masonry.js'
import {panel} from './retail-base.js'
import {caption,doors,steps,venueWall} from './venue-parts.js'
import {course} from './grade-bands52.js'

const ivory=0xe6e1d7,russet=0x9c503a,slate=0x424858,wine=0x773d43,blue=0x244882
function pane(w,x,y,d,a,h,c=ivory){
  w.rect(c,x,y,d,a,h)
  panel(w,8+Math.round(x)%5,x,y,d+.02,a-.143,h-.173,0xb8c3c6)
  w.rect(c,x,y,d+.039,.053,h)
  if(w.detail)w.rect(c,x,y+.178*h,d+.036,a,.053)
  w.box(c,x,y-h/2,d+.041,a+.037,.057,.127)
}

function showroom(w,i){
  const L=i%2?17.14:24.73,door=w.b.doors[0],x=door.onar70.u
  if(i===1){
    const u=9.09
    for(const a of [.39,3.55,13.048,L-.398])w.rect(slate,a,3.37,.054,.747,6.771)
    for(const a of [1.971,5.083,13.779,15.92])pane(w,a,4.669,.091,1.841,2.104,slate)
    w.box(0xd1d2cc,u,3.936,.162,6.066,7.877,.402)
    for(const a of [u-2.313,u+2.313]){
      w.rect(0xb7b9ba,a,3.86,.374,.582,7.656)
      if(w.detail)for(let k=1;k<31;k++)w.rect(0x838991,a,k*.249,.393,.582,.019)
    }
    pane(w,u,3.142,.391,2.371,4.808,0xbac0c2)
    for(const [a,width] of [[3.887,7.804],[13.899,6.593]]){
      w.box(blue,a,2.967,.248,width,.507,.543)
    }
    caption(w,u,6.776,.411,3.486,.661,'РУСКЛИМАТ','#d7d9d5','#175a9a')
    if(w.detail){
      caption(w,u,6.14,.405,3.646,.273,'ЦЕНТР ИНЖЕНЕРНОГО КЛИМАТА','#d5d9d6','#1c5383')
      caption(w,3.669,2.967,.548,6.986,.369,'ВОДОСНАБЖЕНИЕ     ОТОПЛЕНИЕ','#254480')
      caption(w,13.937,2.967,.548,5.962,.363,'ВЕНТИЛЯЦИЯ       КОНДИЦИОНИРОВАНИЕ','#254480')
    }
    w.rect(0xbdb7a9,2.298,1.451,.071,3.651,2.841)
    for(let k=1;k<18;k++)w.rect(0xaca89c,2.298,k*.145,.085,3.631,.018)
    w.box(0x9c9b8b,2.308,.159,.721,3.769,.321,1.56)
    w.rect(0xd2ab48,2.308,.128,1.509,3.772,.233)
    steps(w,x,door.stairs,false,0xb8b4a9)
    doors(w,x,door.stairs.height,.072,2.619,2.374,ivory)
    pane(w,12.851,1.465,.079,1.691,2.354)
    w.box(0xc9c9bf,x-.455,3.414,.691,5.031,.312,1.459)
    return
  }
  for(const a of [.742,L-.742])w.rect(slate,a,3.389,.023,1.486,6.799)
  w.rect(blue,L*.5,2.957,.056,L,.509)
  const n=i===3?4:7
  for(let k=0;k<n;k++){
    const u=L*(k+1)/(n+1)
    pane(w,u,4.932,.067,1.411,1.891,slate)
    pane(w,u,1.894,.067,1.381,1.131,slate)
  }
}
function attic(w,f,i,L,face){
  const out=i===1||i===3
  if(out){
    const half=7.117
    const a=3.975,d=.922
    for(let j=0;j<14;j++){
      const x=j*L/14,r=x+L/14
      const pt=(u,y,v)=>w.point(u,y,v)
      w.batch.quad(j%2?wine:0x794048,pt(x,a,d),pt(r,a,d),pt(r,6.804,.013),pt(x,6.804,.013))
      if(w.detail)w.bar(0x91515a,[x,a,d],[x,6.804,.014],.019)
    }
    w.box(ivory,L/2,3.848,.391,L+.076,.431,1.162)
    for(const u of [half-3.63,half,half+3.63]){
      const mid=u===half
      w.box(mid?ivory:wine,u,5.379,.397,mid?3.194:2.022,2.741,1.105)
      face(f,0,russet,u,5.406,.958,2.007,2.372)
      pane(w,u,5.223,.977,1.474,1.828)
      if(!mid)continue
      const tip=w.point(u,7.331,.942)
      w.batch.quad(ivory,w.point(u-1.651,6.345,.942),w.point(u+1.651,6.345,.942),tip,tip)
      for(const k of [-1,1])w.bar(ivory,[u+k*1.715,6.349,.977],[u,7.361,.977],.075,5)
      w.rect(russet,u,6.816,.97,.497,.279)
    }
    if(i===1){
      for(const u of [3.408,8.664])w.box(russet,u,6.972,-2.36,1.245,.931,.716)
      if(w.detail)caption(w,10.473,7.04,.086,4.746,.617,'СТОМАТОЛОГИЯ','#e5e2d7','#9c2828')
    }
  }else{
    for(const k of [0,L])w.box(wine,k,5.359,.013,.254,2.915,.078)
    w.box(wine,L*.5,6.707,.059,L,.198,.155)
  }
}
function clinic(w,f,i,L,face){
  const d=w.b.doors.find(t=>t.onar70.i===i),u=d?.onar70.u
  course(face,f,0,russet,L,.802,.034,.629)
  course(face,f,0,russet,L,3.444,.034,.733)
  attic(w,f,i,L,face)
  for(const x of i%2?[2.371,6.12,10.596,13.573]:[2.514,6.48,10.324]){
    if(d&&Math.abs(u-x)<2.241)continue
    face(f,0,russet,x,2.074,.042,2.133,2.47)
    if(i===1&&x>10.9||i===3)continue
    if(i===1&&x<3){
      w.rect(0xb6b8af,x,2.084,.055,1.697,1.953)
      if(w.detail)for(let j=0;j<17;j++)w.rect(0x989d99,x,1.158+j*.111,.073,1.674,.021)
    }else pane(w,x,2.107,.071,1.683,1.969)
  }
  if(i===3){
    doors(w,u,0,.071,1.242,2.313,0x563832)
    w.box(0x464244,u,2.491,.514,2.137,.132,1.095)
    caption(w,u,2.899,.156,2.576,.547,'САУНА  24','#302223','#ffe46c')
  }
  if(i===1){
    steps(w,u,d.stairs,true,0xb3a99b)
    doors(w,u,d.stairs.height,.104,1.491,2.099)
    for(const k of [-1,1]){
      const x=u+1.295*k
      w.box(russet,x,2.243,1.096,.263,2.744,.304)
      w.box(0xc9c1b6,x,1.211,1.096,.305,.823,.341)
    }
    w.box(ivory,u,3.457,.747,4.438,.223,1.726)
    caption(w,u,3.773,1.627,4.041,.749,'ЗВЕНИГОВСКИЙ','#b42323','#fff9de')
    caption(w,u,3.323,1.636,4.068,.183,'М Я С О К О М Б И Н А Т','#e8af27','#a81d25')
    caption(w,10.809,3.823,1.028,3.361,.464,'СТОМАТОЛОГИЯ','#ece9df','#116789')
    caption(w,u-1.018,2.293,.205,.486,.453,'WB','#a81887','#ffffff')
  }
}

export function medTen70(g,b,e,i,detail,face){
  const f=new Wall(g.use('district'),e.x,e.z,e.angle),w=venueWall(g,b,detail,e)
  const store=b.id===29652
  course(face,f,store?3:1,store?0xbec4c6:0xd9d3be,e.length,b.h/2,0,b.h)
  course(face,f,3,0x777871,e.length,.242,.027,.497)
  if(store)showroom(w,i)
  else clinic(w,f,i,e.length,face)
}
